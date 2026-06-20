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
    const { batchSize = 10, skipIds = [] } = await req.json().catch(() => ({}));

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    if (!PERPLEXITY_API_KEY) {
      throw new Error("PERPLEXITY_API_KEY not configured");
    }

    // Find firms with CRD but no AUM
    let query = supabase
      .from("firms")
      .select("id, name, crd, website, aum, aum_display")
      .eq("aum", 0)
      .neq("crd", "")
      .order("created_at", { ascending: false })
      .limit(Math.min(batchSize, 20));

    const { data: firms, error } = await query;

    if (error) throw error;
    
    // Filter out skipIds client-side
    const filteredFirms = skipIds.length > 0 
      ? firms?.filter(f => !skipIds.includes(f.id)) 
      : firms;

    if (!filteredFirms || filteredFirms.length === 0) {
      return new Response(
        JSON.stringify({ success: true, updated: 0, remaining: 0, message: "All firms have AUM data" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Backfill AUM: processing ${filteredFirms.length} firms with CRDs (SEC mode)`);

    let updated = 0;
    let failed = 0;
    const results: Array<{ name: string; crd: string; aum: number; aum_display: string; success: boolean }> = [];

    for (const firm of filteredFirms) {
      try {
        // Use SEC search mode with a more specific prompt
        const res = await fetch("https://api.perplexity.ai/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${PERPLEXITY_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "sonar-pro",
            search_mode: "sec",
            messages: [
              {
                role: "system",
                content: `You are an SEC filing analyst. Look up the latest Form ADV filing for investment advisers. Return ONLY valid JSON: {"raum": <number>, "city": "<string>", "state": "<XX>", "num_accounts": <number>}. The "raum" field should be the raw dollar amount of Regulatory Assets Under Management from Item 5.F(2)(c) of Form ADV Part 1A. If not found, set raum to 0.`,
              },
              {
                role: "user",
                content: `Look up the most recent Form ADV Part 1A for the investment adviser with CRD number ${firm.crd} ("${firm.name}"). What is the total Regulatory Assets Under Management (RAUM) reported in Item 5.F(2)(c)?`,
              },
            ],
            max_tokens: 300,
            temperature: 0.1,
          }),
        });

        if (!res.ok) {
          const errText = await res.text();
          console.error(`✗ ${firm.name} (CRD ${firm.crd}): API error ${res.status} - ${errText}`);
          failed++;
          results.push({ name: firm.name, crd: firm.crd, aum: 0, aum_display: "", success: false });
          continue;
        }

        const data = await res.json();
        const content = data.choices?.[0]?.message?.content || "";
        const jsonMatch = content.match(/\{[\s\S]*?\}/);

        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          console.log(`  ${firm.name} raw response:`, JSON.stringify(parsed));

          let aumRaw = 0;
          
          // Try raum first (raw number), then aum string
          if (parsed.raum && typeof parsed.raum === "number" && parsed.raum > 0) {
            aumRaw = Math.round(parsed.raum);
          } else {
            // Fallback: parse string values
            const aumStr = String(parsed.raum || parsed.aum || parsed.aum_display || "");
            if (aumStr) {
              const upper = aumStr.toUpperCase().replace(/[^0-9.BMK]/g, "");
              const n = parseFloat(upper.replace(/[^0-9.]/g, ""));
              if (!isNaN(n)) {
                if (upper.includes("B")) aumRaw = Math.round(n * 1_000_000_000);
                else if (upper.includes("M")) aumRaw = Math.round(n * 1_000_000);
                else if (upper.includes("K")) aumRaw = Math.round(n * 1_000);
                else if (n > 100_000) aumRaw = Math.round(n);
              }
            }
          }

          if (aumRaw > 0) {
            const finalDisplay = aumRaw >= 1_000_000_000
              ? `$${(aumRaw / 1_000_000_000).toFixed(1)}B`
              : aumRaw >= 1_000_000
              ? `$${(aumRaw / 1_000_000).toFixed(0)}M`
              : `$${aumRaw.toLocaleString()}`;

            const updateData: Record<string, unknown> = {
              aum: aumRaw,
              aum_display: finalDisplay,
            };
            if (parsed.city) updateData.city = parsed.city;
            if (parsed.state && parsed.state.length === 2) updateData.state = parsed.state;
            if (parsed.num_accounts) updateData.num_clients = String(parsed.num_accounts);

            await supabase.from("firms").update(updateData).eq("id", firm.id);
            updated++;
            console.log(`✓ ${firm.name} (CRD ${firm.crd}): AUM = ${finalDisplay}`);
            results.push({ name: firm.name, crd: firm.crd, aum: aumRaw, aum_display: finalDisplay, success: true });
          } else {
            console.log(`○ ${firm.name} (CRD ${firm.crd}): No AUM found in SEC filings`);
            failed++;
            results.push({ name: firm.name, crd: firm.crd, aum: 0, aum_display: "", success: false });
          }
        } else {
          console.log(`○ ${firm.name} (CRD ${firm.crd}): No JSON in response - ${content.substring(0, 100)}`);
          failed++;
          results.push({ name: firm.name, crd: firm.crd, aum: 0, aum_display: "", success: false });
        }

        await new Promise((r) => setTimeout(r, 800));
      } catch (e) {
        console.error(`✗ ${firm.name}:`, e);
        failed++;
        results.push({ name: firm.name, crd: firm.crd, aum: 0, aum_display: "", success: false });
      }
    }

    // Count remaining
    const { count: remaining } = await supabase
      .from("firms")
      .select("id", { count: "exact", head: true })
      .eq("aum", 0)
      .neq("crd", "");

    console.log(`Complete: ${updated} updated, ${failed} failed, ${remaining} remaining`);

    return new Response(
      JSON.stringify({ success: true, updated, failed, remaining: remaining || 0, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("backfill-firm-aum error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
