import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface ProspectRow {
  firm_name: string;
  crd_number: string;
  decision_maker: string;
  title: string;
  email: string;
  website_source: string;
  alt_focus: string;
  aum_display?: string;
  num_clients?: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prospects, owner_id } = await req.json() as { prospects: ProspectRow[]; owner_id?: string };
    if (!prospects?.length) throw new Error("No prospects provided");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let firmsCreated = 0;
    let firmsMatched = 0;
    let contactsCreated = 0;
    let contactsSkipped = 0;

    for (const row of prospects) {
      const firmName = row.firm_name?.trim();
      const crd = row.crd_number?.trim();
      const email = row.email?.trim();
      if (!firmName || !email) continue;

      // ── Resolve firm ──
      let firmId: string | null = null;

      // 1) Match by CRD
      if (crd) {
        const { data: byCrd } = await supabase
          .from("firms")
          .select("id")
          .eq("crd", crd)
          .limit(1);
        if (byCrd?.length) firmId = byCrd[0].id;
      }

      // 2) Match by name
      if (!firmId) {
        const { data: byName } = await supabase
          .from("firms")
          .select("id")
          .ilike("name", firmName)
          .limit(1);
        if (byName?.length) {
          firmId = byName[0].id;
          // Backfill CRD if missing
          if (crd) {
            await supabase.from("firms").update({ crd }).eq("id", firmId);
          }
        }
      }

      // 3) Create new firm
      if (!firmId) {
        const { data: newFirm } = await supabase
          .from("firms")
          .insert({
            name: firmName,
            crd: crd || "",
            website: row.website_source?.trim() || null,
            status: "Prospect",
            tier: 2,
            aum_display: row.aum_display?.trim() || "",
            num_clients: row.num_clients?.trim() || "",
          })
          .select("id")
          .single();

        if (newFirm) {
          firmId = newFirm.id;
          firmsCreated++;
        }
      } else {
        firmsMatched++;
      }

      // ── Resolve contact ──
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .limit(1);

      if (existing?.length) {
        // Update firm link if missing
        await supabase
          .from("profiles")
          .update({
            firm_id: firmId,
            job_title: row.title?.trim() || null,
          })
          .eq("id", existing[0].id)
          .is("firm_id", null);
        contactsSkipped++;
      } else {
        const name = row.decision_maker?.trim() || "";
        const initials = name
          .split(" ")
          .map((w: string) => w[0])
          .join("")
          .toUpperCase()
          .substring(0, 2);

        await supabase.from("profiles").insert({
          full_name: name,
          email,
          job_title: row.title?.trim() || null,
          firm_id: firmId,
          contact_type: "prospect_advisor",
          avatar_initials: initials,
          firm_website: row.website_source?.trim() || null,
          bio: row.alt_focus?.trim() ? `Alt Focus: ${row.alt_focus.trim()}` : null,
          owner_id: owner_id || null,
        });
        contactsCreated++;
      }
    }

    console.log(`Import complete: ${firmsCreated} firms created, ${firmsMatched} matched, ${contactsCreated} contacts created, ${contactsSkipped} existing`);

    return new Response(
      JSON.stringify({
        success: true,
        firms_created: firmsCreated,
        firms_matched: firmsMatched,
        contacts_created: contactsCreated,
        contacts_existing: contactsSkipped,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("import-prospects error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
