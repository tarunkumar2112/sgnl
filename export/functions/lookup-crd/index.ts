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
    const { batchSize = 10 } = await req.json().catch(() => ({}));
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    if (!PERPLEXITY_API_KEY) {
      throw new Error("PERPLEXITY_API_KEY not configured");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Find advisors without CRD who have a firm or firm name
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, firm_id, firms:firm_id(name, crd, website)")
      .eq("contact_type", "wealth_advisor")
      .is("crd", null)
      .order("created_at", { ascending: true })
      .limit(Math.min(batchSize, 25));

    if (error) throw error;
    if (!profiles || profiles.length === 0) {
      return new Response(
        JSON.stringify({ success: true, updated: 0, remaining: 0, message: "All advisors already have CRDs" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`CRD Lookup: processing ${profiles.length} advisors`);
    let updated = 0;
    let skipped = 0;
    const results: Array<{ name: string; crd?: string; success: boolean; error?: string }> = [];

    for (const profile of profiles) {
      try {
        const firm = (profile as any).firms;
        const firmName = firm?.name || "";
        const firmWebsite = firm?.website || "";

        // If the firm already has a CRD, use it
        if (firm?.crd && firm.crd.trim() !== "") {
          await supabase.from("profiles").update({ crd: firm.crd }).eq("id", profile.id);
          updated++;
          results.push({ name: profile.full_name, crd: firm.crd, success: true });
          console.log(`✓ ${profile.full_name} → CRD ${firm.crd} (from firm)`);
          continue;
        }

        // Use Perplexity to look up CRD from SEC
        const searchQuery = firmName
          ? `What is the CRD number for "${profile.full_name}" at "${firmName}"? Search adviserinfo.sec.gov and brokercheck.finra.org.`
          : `What is the CRD number for financial advisor "${profile.full_name}" with email ${profile.email}? Search adviserinfo.sec.gov and brokercheck.finra.org.`;

        const res = await fetch("https://api.perplexity.ai/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${PERPLEXITY_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "sonar",
            messages: [
              {
                role: "system",
                content:
                  'You are a financial regulatory data researcher. Return ONLY a JSON object: {"individual_crd": "string", "firm_crd": "string", "confidence": "high|medium|low"}. Use empty string if not found. The individual_crd is for the person, firm_crd is for their firm.',
              },
              { role: "user", content: searchQuery },
            ],
            max_tokens: 200,
            temperature: 0.1,
          }),
        });

        if (!res.ok) {
          const errText = await res.text();
          results.push({ name: profile.full_name, success: false, error: errText });
          skipped++;
          continue;
        }

        const data = await res.json();
        const content = data.choices?.[0]?.message?.content || "";
        const jsonMatch = content.match(/\{[\s\S]*?\}/);

        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const crd = parsed.individual_crd || parsed.firm_crd || "";

          if (crd && crd.trim() !== "" && parsed.confidence !== "low") {
            await supabase.from("profiles").update({ crd: crd.trim() }).eq("id", profile.id);

            // Also update firm CRD if we got one and firm doesn't have it
            if (parsed.firm_crd && firm && (!firm.crd || firm.crd.trim() === "")) {
              await supabase.from("firms").update({ crd: parsed.firm_crd.trim() }).eq("id", firm.id);
            }

            updated++;
            results.push({ name: profile.full_name, crd: crd.trim(), success: true });
            console.log(`✓ ${profile.full_name} → CRD ${crd} (${parsed.confidence})`);
          } else {
            // Mark as looked up so we don't re-query
            await supabase.from("profiles").update({ crd: "N/A" }).eq("id", profile.id);
            skipped++;
            results.push({ name: profile.full_name, success: false, error: "No CRD found or low confidence" });
            console.log(`✗ ${profile.full_name}: no CRD found`);
          }
        } else {
          await supabase.from("profiles").update({ crd: "N/A" }).eq("id", profile.id);
          skipped++;
          results.push({ name: profile.full_name, success: false, error: "Could not parse response" });
        }

        await new Promise((r) => setTimeout(r, 1000));
      } catch (e) {
        skipped++;
        results.push({
          name: profile.full_name,
          success: false,
          error: e instanceof Error ? e.message : String(e),
        });
      }
    }

    // Count remaining
    const { count: remaining } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("contact_type", "wealth_advisor")
      .is("crd", null);

    console.log(`Complete: ${updated} updated, ${skipped} skipped, ${remaining} remaining`);

    return new Response(
      JSON.stringify({ success: true, updated, skipped, remaining: remaining || 0, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("lookup-crd error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
