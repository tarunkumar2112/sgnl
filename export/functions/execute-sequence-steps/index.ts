import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/**
 * Native sequence executor — processes due sequence steps via SendGrid.
 * Designed to be called via pg_cron every 5 minutes or manually.
 *
 * Logic:
 * 1. Find all active sequences
 * 2. For each, find enrollments with status='active'
 * 3. Check if current_step's delay has elapsed since enrollment or last step
 * 4. If due, send via SendGrid and advance current_step
 * 5. If all steps done, mark enrollment as 'completed'
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const SENDGRID_API_KEY = Deno.env.get("SENDGRID_API_KEY");
  if (!SENDGRID_API_KEY) {
    return jsonResponse({ error: "SENDGRID_API_KEY not configured" }, 500);
  }

  const SENDGRID_FROM_EMAIL = Deno.env.get("SENDGRID_FROM_EMAIL");
  if (!SENDGRID_FROM_EMAIL) {
    return jsonResponse({ error: "SENDGRID_FROM_EMAIL not configured" }, 500);
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    // 1. Get all active sequences with their steps
    const { data: activeSequences, error: seqErr } = await supabase
      .from("email_sequences")
      .select("id, name")
      .eq("status", "active");

    if (seqErr) throw seqErr;
    if (!activeSequences?.length) {
      return jsonResponse({ success: true, message: "No active sequences", sent: 0 });
    }

    const seqIds = activeSequences.map((s) => s.id);

    // 2. Get all steps for active sequences
    const { data: allSteps } = await supabase
      .from("email_sequence_steps")
      .select("*")
      .in("sequence_id", seqIds)
      .order("step_order");

    const stepsMap: Record<string, any[]> = {};
    for (const step of allSteps || []) {
      if (!stepsMap[step.sequence_id]) stepsMap[step.sequence_id] = [];
      stepsMap[step.sequence_id].push(step);
    }

    // 3. Get active enrollments with contact info
    const { data: enrollments } = await supabase
      .from("email_sequence_enrollments")
      .select("*, profiles:contact_id(full_name, email, firm_id, firms:firm_id(name))")
      .in("sequence_id", seqIds)
      .eq("status", "active");

    if (!enrollments?.length) {
      return jsonResponse({ success: true, message: "No active enrollments", sent: 0 });
    }

    let sent = 0;
    let skipped = 0;
    let completed = 0;
    const errors: string[] = [];

    for (const enrollment of enrollments) {
      try {
        const steps = stepsMap[enrollment.sequence_id] || [];
        if (steps.length === 0) continue;

        // current_step is 1-indexed (starts at 1 for first step, 0 means hasn't started)
        const currentStepIndex = (enrollment.current_step || 0);
        
        // If already past all steps, mark completed
        if (currentStepIndex >= steps.length) {
          await supabase
            .from("email_sequence_enrollments")
            .update({ status: "completed" } as any)
            .eq("id", enrollment.id);
          completed++;
          continue;
        }

        const nextStep = steps[currentStepIndex];
        if (!nextStep) continue;

        // Calculate when this step is due
        const baseTime = currentStepIndex === 0
          ? new Date(enrollment.enrolled_at)
          : new Date(enrollment.updated_at);
        
        const dueAt = new Date(baseTime.getTime() + nextStep.delay_days * 24 * 60 * 60 * 1000);
        const now = new Date();

        if (now < dueAt) {
          skipped++;
          continue; // Not yet due
        }

        // Get contact info
        const contact = (enrollment as any).profiles;
        if (!contact?.email) {
          skipped++;
          continue;
        }

        const firmName = (contact.firms as any)?.name || "";

        // Merge template fields
        let subject = (nextStep.subject || "")
          .replace(/\{\{name\}\}/g, contact.full_name || "")
          .replace(/\{\{company\}\}/g, firmName);
        let body = (nextStep.body_template || "")
          .replace(/\{\{name\}\}/g, contact.full_name || "")
          .replace(/\{\{company\}\}/g, firmName);

        // Convert plain text body to HTML (basic formatting)
        const htmlBody = body.split("\n\n").map((p: string) =>
          `<p style="font-family: Arial, sans-serif; font-size: 14px; color: #333; line-height: 1.6; margin: 0 0 16px 0;">${p.replace(/\n/g, "<br>")}</p>`
        ).join("");

        const seqName = activeSequences.find((s) => s.id === enrollment.sequence_id)?.name || "Sequence";

        // Send via SendGrid with unique tracking headers
        const sgMessage = {
          personalizations: [{
            to: [{ email: contact.email }],
            custom_args: {
              sequence_enrollment_id: enrollment.id,
              sequence_step_id: nextStep.id,
              source: "sequence",
            },
          }],
          from: { email: SENDGRID_FROM_EMAIL, name: "KPC Private Funds" },
          subject,
          content: [
            { type: "text/plain", value: body },
            { type: "text/html", value: htmlBody },
          ],
          tracking_settings: {
            click_tracking: { enable: true },
            open_tracking: { enable: true },
          },
          categories: ["sequence", seqName],
        };

        const sgRes = await fetch("https://api.sendgrid.com/v3/mail/send", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${SENDGRID_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(sgMessage),
        });

        if (!sgRes.ok) {
          const errText = await sgRes.text();
          errors.push(`Failed to send to ${contact.email}: ${errText}`);
          continue;
        }

        // Get the message ID from SendGrid response headers
        const sgMessageId = sgRes.headers.get("X-Message-Id") || null;
        await sgRes.text(); // consume body

        // Record delivery in fund_update_deliveries for unified tracking
        await supabase.from("fund_update_deliveries").insert({
          recipient_email: contact.email,
          recipient_name: contact.full_name,
          status: "sent",
          email_status: "sent",
          resend_message_id: sgMessageId,
          note: `Sequence: ${seqName} — Step ${currentStepIndex + 1}`,
        } as any);

        // Log sequence-specific event
        await supabase.from("email_sequence_events").insert({
          enrollment_id: enrollment.id,
          step_id: nextStep.id,
          event_type: "sent",
        } as any);

        // Log to historical_context for SEC Rule 204-2 (5-year retention)
        try {
          await supabase.from("historical_context").insert({
            profile_id: enrollment.contact_id || null,
            firm_id: contact.firm_id || null,
            entry_type: "sequence_send",
            source: "execute-sequence-steps",
            subject,
            body,
            recipient_email: contact.email,
            recipient_name: contact.full_name,
            metadata: {
              sequence_id: enrollment.sequence_id,
              sequence_name: seqName,
              step_id: nextStep.id,
              step_number: currentStepIndex + 1,
              enrollment_id: enrollment.id,
              sendgrid_message_id: sgMessageId,
            },
          } as any);
        } catch (logErr) {
          console.warn("historical_context log failed (non-blocking):", logErr);
        }

        // Advance enrollment to next step
        const nextStepNum = currentStepIndex + 1;
        const isLastStep = nextStepNum >= steps.length;
        await supabase
          .from("email_sequence_enrollments")
          .update({
            current_step: nextStepNum,
            status: isLastStep ? "completed" : "active",
          } as any)
          .eq("id", enrollment.id);

        // Auto-create prospecting deal
        try {
          await supabase.rpc("auto_create_prospecting_deal", {
            _advisor_name: contact.full_name,
            _firm_name: firmName || "Unknown Firm",
            _fund: seqName,
            _advisor_email: contact.email,
          } as any);
        } catch (e) {
          console.error("Auto-create deal failed:", e);
        }

        sent++;
        if (isLastStep) completed++;
      } catch (e) {
        errors.push(`Enrollment ${enrollment.id}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    return jsonResponse({
      success: true,
      sent,
      skipped,
      completed,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Execute sequence steps error:", msg);
    return jsonResponse({ error: msg }, 500);
  }
});
