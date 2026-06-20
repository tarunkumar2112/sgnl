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

  const HUBSPOT_API_KEY = Deno.env.get("HUBSPOT_API_KEY");
  if (!HUBSPOT_API_KEY) {
    return new Response(
      JSON.stringify({ error: "HUBSPOT_API_KEY not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const owners: Array<{ id: string; email: string; firstName: string; lastName: string }> = [];
    let after: string | undefined;

    do {
      const url = new URL("https://api.hubapi.com/crm/v3/owners");
      url.searchParams.set("limit", "100");
      if (after) url.searchParams.set("after", after);

      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${HUBSPOT_API_KEY}` },
      });

      if (!res.ok) {
        const body = await res.text();
        throw new Error(`HubSpot Owners API error [${res.status}]: ${body}`);
      }

      const data = await res.json();

      for (const owner of data.results ?? []) {
        owners.push({
          id: owner.id,
          email: owner.email ?? "",
          firstName: owner.firstName ?? "",
          lastName: owner.lastName ?? "",
        });
      }

      after = data.paging?.next?.after;
    } while (after);

    return new Response(JSON.stringify({ owners }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
