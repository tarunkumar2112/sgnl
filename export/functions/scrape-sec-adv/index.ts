import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const ACTOR_ID = "belcaidsaad~scrape-hnwi-for-wealth-management-market-saad-belcaid";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { firmId, crd, firmName, batchMode = false, batchSize = 10 } = await req.json();

    const APIFY_API_TOKEN = Deno.env.get("APIFY_API_TOKEN");
    if (!APIFY_API_TOKEN) {
      throw new Error("APIFY_API_TOKEN not configured");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Batch mode: find firms with CRD but no AUM
    let firmsToProcess: Array<{ id: string; name: string; crd: string }> = [];

    if (batchMode) {
      const { data: firms, error } = await supabase
        .from("firms")
        .select("id, name, crd")
        .eq("aum", 0)
        .neq("crd", "")
        .order("created_at", { ascending: false })
        .limit(Math.min(batchSize, 20));

      if (error) throw error;
      if (!firms || firms.length === 0) {
        return new Response(
          JSON.stringify({ success: true, updated: 0, message: "All firms have AUM data" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      firmsToProcess = firms;
    } else if (firmId && crd) {
      firmsToProcess = [{ id: firmId, name: firmName || "", crd }];
    } else {
      return new Response(
        JSON.stringify({ success: false, error: "Provide firmId+crd or set batchMode=true" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`SEC ADV scraper: processing ${firmsToProcess.length} firms`);

    const results: Array<{
      name: string;
      crd: string;
      success: boolean;
      aum_display?: string;
      error?: string;
    }> = [];
    let updated = 0;

    for (const firm of firmsToProcess) {
      try {
        // Call Apify actor synchronously with CRD input
        const actorUrl = `https://api.apify.com/v2/acts/${ACTOR_ID}/run-sync-get-dataset-items?token=${APIFY_API_TOKEN}`;

        const actorRes = await fetch(actorUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            searchQuery: firm.crd,
            maxResults: 1,
          }),
        });

        if (!actorRes.ok) {
          const errText = await actorRes.text();
          console.error(`✗ ${firm.name} (CRD ${firm.crd}): Apify error ${actorRes.status} - ${errText}`);
          results.push({ name: firm.name, crd: firm.crd, success: false, error: `Apify ${actorRes.status}` });
          continue;
        }

        const items = await actorRes.json();
        console.log(`  ${firm.name}: got ${Array.isArray(items) ? items.length : 0} results from Apify`);

        if (!Array.isArray(items) || items.length === 0) {
          results.push({ name: firm.name, crd: firm.crd, success: false, error: "No results" });
          continue;
        }

        // Extract SEC data from the first matching result
        const item = items[0];
        const updateData: Record<string, unknown> = {};

        // Parse AUM from various possible field names
        const aumRaw = item.aum || item.assets_under_management || item.regulatory_aum || item.total_aum;
        if (aumRaw) {
          const parsed = parseAum(String(aumRaw));
          if (parsed > 0) {
            updateData.aum = parsed;
            updateData.aum_display = formatAum(parsed);
          }
        }

        // Additional fields from Form ADV
        if (item.city && !item.city.includes("N/A")) updateData.city = item.city;
        if (item.state && item.state.length === 2) updateData.state = item.state;
        if (item.num_clients || item.number_of_accounts) {
          updateData.num_clients = String(item.num_clients || item.number_of_accounts);
        }
        if (item.custodian) updateData.custodian = item.custodian;
        if (item.website) updateData.website = item.website;

        if (Object.keys(updateData).length > 0) {
          const { error: upErr } = await supabase
            .from("firms")
            .update(updateData)
            .eq("id", firm.id);

          if (upErr) {
            console.error(`✗ ${firm.name}: DB update failed - ${upErr.message}`);
            results.push({ name: firm.name, crd: firm.crd, success: false, error: upErr.message });
          } else {
            updated++;
            console.log(`✓ ${firm.name} (CRD ${firm.crd}): AUM = ${updateData.aum_display || "no AUM"}, fields: ${Object.keys(updateData).join(", ")}`);
            results.push({
              name: firm.name,
              crd: firm.crd,
              success: true,
              aum_display: updateData.aum_display as string || "",
            });
          }
        } else {
          console.log(`○ ${firm.name}: no usable fields in Apify response`);
          results.push({ name: firm.name, crd: firm.crd, success: false, error: "No usable data" });
        }

        // Rate limit between calls
        if (firmsToProcess.length > 1) {
          await new Promise((r) => setTimeout(r, 1000));
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        console.error(`✗ ${firm.name}:`, msg);
        results.push({ name: firm.name, crd: firm.crd, success: false, error: msg });
      }
    }

    return new Response(
      JSON.stringify({ success: true, updated, total: firmsToProcess.length, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("scrape-sec-adv error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

/** Parse AUM strings like "$396M", "$1.2B", "396538657" to raw number */
function parseAum(str: string): number {
  const upper = str.toUpperCase().replace(/[^0-9.BMK]/g, "");
  const n = parseFloat(upper.replace(/[^0-9.]/g, ""));
  if (isNaN(n)) return 0;
  if (upper.includes("B")) return Math.round(n * 1_000_000_000);
  if (upper.includes("M")) return Math.round(n * 1_000_000);
  if (upper.includes("K")) return Math.round(n * 1_000);
  if (n > 100_000) return Math.round(n);
  return 0;
}

/** Format raw AUM number to display string */
function formatAum(raw: number): string {
  if (raw >= 1_000_000_000) return `$${(raw / 1_000_000_000).toFixed(1)}B`;
  if (raw >= 1_000_000) return `$${(raw / 1_000_000).toFixed(0)}M`;
  return `$${raw.toLocaleString()}`;
}
