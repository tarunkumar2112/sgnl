import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface ProspectResult {
  firm_name: string;
  crd: string;
  aum_display: string;
  city: string;
  state: string;
  website: string;
  growth_signal: string;
  invests_private_credit: boolean;
  invests_distressed_debt: boolean;
  invests_alternatives: boolean;
  adv_strategy_notes: string;
  cio_name: string;
  cio_email: string;
  cio_linkedin: string;
  head_alts_name: string;
  head_alts_email: string;
  head_alts_linkedin: string;
  kpc_hook: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { count = 10, minAum = 500_000_000, maxAum = 5_000_000_000 } = await req.json().catch(() => ({}));

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");
    const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!PERPLEXITY_API_KEY) throw new Error("PERPLEXITY_API_KEY not configured");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const minAumLabel = minAum >= 1_000_000_000 ? `$${(minAum / 1_000_000_000).toFixed(1)}B` : `$${Math.round(minAum / 1_000_000)}M`;
    const maxAumLabel = maxAum >= 1_000_000_000 ? `$${(maxAum / 1_000_000_000).toFixed(1)}B` : `$${Math.round(maxAum / 1_000_000)}M`;

    // ── Step 1: Use Perplexity to find fast-growing RIAs ──
    console.log(`Step 1: Finding ${count} fast-growing RIAs (${minAumLabel} - ${maxAumLabel})...`);

    const searchRes = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PERPLEXITY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sonar-pro",
        messages: [
          {
            role: "system",
            content: `You are a quantitative investment researcher. Return ONLY a valid JSON array of objects. No markdown, no explanation, no code fences. Each object must have: firm_name (string), city (string), state (string, 2-letter), website (string URL), growth_signal (string, 1 sentence about recent growth/news).`,
          },
          {
            role: "user",
            content: `List exactly ${count} fast-growing US Registered Investment Advisory (RIA) firms with AUM between ${minAumLabel} and ${maxAumLabel}, based on recent 2024-2026 news cycles. Focus on firms that have shown rapid AUM growth, recent acquisitions, new fund launches, or alternative investment expansion. Prioritize firms that are independent (not wirehouses). Include their website URLs.`,
          },
        ],
        max_tokens: 4000,
        temperature: 0.2,
      }),
    });

    if (!searchRes.ok) throw new Error(`Perplexity search failed: ${searchRes.status}`);
    const searchData = await searchRes.json();
    const rawContent = searchData.choices?.[0]?.message?.content || "[]";

    // Parse firms from response
    let firms: Array<{ firm_name: string; city: string; state: string; website: string; growth_signal: string }> = [];
    try {
      const jsonMatch = rawContent.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        firms = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error("Failed to parse firm list:", rawContent.substring(0, 500));
      throw new Error("Failed to parse Perplexity firm list response");
    }

    console.log(`Found ${firms.length} firms. Processing enrichment...`);

    const results: ProspectResult[] = [];

    for (const firm of firms) {
      const result: ProspectResult = {
        firm_name: firm.firm_name || "",
        crd: "",
        aum_display: "",
        city: firm.city || "",
        state: firm.state || "",
        website: firm.website || "",
        growth_signal: firm.growth_signal || "",
        invests_private_credit: false,
        invests_distressed_debt: false,
        invests_alternatives: false,
        adv_strategy_notes: "",
        cio_name: "",
        cio_email: "",
        cio_linkedin: "",
        head_alts_name: "",
        head_alts_email: "",
        head_alts_linkedin: "",
        kpc_hook: "",
      };

      try {
        // ── Step 2: Get CRD number from SEC ──
        console.log(`  [${firm.firm_name}] Looking up SEC CRD...`);
        const crdRes = await fetch("https://api.perplexity.ai/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${PERPLEXITY_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "sonar",
            messages: [
              { role: "system", content: "Return ONLY a JSON object: {\"crd\": \"string\", \"aum_display\": \"string\"}. No other text." },
              { role: "user", content: `Find the SEC/FINRA CRD number and total AUM for the RIA firm "${firm.firm_name}" in ${firm.city}, ${firm.state}. Search adviserinfo.sec.gov.` },
            ],
            max_tokens: 200,
            temperature: 0.1,
          }),
        });

        if (crdRes.ok) {
          const crdData = await crdRes.json();
          const crdContent = crdData.choices?.[0]?.message?.content || "";
          const jsonMatch = crdContent.match(/\{[\s\S]*?\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            result.crd = parsed.crd || "";
            result.aum_display = parsed.aum_display || "";
          }
        }

        await delay(500);

        // ── Step 3: Scrape Form ADV for investment strategy ──
        if (FIRECRAWL_API_KEY && result.crd) {
          console.log(`  [${firm.firm_name}] Scraping Form ADV (CRD: ${result.crd})...`);
          const advUrl = `https://adviserinfo.sec.gov/firm/summary/${result.crd}`;

          const advRes = await fetch("https://api.firecrawl.dev/v1/scrape", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              url: advUrl,
              formats: ["markdown"],
              onlyMainContent: true,
            }),
          });

          if (advRes.ok) {
            const advData = await advRes.json();
            const markdown = advData.data?.markdown || advData.markdown || "";

            if (markdown.length > 100) {
              // Use AI to analyze the ADV content
              const analysisRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${LOVABLE_API_KEY}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  model: "google/gemini-2.5-flash",
                  messages: [
                    {
                      role: "system",
                      content: "Analyze this SEC Form ADV summary. Return ONLY a JSON object: {\"invests_private_credit\": bool, \"invests_distressed_debt\": bool, \"invests_alternatives\": bool, \"strategy_notes\": \"string max 100 chars\"}",
                    },
                    { role: "user", content: `Analyze this Form ADV for "${firm.firm_name}":\n\n${markdown.substring(0, 3000)}` },
                  ],
                  max_tokens: 300,
                  temperature: 0.1,
                }),
              });

              if (analysisRes.ok) {
                const analysisData = await analysisRes.json();
                const content = analysisData.choices?.[0]?.message?.content || "";
                const jsonMatch = content.match(/\{[\s\S]*?\}/);
                if (jsonMatch) {
                  const parsed = JSON.parse(jsonMatch[0]);
                  result.invests_private_credit = parsed.invests_private_credit || false;
                  result.invests_distressed_debt = parsed.invests_distressed_debt || false;
                  result.invests_alternatives = parsed.invests_alternatives || false;
                  result.adv_strategy_notes = parsed.strategy_notes || "";
                }
              }
            }
          } else {
            console.log(`  [${firm.firm_name}] Firecrawl ADV scrape failed: ${advRes.status}`);
          }

          await delay(500);
        }

        // ── Step 4: Find CIO and Head of Alternatives via Apollo ──
        if (APOLLO_API_KEY) {
          console.log(`  [${firm.firm_name}] Searching Apollo for CIO / Head of Alternatives...`);

          // Search for CIO
          const cioResult = await searchApolloContact(APOLLO_API_KEY, firm.firm_name, [
            "Chief Investment Officer", "CIO", "Director of Investments",
          ]);
          if (cioResult) {
            result.cio_name = cioResult.name || "";
            result.cio_email = cioResult.email || "";
            result.cio_linkedin = cioResult.linkedin_url || "";
          }

          await delay(500);

          // Search for Head of Alternatives
          const altsResult = await searchApolloContact(APOLLO_API_KEY, firm.firm_name, [
            "Head of Alternatives", "Director of Alternative Investments",
            "VP Alternatives", "Alternative Investment",
          ]);
          if (altsResult) {
            result.head_alts_name = altsResult.name || "";
            result.head_alts_email = altsResult.email || "";
            result.head_alts_linkedin = altsResult.linkedin_url || "";
          }

          await delay(300);
        }

        // ── Step 5: Generate KPC Hook ──
        console.log(`  [${firm.firm_name}] Generating KPC hook...`);
        const hookRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "system",
                content: "You are a sales strategist at a private credit fund. Write a 1-2 sentence 'hook' explaining why we should call this RIA firm TODAY. Reference specific data points. Be direct and specific, not generic.",
              },
              {
                role: "user",
                content: `Firm: ${firm.firm_name}
AUM: ${result.aum_display}
Growth: ${firm.growth_signal}
Invests in Private Credit: ${result.invests_private_credit}
Invests in Alternatives: ${result.invests_alternatives}
Strategy: ${result.adv_strategy_notes}
CIO: ${result.cio_name || "Unknown"}
Contact: ${result.cio_name || result.head_alts_name || "No contact found"}`,
              },
            ],
            max_tokens: 150,
            temperature: 0.7,
          }),
        });

        if (hookRes.ok) {
          const hookData = await hookRes.json();
          result.kpc_hook = hookData.choices?.[0]?.message?.content?.trim() || "";
        }
      } catch (e) {
        console.error(`  [${firm.firm_name}] Enrichment error:`, e);
      }

      results.push(result);
      console.log(`  ✓ [${firm.firm_name}] Done (CRD: ${result.crd || "?"}, Alts: ${result.invests_alternatives})`);

      await delay(300);
    }

  // ── Auto-create firms and contacts in CRM ──
  let firmsCreated = 0;
  let contactsCreated = 0;
  let firmsSkipped = 0;

  for (const r of results) {
    if (!r.firm_name) continue;

    // Skip firms without valid CRD or AUM
    const aumRaw = parseAum(r.aum_display);
    if (!r.crd || aumRaw === 0) {
      console.log(`  Skipping ${r.firm_name}: missing CRD (${r.crd}) or AUM (${r.aum_display})`);
      firmsSkipped++;
      continue;
    }

    // Check if firm already exists by CRD (most reliable) or name
    const { data: existingByCrd } = await supabase
      .from("firms")
      .select("id")
      .eq("crd", r.crd)
      .limit(1);

    let firmId: string | null = null;

    if (existingByCrd && existingByCrd.length > 0) {
      firmId = existingByCrd[0].id;
      console.log(`  Firm ${r.firm_name} already exists (CRD: ${r.crd})`);
    } else {
      // Double-check by name to avoid dupes
      const { data: existingByName } = await supabase
        .from("firms")
        .select("id")
        .ilike("name", r.firm_name)
        .limit(1);

      if (existingByName && existingByName.length > 0) {
        firmId = existingByName[0].id;
        // Update CRD if missing
        await supabase.from("firms").update({ crd: r.crd }).eq("id", firmId);
        console.log(`  Firm ${r.firm_name} matched by name, updated CRD`);
      } else {
        const { data: newFirm } = await supabase
          .from("firms")
          .insert({
            name: r.firm_name,
            crd: r.crd,
            aum: aumRaw,
            aum_display: r.aum_display,
            city: r.city,
            state: r.state,
            website: r.website || null,
            status: "Prospect",
            tier: aumRaw >= 1_000_000_000 ? 1 : 2,
          })
          .select("id")
          .single();

        if (newFirm) {
          firmId = newFirm.id;
          firmsCreated++;
        }
      }
    }

      // Create CIO profile if found
      if (firmId && r.cio_email) {
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", r.cio_email)
          .limit(1);

        if (!existingProfile || existingProfile.length === 0) {
          const initials = r.cio_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().substring(0, 2);
          await supabase.from("profiles").insert({
            full_name: r.cio_name,
            email: r.cio_email,
            linkedin_url: r.cio_linkedin || null,
            job_title: "Chief Investment Officer",
            firm_id: firmId,
            contact_type: "prospect_advisor",
            avatar_initials: initials,
          });
          contactsCreated++;
        }
      }

      // Create Head of Alts profile if found
      if (firmId && r.head_alts_email && r.head_alts_email !== r.cio_email) {
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", r.head_alts_email)
          .limit(1);

        if (!existingProfile || existingProfile.length === 0) {
          const initials = r.head_alts_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().substring(0, 2);
          await supabase.from("profiles").insert({
            full_name: r.head_alts_name,
            email: r.head_alts_email,
            linkedin_url: r.head_alts_linkedin || null,
            job_title: "Head of Alternatives",
            firm_id: firmId,
            contact_type: "prospect_advisor",
            avatar_initials: initials,
          });
          contactsCreated++;
        }
      }
    }

    // Generate CSV
    const csvHeader = "Firm Name,CRD,AUM,City,State,Website,Growth Signal,Private Credit,Distressed Debt,Alternatives,Strategy Notes,CIO Name,CIO Email,CIO LinkedIn,Head of Alts Name,Head of Alts Email,Head of Alts LinkedIn,KPC Hook";
    const csvRows = results.map((r) =>
      [
        esc(r.firm_name), esc(r.crd), esc(r.aum_display), esc(r.city), esc(r.state),
        esc(r.website), esc(r.growth_signal),
        r.invests_private_credit ? "Yes" : "No",
        r.invests_distressed_debt ? "Yes" : "No",
        r.invests_alternatives ? "Yes" : "No",
        esc(r.adv_strategy_notes),
        esc(r.cio_name), esc(r.cio_email), esc(r.cio_linkedin),
        esc(r.head_alts_name), esc(r.head_alts_email), esc(r.head_alts_linkedin),
        esc(r.kpc_hook),
      ].join(",")
    );
    const csv = [csvHeader, ...csvRows].join("\n");

    console.log(`Prospect research complete: ${results.length} firms, ${firmsCreated} new firms created, ${firmsSkipped} skipped (no CRD/AUM), ${contactsCreated} contacts added`);

    return new Response(
      JSON.stringify({
        success: true,
        firms_researched: results.length,
        firms_created: firmsCreated,
        firms_skipped: firmsSkipped,
        contacts_created: contactsCreated,
        results,
        csv,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("prospect-rias error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

// ── Helpers ──

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function esc(val: string) {
  if (!val) return "";
  if (val.includes(",") || val.includes('"') || val.includes("\n")) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

function parseAum(display: string): number {
  if (!display) return 0;
  const n = parseFloat(display.replace(/[^0-9.]/g, ""));
  if (display.toUpperCase().includes("B")) return Math.round(n * 1_000_000_000);
  if (display.toUpperCase().includes("M")) return Math.round(n * 1_000_000);
  return 0;
}

async function searchApolloContact(
  apiKey: string,
  firmName: string,
  titles: string[]
): Promise<{ name: string; email: string; linkedin_url: string } | null> {
  try {
    const res = await fetch("https://api.apollo.io/v1/mixed_people/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Api-Key": apiKey },
      body: JSON.stringify({
        organization_name: firmName,
        person_titles: titles,
        per_page: 1,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const person = data.people?.[0];
      if (person) {
        return {
          name: person.name || `${person.first_name} ${person.last_name}`,
          email: person.email || "",
          linkedin_url: person.linkedin_url || "",
        };
      }
    }
  } catch (e) {
    console.error(`Apollo search failed for ${firmName}:`, e);
  }
  return null;
}
