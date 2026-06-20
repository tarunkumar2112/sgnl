import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const FUND_KEYWORDS = [
  "private equity", "hedge fund", "venture capital", "pe ", "hf ", "vc ",
  "fund manager", "portfolio manager", "fund of funds", "general partner",
  "managing director", "investment banking", "capital markets",
];
const RIA_KEYWORDS = [
  "ria", "registered investment advi", "wealth manage", "financial advi",
  "financial planner", "cfp", "cfa", "fiduciary", "wealth advi",
  "investment advi", "financial consult",
];
const LP_KEYWORDS = [
  "family office", "endowment", "foundation", "pension", "sovereign wealth",
  "institutional investor", "lp ", "limited partner", "high net worth",
  "hnw", "uhnw", "trust", "family holdings", "family capital",
  "family wealth", "family invest",
];
const LP_EMAIL_DOMAINS = [
  "wefamily", "familyoffice", "foffice", "familycap",
];
const SERVICE_PROVIDER_KEYWORDS = [
  "fund admin", "administrator", "auditor", "audit", "accounting",
  "legal", "attorney", "counsel", "law firm", "lawyer",
  "prime broker", "custodian", "compliance", "regulatory",
  "placement agent", "distributor", "marketing",
  "technology", "software", "data provider", "analytics",
  "consultant", "consulting", "outsourc", "operations",
  "transfer agent", "tax", "valuation", "prime services", "pershing",
];

function classify(jobTitle: string | null, email: string, bio: string | null): string {
  const text = [jobTitle, email, bio].filter(Boolean).join(" ").toLowerCase();
  const emailDomain = (email || "").split("@")[1]?.split(".")[0]?.toLowerCase() || "";
  
  // Check email domain for family office signals first
  if (LP_EMAIL_DOMAINS.some((d) => emailDomain.includes(d))) return "family_office";
  
  if (LP_KEYWORDS.some((kw) => text.includes(kw))) return "family_office";
  if (FUND_KEYWORDS.some((kw) => text.includes(kw))) return "friend_of_firm";
  if (SERVICE_PROVIDER_KEYWORDS.some((kw) => text.includes(kw))) return "service_provider";
  if (RIA_KEYWORDS.some((kw) => text.includes(kw))) return "wealth_advisor";
  return "wealth_advisor";
}

const ENRICH_BATCH = 50;
const MAX_DURATION_MS = 50_000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const body = await req.json().catch(() => ({}));
    const enrichFirst = body.enrich_first === true;
    const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
    const startTime = Date.now();

    let enriched = 0;
    let remainingUnenriched = 0;

    if (enrichFirst && APOLLO_API_KEY) {
      const { data: unenriched } = await supabase
        .from("profiles")
        .select("id, email")
        .is("enriched_at", null)
        .not("email", "is", null)
        .limit(ENRICH_BATCH);

      for (const profile of unenriched || []) {
        if (Date.now() - startTime > MAX_DURATION_MS) break;

        try {
          const res = await fetch("https://api.apollo.io/v1/people/match", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Api-Key": APOLLO_API_KEY },
            body: JSON.stringify({ email: profile.email }),
          });
          if (res.ok) {
            const { person } = await res.json();
            const profileUpdate: Record<string, unknown> = {
              enriched_at: new Date().toISOString(),
            };

            if (person) {
              const city = person.city || "";
              const state = person.state || "";
              const country = person.country || "";
              profileUpdate.job_title = person.title || null;
              profileUpdate.photo_url = person.photo_url || null;
              profileUpdate.location = [city, state, country].filter(Boolean).join(", ") || null;
              profileUpdate.linkedin_url = person.linkedin_url || null;
            }

            await supabase.from("profiles").update(profileUpdate).eq("id", profile.id);
            enriched++;
          }
          await new Promise((r) => setTimeout(r, 200));
        } catch (e) {
          console.error(`Enrich ${profile.id}:`, e);
        }
      }

      const { count } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .is("enriched_at", null)
        .not("email", "is", null);
      remainingUnenriched = count || 0;
    }

    // Step 2: Classify ALL profiles
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, email, job_title, bio")
      .limit(2000);

    if (error) throw error;

    const buckets: Record<string, string[]> = {
      wealth_advisor: [], prospect_advisor: [], family_office: [], friend_of_firm: [], service_provider: [],
    };

    for (const p of profiles || []) {
      buckets[classify(p.job_title, p.email, p.bio)].push(p.id);
    }

    for (const [type, ids] of Object.entries(buckets)) {
      if (!ids.length) continue;
      for (let i = 0; i < ids.length; i += 100) {
        const chunk = ids.slice(i, i + 100);
        await supabase.from("profiles")
          .update({ contact_type: type } as any)
          .in("id", chunk);
      }
    }

    const classified = (profiles || []).length;
    const breakdown = Object.fromEntries(
      Object.entries(buckets).map(([k, v]) => [k, v.length])
    );

    return new Response(
      JSON.stringify({ success: true, classified, enriched, remaining_unenriched: remainingUnenriched, breakdown }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("classify-contacts error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
