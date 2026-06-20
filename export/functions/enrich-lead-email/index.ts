import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
    if (!APOLLO_API_KEY) return json({ error: "APOLLO_API_KEY not configured" }, 500);

    const { leadId } = await req.json();
    if (!leadId) return json({ error: "leadId required" }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: lead, error: leadErr } = await supabase
      .from("leads")
      .select("id, full_name, company, email")
      .eq("id", leadId)
      .maybeSingle();
    if (leadErr) throw leadErr;
    if (!lead) return json({ error: "Lead not found" }, 404);
    if (lead.email) return json({ email: lead.email, alreadyHad: true });

    const parts = (lead.full_name || "").trim().split(/\s+/);
    const first_name = parts[0] || "";
    const last_name = parts.slice(1).join(" ") || "";
    if (!first_name || !last_name) {
      return json({ error: "Lead needs a full first + last name to enrich" }, 400);
    }

    const apolloBody: Record<string, unknown> = {
      first_name,
      last_name,
      reveal_personal_emails: true,
    };
    if (lead.company) apolloBody.organization_name = lead.company;

    const apolloRes = await fetch("https://api.apollo.io/v1/people/match", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Api-Key": APOLLO_API_KEY },
      body: JSON.stringify(apolloBody),
    });

    const apolloText = await apolloRes.text();
    if (!apolloRes.ok) {
      return json({ error: `Apollo [${apolloRes.status}]: ${apolloText.slice(0, 300)}` }, 502);
    }

    const apolloJson = JSON.parse(apolloText);
    const person = apolloJson.person;
    const email =
      person?.email ||
      person?.personal_emails?.[0] ||
      person?.contact?.email ||
      null;

    if (!email) {
      return json({ error: "Apollo found no email for this person", person: !!person }, 404);
    }

    const updates: Record<string, unknown> = { email };
    if (person?.linkedin_url) updates.linkedin_url = person.linkedin_url;

    const { error: updErr } = await supabase
      .from("leads")
      .update(updates)
      .eq("id", leadId);
    if (updErr) throw updErr;

    return json({ email, linkedin_url: person?.linkedin_url || null });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return json({ error: msg }, 500);
  }
});
