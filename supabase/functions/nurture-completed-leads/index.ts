// Mark in-sequence leads as 'nurtured' when their enrollment has completed all
// steps without a reply. Safe to run on a cron (idempotent).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  try {
    // 1. Pull all leads currently in_sequence
    const { data: leads, error: leadsErr } = await supabase
      .from("leads")
      .select("id, email, full_name, sequence_started_at")
      .eq("signal_status", "in_sequence");
    if (leadsErr) throw leadsErr;

    let nurtured = 0;
    let skipped = 0;

    for (const lead of leads || []) {
      if (!lead.email) { skipped++; continue; }

      // 2. Find the matching profile + enrollment for this lead's email
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", lead.email)
        .maybeSingle();
      if (!profile) { skipped++; continue; }

      const { data: enrollments } = await supabase
        .from("email_sequence_enrollments")
        .select("id, sequence_id, current_step")
        .eq("contact_id", profile.id);
      if (!enrollments || enrollments.length === 0) { skipped++; continue; }

      let allComplete = true;
      let anyReply = false;

      for (const enr of enrollments) {
        const { data: steps } = await supabase
          .from("email_sequence_steps")
          .select("id")
          .eq("sequence_id", enr.sequence_id);
        const totalSteps = steps?.length || 0;

        const { data: events } = await supabase
          .from("email_sequence_events")
          .select("event_type")
          .eq("enrollment_id", enr.id);
        const sentCount = (events || []).filter((e) => e.event_type === "sent").length;
        const replied = (events || []).some((e) => e.event_type === "reply");

        if (replied) { anyReply = true; break; }
        if (sentCount < totalSteps || totalSteps === 0) { allComplete = false; }
      }

      if (anyReply) { skipped++; continue; }
      if (!allComplete) { skipped++; continue; }

      const { error: updErr } = await supabase
        .from("leads")
        .update({ signal_status: "nurtured", nurtured_at: new Date().toISOString() } as any)
        .eq("id", lead.id);
      if (updErr) { skipped++; continue; }
      nurtured++;
    }

    const sweptAt = new Date().toISOString();
    await supabase
      .from("app_settings")
      .upsert({ key: "nurture_last_swept_at", value: sweptAt, updated_at: sweptAt });

    return new Response(
      JSON.stringify({ ok: true, scanned: leads?.length || 0, nurtured, skipped, swept_at: sweptAt }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
