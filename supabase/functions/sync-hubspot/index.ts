import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const HUBSPOT_API = "https://api.hubapi.com";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Parse request body
  let syncType = "all";
  let ownerId: string | undefined;
  try {
    const body = await req.json();
    if (body?.type) syncType = body.type;
    if (body?.owner_id) ownerId = String(body.owner_id);
  } catch { /* no body is fine */ }

  const HUBSPOT_API_KEY = Deno.env.get("HUBSPOT_API_KEY");
  if (!HUBSPOT_API_KEY) {
    return new Response(
      JSON.stringify({ error: "HUBSPOT_API_KEY not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  const results = { contacts: { created: 0, updated: 0 }, companies: { created: 0, updated: 0 }, errors: [] as string[] };

  try {
    // --- Sync Contacts → profiles ---
    if (syncType === "all" || syncType === "contacts") {

      if (ownerId) {
        // Use HubSpot Search API to filter by owner
        let after: number | undefined;
        do {
          const searchBody: Record<string, unknown> = {
            filterGroups: [{
              filters: [{
                propertyName: "hubspot_owner_id",
                operator: "EQ",
                value: ownerId,
              }],
            }],
            properties: ["firstname", "lastname", "email", "jobtitle", "city", "state", "linkedin"],
            limit: 100,
          };
          if (after !== undefined) searchBody.after = after;

          console.log("Searching contacts for owner:", ownerId, "after:", after ?? "first");

          const res = await fetch(`${HUBSPOT_API}/crm/v3/objects/contacts/search`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${HUBSPOT_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(searchBody),
          });

          if (!res.ok) {
            const body = await res.text();
            throw new Error(`HubSpot contacts search API error [${res.status}]: ${body}`);
          }

          const data = await res.json();
          console.log(`Got ${data.results?.length ?? 0} contacts for owner ${ownerId}`);

          for (const contact of data.results ?? []) {
            await upsertContact(supabase, contact, results);
          }

          after = data.paging?.next?.after ? Number(data.paging.next.after) : undefined;
        } while (after !== undefined);

      } else {
        // Original: fetch all contacts
        let after: string | undefined;
        do {
          const url = new URL(`${HUBSPOT_API}/crm/v3/objects/contacts`);
          url.searchParams.set("limit", "100");
          url.searchParams.set("properties", "firstname,lastname,email,jobtitle,city,state,linkedin");
          if (after) url.searchParams.set("after", after);

          const res = await fetch(url.toString(), {
            headers: { Authorization: `Bearer ${HUBSPOT_API_KEY}` },
          });

          if (!res.ok) {
            const body = await res.text();
            throw new Error(`HubSpot contacts API error [${res.status}]: ${body}`);
          }

          const data = await res.json();

          for (const contact of data.results ?? []) {
            await upsertContact(supabase, contact, results);
          }

          after = data.paging?.next?.after;
        } while (after);
      }
    } // end contacts

    // --- Sync Companies → firms ---
    if (syncType === "all" || syncType === "companies") {
    let after: string | undefined;
    do {
      const url = new URL(`${HUBSPOT_API}/crm/v3/objects/companies`);
      url.searchParams.set("limit", "100");
      url.searchParams.set("properties", "name,city,state,numberofemployees,annualrevenue,industry");
      if (after) url.searchParams.set("after", after);

      console.log("Fetching companies page, after:", after ?? "first");
      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${HUBSPOT_API_KEY}` },
      });

      if (!res.ok) {
        const body = await res.text();
        throw new Error(`HubSpot companies API error [${res.status}]: ${body}`);
      }

      const data = await res.json();
      console.log(`Got ${data.results?.length ?? 0} companies`);

      for (const company of data.results ?? []) {
        const props = company.properties ?? {};
        const name = props.name;
        if (!name) continue;

        const revenue = props.annualrevenue ? Number(props.annualrevenue) : 0;
        const formatAum = (val: number) => {
          if (val >= 1e9) return `$${(val / 1e9).toFixed(1)}B`;
          if (val >= 1e6) return `$${(val / 1e6).toFixed(0)}M`;
          if (val >= 1e3) return `$${(val / 1e3).toFixed(0)}K`;
          return `$${val}`;
        };

        const firmData = {
          hubspot_id: String(company.id),
          name,
          city: props.city || "",
          state: props.state || "",
          aum: revenue,
          aum_display: revenue ? formatAum(revenue) : "",
          advisor_count: props.numberofemployees ? Number(props.numberofemployees) : 0,
          hubspot_synced_at: new Date().toISOString(),
        };

        const { data: existing } = await supabase
          .from("firms")
          .select("id")
          .eq("hubspot_id", String(company.id))
          .maybeSingle();

        if (existing) {
          await supabase.from("firms").update(firmData).eq("id", existing.id);
          results.companies.updated++;
        } else {
          await supabase.from("firms").insert(firmData);
          results.companies.created++;
        }
      }

      after = data.paging?.next?.after;
    } while (after);
    } // end companies

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    results.errors.push(msg);
    console.error("HubSpot sync error:", msg);
  }

  return new Response(JSON.stringify(results), {
    status: results.errors.length > 0 ? 207 : 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});

// Shared contact upsert logic
async function upsertContact(
  supabase: ReturnType<typeof createClient>,
  contact: { id: string; properties?: Record<string, string> },
  results: { contacts: { created: number; updated: number } }
) {
  const props = contact.properties ?? {};
  const fullName = [props.firstname, props.lastname].filter(Boolean).join(" ") || "Unknown";
  const email = props.email;
  if (!email) return;

  const initials = fullName
    .split(" ")
    .map((w: string) => w[0]?.toUpperCase())
    .join("")
    .slice(0, 2);

  const profileData = {
    hubspot_id: String(contact.id),
    full_name: fullName,
    email,
    avatar_initials: initials,
    job_title: props.jobtitle || null,
    location: [props.city, props.state].filter(Boolean).join(", ") || null,
    city: props.city || "",
    state: props.state || "",
    linkedin_url: props.linkedin || null,
    hubspot_synced_at: new Date().toISOString(),
  };

  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("hubspot_id", String(contact.id))
    .maybeSingle();

  if (existing) {
    await supabase.from("profiles").update(profileData).eq("id", existing.id);
    results.contacts.updated++;
  } else {
    await supabase.from("profiles").insert(profileData);
    results.contacts.created++;
  }
}
