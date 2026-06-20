import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const sb = createClient(supabaseUrl, serviceKey);

    const { rows } = await req.json() as { rows: Record<string, string>[] };
    if (!Array.isArray(rows) || rows.length === 0) {
      return new Response(JSON.stringify({ error: "No rows provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Caches to avoid repeated lookups
    const firmCache = new Map<string, string>(); // name (lower) -> id
    const advisorCache = new Map<string, string>(); // "name|firm_id" -> id

    // Pre-load existing firms
    const { data: existingFirms } = await sb.from("firms").select("id, name");
    for (const f of existingFirms || []) {
      firmCache.set(f.name.toLowerCase(), f.id);
    }

    let imported = 0;
    let skipped = 0;
    let firmsCreated = 0;
    let advisorsCreated = 0;

    for (const row of rows) {
      const formidiumId = (row["Formidium ID"] || row["formidium_id"] || "").trim();
      const fullName = (row["Client"] || row["client"] || "").trim();
      const advisorName = (row["Advisor"] || row["advisor"] || "").trim();
      const riaName = (row["RIA"] || row["ria"] || "").trim();
      const amountRaw = String(row["Amount"] || row["amount"] || "0").trim();
      const email = (row["Email"] || row["email"] || "").trim();
      const address = (row["Address"] || row["address"] || "").trim();

      if (!fullName) { skipped++; continue; }

      // Check for existing formidium_id
      if (formidiumId) {
        const { data: existing } = await sb
          .from("investors")
          .select("id")
          .eq("formidium_id", formidiumId)
          .maybeSingle();
        if (existing) { skipped++; continue; }
      }

      // Parse AUM
      const cleanAmt = amountRaw.replace(/[$,\s]/g, "");
      const aum = Math.round(parseFloat(cleanAmt) || 0);
      const aumDisplay = amountRaw.startsWith("$") ? amountRaw : `$${amountRaw}`;

      // Determine type
      const isDirect =
        advisorName.toLowerCase() === "direct" &&
        riaName.toLowerCase() === "direct";

      let firmId: string | null = null;
      let advisorId: string | null = null;

      if (!isDirect && riaName && riaName.toLowerCase() !== "direct") {
        // Look up or create firm
        const riaLower = riaName.toLowerCase();
        if (firmCache.has(riaLower)) {
          firmId = firmCache.get(riaLower)!;
        } else {
          const { data: newFirm } = await sb
            .from("firms")
            .insert({ name: riaName, status: "Client" })
            .select("id")
            .single();
          if (newFirm) {
            firmId = newFirm.id;
            firmCache.set(riaLower, firmId);
            firmsCreated++;
          }
        }

        // Look up or create advisor profile
        if (advisorName && advisorName.toLowerCase() !== "direct") {
          const cacheKey = `${advisorName.toLowerCase()}|${firmId || ""}`;
          if (advisorCache.has(cacheKey)) {
            advisorId = advisorCache.get(cacheKey)!;
          } else {
            // Try to find existing profile
            let query = sb
              .from("profiles")
              .select("id")
              .ilike("full_name", advisorName);
            if (firmId) query = query.eq("firm_id", firmId);
            const { data: existingAdvisor } = await query.maybeSingle();

            if (existingAdvisor) {
              advisorId = existingAdvisor.id;
            } else {
              const initials = advisorName
                .split(" ")
                .map((w: string) => w[0]?.toUpperCase() || "")
                .join("")
                .slice(0, 2);
              const { data: newAdvisor } = await sb
                .from("profiles")
                .insert({
                  full_name: advisorName,
                  email: "",
                  avatar_initials: initials,
                  contact_type: "wealth_advisor",
                  firm_id: firmId,
                })
                .select("id")
                .single();
              if (newAdvisor) {
                advisorId = newAdvisor.id;
                advisorsCreated++;
              }
            }
            advisorCache.set(cacheKey, advisorId || "");
          }
        }
      }

      const { error } = await sb.from("investors").insert({
        full_name: fullName,
        investor_type: isDirect ? "direct" : "advised",
        email,
        aum,
        aum_display: aumDisplay,
        advisor_id: advisorId,
        firm_id: firmId,
        formidium_id: formidiumId || null,
        address: address || null,
        status: "Active",
      });

      if (error) {
        console.error("Insert error for", fullName, error.message);
        skipped++;
      } else {
        imported++;
      }
    }

    return new Response(
      JSON.stringify({
        total: rows.length,
        imported,
        skipped,
        firms_created: firmsCreated,
        advisors_created: advisorsCreated,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
