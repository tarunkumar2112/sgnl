import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const { period, offset = 0, limit = 25 } = await req.json();
  if (!period) return new Response(JSON.stringify({ error: "period required" }), { status: 400, headers: corsHeaders });

  const admin = createClient(supabaseUrl, serviceKey);
  const { data: stmts, error } = await admin
    .from("client_statements")
    .select("investor_id")
    .eq("period", period)
    .not("investor_id", "is", null);

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: corsHeaders });

  const allIds = [...new Set((stmts || []).map((s: any) => s.investor_id))];
  const batch = allIds.slice(offset, offset + limit);
  let success = 0, failed = 0;
  const failures: string[] = [];

  for (const id of batch) {
    try {
      const res = await fetch(`${supabaseUrl}/functions/v1/generate-statement`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${serviceKey}`,
        },
        body: JSON.stringify({ investor_id: id, period, store: true }),
      });
      if (!res.ok) throw new Error(await res.text());
      success++;
    } catch (e) {
      failed++;
      failures.push(id);
    }
  }

  return new Response(JSON.stringify({ 
    total: allIds.length, 
    batch_start: offset, 
    batch_end: offset + batch.length,
    success, 
    failed, 
    failures,
    has_more: offset + limit < allIds.length 
  }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
