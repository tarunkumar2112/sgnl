import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

async function fetchFromCrmApi(baseUrl: string, apiKey: string, entity: string, params: Record<string, string> = {}) {
  const url = new URL(`${baseUrl}/functions/v1/crm-api`);
  url.searchParams.set("entity", entity);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const res = await fetch(url.toString(), {
    headers: { "X-API-Key": apiKey, "Content-Type": "application/json" },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Source API error (${entity}): ${res.status} ${body}`);
  }
  return res.json();
}

async function fetchAllFromCrmApi(baseUrl: string, apiKey: string, entity: string, extraParams: Record<string, string> = {}) {
  let all: any[] = [];
  let offset = 0;
  const limit = 500;
  while (true) {
    const result = await fetchFromCrmApi(baseUrl, apiKey, entity, {
      ...extraParams,
      limit: String(limit),
      offset: String(offset),
    });
    const data = result.data || [];
    all = all.concat(data);
    if (data.length < limit) break;
    offset += limit;
  }
  return all;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const sourceUrl = (Deno.env.get("SOURCE_CRM_URL") || "").trim();
    const sourceApiKey = (Deno.env.get("SOURCE_CRM_SERVICE_ROLE_KEY") || "").trim();
    const sourceAnonKey = (Deno.env.get("SOURCE_CRM_ANON_KEY") || "").trim();
    if (!sourceUrl || !sourceApiKey) throw new Error("Source CRM credentials not configured");

    const dest = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const stats = { firms: 0, profiles: 0 };

    // 1. Pull prospect firms via crm-api
    const allFirms = await fetchAllFromCrmApi(sourceUrl, sourceApiKey, "firms", { status: "Prospect" });
    console.log(`Fetched ${allFirms.length} prospect firms`);

    // Batch upsert firms
    for (let i = 0; i < allFirms.length; i += 100) {
      const batch = allFirms.slice(i, i + 100).map((f: any) => {
        delete f.created_by;
        delete f.owner_id;
        return f;
      });
      const { error } = await dest.from("firms").upsert(batch, { onConflict: "id", ignoreDuplicates: false });
      if (error) console.error(`Firm batch ${i} error:`, error.message);
      else stats.firms += batch.length;
    }
    console.log(`Upserted ${stats.firms} firms`);

    // 2. Pull advisors linked to prospect firms
    //    Source has no "prospect_advisor" contact_type — advisors are "wealth_advisor" linked to prospect firms
    const prospectFirmIds = new Set(allFirms.map((f: any) => f.id));
    let allAdvisors: any[] = [];
    try {
      console.log("Fetching all advisors from source...");
      const allSourceAdvisors = await fetchAllFromCrmApi(sourceUrl, sourceApiKey, "advisors", {});
      // Filter to only those linked to prospect firms
      allAdvisors = allSourceAdvisors.filter((a: any) => a.firm_id && prospectFirmIds.has(a.firm_id));
      console.log(`Found ${allAdvisors.length} advisors linked to prospect firms (out of ${allSourceAdvisors.length} total)`);
    } catch (e) {
      console.error("Failed to fetch advisors:", (e as Error).message);
    }
    console.log(`Fetched ${allAdvisors.length} prospect advisors`);

    const firmIds = new Set(allFirms.map((f: any) => f.id));

    for (let i = 0; i < allAdvisors.length; i += 100) {
      const batch = allAdvisors.slice(i, i + 100).map((p: any) => {
        delete p.firms;
        delete p.owner_id;
        delete p.user_id;
        if (p.firm_id && !firmIds.has(p.firm_id)) p.firm_id = null;
        return p;
      });
      const { error } = await dest.from("profiles").upsert(batch, { onConflict: "id", ignoreDuplicates: false });
      if (error) console.error(`Profile batch ${i} error:`, error.message);
      else stats.profiles += batch.length;
    }

    console.log("Seed complete:", stats);

    return new Response(JSON.stringify({ success: true, ...stats }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("seed-prospects error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
