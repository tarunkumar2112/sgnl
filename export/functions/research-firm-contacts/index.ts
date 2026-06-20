import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

/**
 * Deep Contact Research: For a batch of firms, search Apollo People API
 * by domain for C-Level/Partner contacts (CEO, CIO). Then enrich to get
 * verified emails. Saves contacts as profiles linked to the firm.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { firmIds } = await req.json();
    if (!firmIds || !Array.isArray(firmIds) || firmIds.length === 0) {
      throw new Error("firmIds array is required");
    }

    const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
    if (!APOLLO_API_KEY) throw new Error("APOLLO_API_KEY not configured");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: firms, error: firmsErr } = await supabase
      .from("firms")
      .select("id, name, website, crd")
      .in("id", firmIds);

    if (firmsErr) throw new Error(`Failed to fetch firms: ${firmsErr.message}`);
    if (!firms || firms.length === 0) throw new Error("No firms found");

    const results: {
      firm: string;
      contacts_found: number;
      contacts_saved: number;
      skipped_unverified: number;
      skipped_existing: number;
      error?: string;
    }[] = [];

    const TARGET_TITLES = [
      "CEO", "Chief Executive Officer",
      "CIO", "Chief Investment Officer",
      "Partner", "Managing Partner", "Senior Partner",
      "President", "Managing Director",
      "CFO", "Chief Financial Officer",
      "COO", "Chief Operating Officer",
      "Founder", "Co-Founder",
    ];

    const apolloHeaders = {
      "Content-Type": "application/json",
      "X-Api-Key": APOLLO_API_KEY,
    };

    for (const firm of firms) {
      const firmResult = {
        firm: firm.name,
        contacts_found: 0,
        contacts_saved: 0,
        skipped_unverified: 0,
        skipped_existing: 0,
      };

      try {
        // Extract domain from website
        let domain = "";
        if (firm.website) {
          try {
            const url = new URL(firm.website.startsWith("http") ? firm.website : `https://${firm.website}`);
            domain = url.hostname.replace(/^www\./, "");
          } catch {
            domain = firm.website.replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0];
          }
        }

        // Step 1: Search for people using api_search endpoint
        const searchBody: Record<string, unknown> = {
          page: 1,
          per_page: 25,
          person_titles: TARGET_TITLES,
          person_seniorities: ["c_suite", "partner", "owner", "founder"],
        };

        if (domain) {
          searchBody.q_organization_domains = domain;
        } else {
          searchBody.q_organization_name = firm.name;
        }

        console.log(`Apollo api_search for ${firm.name} (domain: ${domain || "N/A"})`);

        const searchRes = await fetch("https://api.apollo.io/api/v1/mixed_people/api_search", {
          method: "POST",
          headers: apolloHeaders,
          body: JSON.stringify(searchBody),
        });

        if (!searchRes.ok) {
          const errText = await searchRes.text();
          console.error(`Apollo search error for ${firm.name}: [${searchRes.status}] ${errText}`);
          results.push({ ...firmResult, error: `Apollo search ${searchRes.status}` });
          continue;
        }

        const searchData = await searchRes.json();
        const people = searchData.people || [];
        firmResult.contacts_found = people.length;
        console.log(`Found ${people.length} contacts for ${firm.name}`);

        // Step 2: Enrich each person to get verified email
        for (const person of people) {
          const personId = person.id;
          if (!personId) {
            firmResult.skipped_unverified++;
            continue;
          }

          // Enrich using people/match with the Apollo person ID
          const enrichRes = await fetch("https://api.apollo.io/api/v1/people/match", {
            method: "POST",
            headers: apolloHeaders,
            body: JSON.stringify({ id: personId, reveal_personal_emails: false }),
          });

          if (!enrichRes.ok) {
            console.error(`Enrich error for ${person.first_name} ${person.last_name}: ${enrichRes.status}`);
            firmResult.skipped_unverified++;
            continue;
          }

          const enrichData = await enrichRes.json();
          const enrichedPerson = enrichData.person || {};
          const email = enrichedPerson.email;
          const emailStatus = enrichedPerson.email_status;

          // Safety switch: only import verified emails
          if (!email || emailStatus !== "verified") {
            firmResult.skipped_unverified++;
            console.log(`Skipping ${person.first_name} ${person.last_name} - email status: ${emailStatus || "none"}`);
            continue;
          }

          // Check if contact already exists
          const { data: existing } = await supabase
            .from("profiles")
            .select("id")
            .eq("email", email.toLowerCase())
            .maybeSingle();

          if (existing) {
            firmResult.skipped_existing++;
            console.log(`Skipping ${email} - already exists`);
            continue;
          }

          const fullName = `${enrichedPerson.first_name || person.first_name || ""} ${enrichedPerson.last_name || person.last_name || ""}`.trim();
          const initials = (
            (fullName.split(" ")[0]?.[0] || "") + (fullName.split(" ").slice(-1)[0]?.[0] || "")
          ).toUpperCase() || "??";

          const { error: insertErr } = await supabase.from("profiles").insert({
            full_name: fullName,
            email: email.toLowerCase(),
            job_title: enrichedPerson.title || person.title || null,
            phone: enrichedPerson.phone_numbers?.[0]?.sanitized_number || null,
            linkedin_url: enrichedPerson.linkedin_url || person.linkedin_url || null,
            photo_url: enrichedPerson.photo_url || person.photo_url || null,
            city: enrichedPerson.city || person.city || "",
            state: enrichedPerson.state || person.state || "",
            avatar_initials: initials,
            firm_id: firm.id,
            contact_type: "wealth_advisor",
            crd: firm.crd || null,
            bio: `Apollo Research: ${enrichedPerson.title || person.title || "Executive"} at ${firm.name}. Email verified.`,
            enriched_at: new Date().toISOString(),
          });

          if (insertErr) {
            console.error(`Insert error for ${email}: ${insertErr.message}`);
          } else {
            firmResult.contacts_saved++;
            console.log(`Saved: ${fullName} (${enrichedPerson.title || person.title}) at ${firm.name}`);
          }

          // Rate limit between enrichment calls
          await new Promise((r) => setTimeout(r, 100));
        }

        results.push(firmResult);

        // Rate limit between firms
        await new Promise((r) => setTimeout(r, 200));
      } catch (err) {
        console.error(`Error processing ${firm.name}:`, err);
        results.push({ ...firmResult, error: String(err) });
      }
    }

    const totalSaved = results.reduce((s, r) => s + r.contacts_saved, 0);
    const totalFound = results.reduce((s, r) => s + r.contacts_found, 0);
    const totalUnverified = results.reduce((s, r) => s + r.skipped_unverified, 0);

    return new Response(
      JSON.stringify({
        success: true,
        firms_processed: results.length,
        total_contacts_found: totalFound,
        total_contacts_saved: totalSaved,
        total_skipped_unverified: totalUnverified,
        results,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("research-firm-contacts error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
