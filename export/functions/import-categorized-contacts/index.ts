import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function mapCategory(raw: string): string {
  const lower = raw.toLowerCase().trim();
  if (lower.includes("wealth")) return "wealth_advisor";
  if (lower.includes("prospect")) return "prospect_advisor";
  if (lower.includes("family")) return "family_office";
  if (lower.includes("friend")) return "friend_of_firm";
  if (lower.includes("service")) return "service_provider";
  return "wealth_advisor";
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function parseCSV(text: string): Array<Record<string, string>> {
  const lines = text.split("\n").filter((l) => l.trim());
  if (lines.length < 2) return [];
  const headers = parseCSVLine(lines[0]).map((h) =>
    h.trim().toLowerCase().replace(/\s+/g, "_")
  );
  const contacts: Array<Record<string, string>> = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = (values[idx] || "").trim();
    });
    contacts.push(row);
  }
  return contacts;
}

/** Normalize Apollo CSV column names to the expected schema */
function normalizeRow(row: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = { ...row };

  // Apollo column aliases
  const aliases: Record<string, string> = {
    "title": "job_title",
    "company_name": "firm_name",
    "company": "firm_name",
    "person_linkedin_url": "linkedin_url",
    "linkedin": "linkedin_url",
    "company_city": "city",
    "company_state": "state",
    "company_website": "firm_website",
    "website": "firm_website",
    "#_employees": "employee_count",
  };

  for (const [src, dst] of Object.entries(aliases)) {
    if (row[src] && !out[dst]) {
      out[dst] = row[src];
    }
  }

  // Phone: pick the first non-empty from multiple Apollo phone columns
  if (!out.phone) {
    const phoneCols = ["work_direct_phone", "mobile_phone", "corporate_phone", "home_phone", "other_phone"];
    for (const col of phoneCols) {
      if (row[col]?.trim()) {
        out.phone = row[col].trim();
        break;
      }
    }
  }

  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const ownerId: string | null = body.owner_id || null;
    let contacts: Array<Record<string, string>> = [];

    if (body.csv_url) {
      const res = await fetch(body.csv_url);
      if (!res.ok) throw new Error(`Failed to fetch CSV: ${res.status}`);
      const text = await res.text();
      contacts = parseCSV(text);
    } else if (body.csv_text) {
      contacts = parseCSV(body.csv_text);
    } else if (body.contacts) {
      contacts = body.contacts;
    } else {
      throw new Error("Provide csv_url, csv_text, or contacts array");
    }

    if (!contacts.length) throw new Error("No contacts to import");

    // Normalize all rows (handles Apollo + standard formats)
    contacts = contacts.map(normalizeRow);

    // Detect if contact_category column exists
    const hasCategory = contacts.some((r) => r.contact_category?.trim());

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let created = 0;
    let skipped = 0;
    let firmsCreated = 0;
    let firmsMatched = 0;
    const byCategory: Record<string, number> = {};
    const errors: string[] = [];

    for (const row of contacts) {
      const email = (row.email || "").trim();
      const firstName = (row.first_name || "").trim();
      const lastName = (row.last_name || "").trim();
      const fullName = `${firstName} ${lastName}`.trim();
      if (!email || !fullName) {
        skipped++;
        continue;
      }

      // Check for existing profile by email
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .limit(1);

      if (existing?.length) {
        skipped++;
        continue;
      }

      // If contact has a CRD, classify as wealth_advisor regardless of category
      const hasCrd = !!(row.crd || "").trim();
      const contactType = hasCrd
        ? "wealth_advisor"
        : hasCategory
          ? mapCategory(row.contact_category || "")
          : "prospect_advisor";
      byCategory[contactType] = (byCategory[contactType] || 0) + 1;

      // Resolve firm if provided
      let firmId: string | null = null;
      const firmName = (row.firm_name || "").trim();
      const firmCrd = (row.firm_crd || "").trim();

      if (firmName) {
        if (firmCrd) {
          const { data: byCrd } = await supabase
            .from("firms").select("id").eq("crd", firmCrd).limit(1);
          if (byCrd?.length) firmId = byCrd[0].id;
        }
        if (!firmId) {
          const { data: byName } = await supabase
            .from("firms").select("id").ilike("name", firmName).limit(1);
          if (byName?.length) {
            firmId = byName[0].id;
            if (firmCrd) {
              await supabase.from("firms").update({ crd: firmCrd }).eq("id", firmId);
            }
          }
        }
        if (!firmId) {
          const firmInsert: Record<string, any> = {
            name: firmName,
            crd: firmCrd || "",
            status: "Prospect",
            tier: 2,
          };
          if (row.firm_website) firmInsert.website = row.firm_website;
          const { data: newFirm } = await supabase
            .from("firms")
            .insert(firmInsert)
            .select("id").single();
          if (newFirm) { firmId = newFirm.id; firmsCreated++; }
        } else {
          firmsMatched++;
        }
      }

      const initials = ((firstName[0] || "") + (lastName[0] || "")).toUpperCase();

      const insertData: Record<string, any> = {
        full_name: fullName,
        email,
        job_title: (row.job_title || "").trim() || null,
        phone: (row.phone || "").trim() || null,
        city: (row.city || "").trim() || "",
        state: (row.state || "").trim() || "",
        linkedin_url: (row.linkedin_url || "").trim() || null,
        crd: (row.crd || "").trim() || null,
        contact_type: contactType,
        firm_id: firmId,
        avatar_initials: initials,
      };
      if (ownerId) insertData.owner_id = ownerId;

      const { error: insertErr } = await supabase.from("profiles").insert(insertData);

      if (insertErr) {
        errors.push(`${email}: ${insertErr.message}`);
        skipped++;
      } else {
        created++;
      }
    }

    console.log(`Import complete: ${created} created, ${skipped} skipped, ${firmsCreated} firms created, ${errors.length} errors`);

    return new Response(
      JSON.stringify({
        success: true,
        total_rows: contacts.length,
        created,
        skipped,
        firms_created: firmsCreated,
        firms_matched: firmsMatched,
        by_category: byCategory,
        errors: errors.slice(0, 10),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("import-categorized-contacts error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
