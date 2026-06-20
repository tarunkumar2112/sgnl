import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { batchSize = 5, contactType, sweepOnly = false, sweepLimit = 15 } = await req.json().catch(() => ({}));

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

    const results: Array<{ profileId: string; name: string; success: boolean; sources?: string[]; error?: string }> = [];

    // ── Enrichment phase (skip if sweepOnly) ──
    if (!sweepOnly) {
      let query = supabase
        .from("profiles")
        .select("id, email, firm_website, full_name, enriched_at, bio, firm_aum")
        .is("enriched_at", null)
        .order("created_at", { ascending: true })
        .limit(Math.min(batchSize, 25));

      if (contactType) {
        query = query.eq("contact_type", contactType);
      }

      const { data: profiles, error: fetchError } = await query;
      if (fetchError) throw fetchError;

      if (profiles && profiles.length > 0) {
        console.log(`Bulk deep enrich: processing ${profiles.length} contacts`);

        for (const profile of profiles) {
          try {
            const deepEnrichRes = await fetch(
              `${SUPABASE_URL}/functions/v1/deep-enrich`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
                },
                body: JSON.stringify({
                  profileId: profile.id,
                  email: profile.email,
                  firmWebsite: profile.firm_website,
                }),
              }
            );

            if (deepEnrichRes.ok) {
              const data = await deepEnrichRes.json();
              results.push({
                profileId: profile.id,
                name: profile.full_name,
                success: true,
                sources: data.sources,
              });
              console.log(`✓ ${profile.full_name} enriched from: ${data.sources?.join(", ")}`);
            } else {
              const errText = await deepEnrichRes.text();
              results.push({ profileId: profile.id, name: profile.full_name, success: false, error: errText });
              console.error(`✗ ${profile.full_name}: ${errText}`);
            }

            await new Promise((r) => setTimeout(r, 1500));
          } catch (e) {
            results.push({
              profileId: profile.id,
              name: profile.full_name,
              success: false,
              error: e instanceof Error ? e.message : String(e),
            });
          }
        }
      } else {
        console.log("No unenriched profiles found, proceeding to firm sweep...");
      }
    }

    // ── Firm sweep: auto-create firms for orphaned email domains ──
    let firmsAutoCreated = 0;
    let contactsLinked = 0;
    try {
      // Find ALL profiles without a firm_id (not just enriched ones for sweep)
      const { data: orphans } = await supabase
        .from("profiles")
        .select("id, email, full_name")
        .is("firm_id", null)
        .not("email", "ilike", "%gmail.com")
        .not("email", "ilike", "%yahoo.com")
        .not("email", "ilike", "%outlook.com")
        .not("email", "ilike", "%hotmail.com")
        .not("email", "ilike", "%icloud.com")
        .not("email", "ilike", "%aol.com")
        .not("email", "ilike", "%me.com")
        .not("email", "ilike", "%msn.com")
        .not("email", "ilike", "%comcast.net")
        .not("email", "ilike", "%optonline.net")
        .not("email", "ilike", "%bellsouth.net")
        .not("email", "ilike", "%plushcare.com")
        .not("email", "ilike", "%guardianlife.com")
        .not("email", "ilike", "%hm.com")
        .not("email", "ilike", "%asi.com")
        .not("email", "ilike", "%raymondjames.com")
        .not("email", "ilike", "%axa-advisors.com")
        .not("email", "ilike", "%wellsfargoadvisors.com")
        .not("email", "ilike", "%riadatabase.com")
        .neq("email", "")
        .limit(1000);

      if (orphans && orphans.length > 0) {
        console.log(`Firm sweep: found ${orphans.length} orphaned contacts`);

        // Group by email domain
        const domainGroups: Record<string, typeof orphans> = {};
        for (const o of orphans) {
          const domain = (o.email || "").split("@")[1]?.toLowerCase();
          if (domain) {
            if (!domainGroups[domain]) domainGroups[domain] = [];
            domainGroups[domain].push(o);
          }
        }

        const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
        const qualifiedDomains = Object.entries(domainGroups)
          .filter(([, c]) => c.length >= 2)
          .sort(([, a], [, b]) => b.length - a.length)
          .slice(0, sweepLimit); // Limit to avoid timeouts
        console.log(`Firm sweep: processing ${qualifiedDomains.length} domains (of ${Object.entries(domainGroups).filter(([, c]) => c.length >= 2).length} total)`);

        for (const [domain, contacts] of qualifiedDomains) {
          // Check if a firm already exists with this website domain
          const domainRoot = domain.split(".")[0];
          const { data: existingByDomain } = await supabase
            .from("firms")
            .select("id")
            .or(`website.ilike.%${domain}%,name.ilike.%${domainRoot}%`)
            .limit(1);

          if (existingByDomain && existingByDomain.length > 0) {
            const firmId = existingByDomain[0].id;
            for (const c of contacts) {
              await supabase.from("profiles").update({ firm_id: firmId }).eq("id", c.id);
            }
            contactsLinked += contacts.length;
            console.log(`✓ Linked ${contacts.length} contacts to existing firm for ${domain}`);
            continue;
          }

          if (!PERPLEXITY_API_KEY) continue;

          try {
            console.log(`Sweep: looking up firm for ${domain} (${contacts.length} contacts)`);
            const domainRes = await fetch("https://api.perplexity.ai/chat/completions", {
              method: "POST",
              headers: { Authorization: `Bearer ${PERPLEXITY_API_KEY}`, "Content-Type": "application/json" },
               body: JSON.stringify({
                model: "sonar",
                messages: [
                  { role: "system", content: "You are a financial data researcher. Return ONLY a JSON object: {\"firm_name\": \"string\", \"crd\": \"string\", \"aum_display\": \"string (e.g. $1.2B or $350M)\", \"city\": \"string\", \"state\": \"string 2-letter\", \"website\": \"string\"}. For aum_display, always use B for billions or M for millions (e.g. '$1.2B', '$350M', '$50.5M'). Use empty string if not found." },
                  { role: "user", content: `What registered investment advisory (RIA) or financial services firm operates the website domain "${domain}"? Search adviserinfo.sec.gov for their CRD number and AUM. Format AUM with M or B suffix.` },
                ],
                max_tokens: 300,
                temperature: 0.1,
              }),
            });

            if (domainRes.ok) {
              const domainData = await domainRes.json();
              const content = domainData.choices?.[0]?.message?.content || "";
              const jsonMatch = content.match(/\{[\s\S]*?\}/);
              if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                if (parsed.firm_name) {
                  const { data: existingByName } = await supabase
                    .from("firms")
                    .select("id")
                    .ilike("name", parsed.firm_name)
                    .limit(1);

                  let firmId: string;
                  if (existingByName && existingByName.length > 0) {
                    firmId = existingByName[0].id;
                  } else {
                    const aumRaw = parsed.aum_display
                      ? (() => {
                          const s = parsed.aum_display.toUpperCase().replace(/[^0-9.BMK]/g, "");
                          const n = parseFloat(s.replace(/[^0-9.]/g, ""));
                          if (isNaN(n)) return 0;
                          if (s.includes("B")) return Math.round(n * 1_000_000_000);
                          if (s.includes("M")) return Math.round(n * 1_000_000);
                          if (s.includes("K")) return Math.round(n * 1_000);
                          // Raw number — if it looks like full dollars (> 100000), use as-is
                          if (n > 100_000) return Math.round(n);
                          return 0;
                        })()
                      : 0;

                    const { data: newFirm } = await supabase
                      .from("firms")
                      .insert({
                        name: parsed.firm_name,
                        crd: parsed.crd || "",
                        website: parsed.website || `https://${domain}`,
                        city: parsed.city || "",
                        state: parsed.state || "",
                        aum: aumRaw,
                        aum_display: parsed.aum_display || "",
                        status: "Prospect",
                        tier: aumRaw >= 1_000_000_000 ? 1 : 2,
                      })
                      .select("id")
                      .single();

                    if (!newFirm) continue;
                    firmId = newFirm.id;
                    firmsAutoCreated++;
                    console.log(`✓ Created firm "${parsed.firm_name}" (CRD: ${parsed.crd}) from ${domain}`);
                  }

                  for (const c of contacts) {
                    await supabase.from("profiles").update({ firm_id: firmId }).eq("id", c.id);
                  }
                  contactsLinked += contacts.length;
                  console.log(`  Linked ${contacts.length} contacts`);
                }
              }
            }
            await new Promise((r) => setTimeout(r, 1000));
          } catch (e) {
            console.error(`Domain lookup failed for ${domain}:`, e);
          }
        }
      }
    } catch (e) {
      console.error("Firm sweep failed:", e);
    }

    // Count remaining unenriched
    let remainQuery = supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .is("enriched_at", null);
    if (contactType) remainQuery = remainQuery.eq("contact_type", contactType);
    const { count: remaining } = await remainQuery;

    const enrichedCount = results.filter((r) => r.success).length;
    console.log(`Complete: ${enrichedCount} enriched, ${firmsAutoCreated} firms created, ${contactsLinked} contacts linked, ${remaining} unenriched remaining`);

    return new Response(
      JSON.stringify({
        success: true,
        enriched: enrichedCount,
        failed: results.filter((r) => !r.success).length,
        firms_auto_created: firmsAutoCreated,
        contacts_linked: contactsLinked,
        remaining: remaining || 0,
        results,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("bulk-deep-enrich error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
