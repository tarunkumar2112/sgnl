import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

/**
 * SendGrid Event Webhook handler.
 * Receives batched events (open, click, bounce, etc.) and updates
 * the fund_update_deliveries table accordingly.
 * Also auto-creates follow-up tasks on open/click events.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const events = await req.json();

    if (!Array.isArray(events)) {
      return new Response(JSON.stringify({ error: "Expected array of events" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let processed = 0;

    for (const event of events) {
      const { email, event: eventType, timestamp, sg_message_id, sequence_enrollment_id, sequence_step_id, source } = event;

      if (!email || !eventType) continue;

      const messageId = sg_message_id?.split(".")[0] || null;

      // Track sequence-specific events
      if (source === "sequence" && sequence_enrollment_id && sequence_step_id) {
        try {
          if (eventType === "open" || eventType === "click") {
            await supabase.from("email_sequence_events").insert({
              enrollment_id: sequence_enrollment_id,
              step_id: sequence_step_id,
              event_type: eventType,
            });
          }
        } catch (e) {
          console.error("Failed to log sequence event:", e);
        }
      }

      let query = supabase.from("fund_update_deliveries").select("id, recipient_name, recipient_email, created_by");
      if (messageId) {
        query = query.eq("resend_message_id", messageId);
      } else {
        query = query.eq("recipient_email", email);
      }
      const { data: deliveries } = await query.order("created_at", { ascending: false }).limit(1);

      if (!deliveries?.length) continue;

      const delivery = deliveries[0];
      const deliveryId = delivery.id;
      const now = new Date(timestamp ? timestamp * 1000 : Date.now()).toISOString();

      switch (eventType) {
        case "delivered":
          await supabase
            .from("fund_update_deliveries")
            .update({ email_status: "delivered" })
            .eq("id", deliveryId);
          break;

        case "open":
          await supabase.rpc("increment_open_count", { delivery_id: deliveryId, opened_timestamp: now });
          // Auto-advance Prospecting → Engaged
          await supabase.rpc("auto_advance_deal_on_engagement", {
            _recipient_email: email,
            _event_type: "open",
          }).catch((e: unknown) => console.error("Auto-advance on open failed:", e));
          // Auto-create follow-up task (due in 1 day) — only on first open
          await createFollowUpTask(supabase, {
            deliveryId,
            triggerType: "open",
            recipientName: delivery.recipient_name,
            recipientEmail: delivery.recipient_email,
            senderProfileId: delivery.created_by,
            note: `${delivery.recipient_name} opened your email — follow up to gauge interest`,
            dueDays: 1,
          });
          break;

        case "click":
          await supabase.rpc("increment_click_count", { delivery_id: deliveryId, clicked_timestamp: now });
          // Auto-advance Prospecting → Engaged
          await supabase.rpc("auto_advance_deal_on_engagement", {
            _recipient_email: email,
            _event_type: "click",
          }).catch((e: unknown) => console.error("Auto-advance on click failed:", e));
          // Auto-create follow-up task (due in 2 days) — stronger signal
          await createFollowUpTask(supabase, {
            deliveryId,
            triggerType: "click",
            recipientName: delivery.recipient_name,
            recipientEmail: delivery.recipient_email,
            senderProfileId: delivery.created_by,
            note: `${delivery.recipient_name} clicked a link in your email — schedule a call`,
            dueDays: 2,
          });
          break;

        case "bounce":
        case "dropped":
          await supabase
            .from("fund_update_deliveries")
            .update({
              email_status: eventType === "bounce" ? "bounced" : "dropped",
              bounced_at: now,
            })
            .eq("id", deliveryId);
          break;

        case "spamreport":
          await supabase
            .from("fund_update_deliveries")
            .update({ email_status: "spam" })
            .eq("id", deliveryId);
          break;
      }

      processed++;
    }

    return new Response(
      JSON.stringify({ success: true, processed }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("SendGrid webhook error:", error);
    const msg = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

/**
 * Creates a follow-up task if one doesn't already exist for this delivery + trigger type.
 */
async function createFollowUpTask(
  supabase: ReturnType<typeof createClient>,
  opts: {
    deliveryId: string;
    triggerType: "open" | "click";
    recipientName: string;
    recipientEmail: string;
    senderProfileId: string | null;
    note: string;
    dueDays: number;
  }
) {
  try {
    // Check if a task already exists for this delivery + trigger type
    const { data: existing } = await supabase
      .from("follow_up_tasks")
      .select("id")
      .eq("delivery_id", opts.deliveryId)
      .eq("trigger_type", opts.triggerType)
      .limit(1);

    if (existing && existing.length > 0) return; // Already created

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + opts.dueDays);

    await supabase.from("follow_up_tasks").insert({
      delivery_id: opts.deliveryId,
      trigger_type: opts.triggerType,
      recipient_name: opts.recipientName,
      recipient_email: opts.recipientEmail,
      sender_profile_id: opts.senderProfileId,
      note: opts.note,
      due_date: dueDate.toISOString().split("T")[0],
    });
  } catch (err) {
    console.error("Failed to create follow-up task:", err);
    // Don't throw — we don't want task creation failure to break webhook processing
  }
}
