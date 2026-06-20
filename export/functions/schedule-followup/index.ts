// Background edge function: schedules a 48h follow-up reminder for an approved lead.
// Currently provider-agnostic — generates a placeholder calendar_event_id and stores
// follow_up_due_at on the lead. Swap the `createCalendarEvent` stub for a real
// Google/Outlook call when a provider is wired up.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Payload {
  lead_id?: string | null;
  lead_name: string;
  recipient_email?: string | null;
  draft_id?: string | null;
  signal_reason?: string | null;
}

async function createCalendarEvent(opts: {
  title: string;
  startsAt: Date;
  description: string;
  attendeeEmail?: string | null;
}): Promise<{ event_id: string; provider: string }> {
  // TODO: replace with real provider call (Google Calendar / Outlook).
  // For now we mint a deterministic placeholder so the column is populated.
  const event_id = `pending_${crypto.randomUUID()}`;
  console.log("[schedule-followup] placeholder calendar event", {
    event_id,
    title: opts.title,
    startsAt: opts.startsAt.toISOString(),
    attendee: opts.attendeeEmail,
  });
  return { event_id, provider: "placeholder" };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = (await req.json()) as Payload;
    if (!body.lead_name) {
      return new Response(JSON.stringify({ error: "lead_name required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const dueAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
    const title = `Follow-up: ${body.lead_name} - SGNL Signal`;
    const description = body.signal_reason
      ? `Triggering signal: ${body.signal_reason}`
      : "Follow-up after AI-drafted outreach approval.";

    const { event_id, provider } = await createCalendarEvent({
      title,
      startsAt: dueAt,
      description,
      attendeeEmail: body.recipient_email,
    });

    let updatedLead = false;
    if (body.lead_id) {
      const { error } = await supabase
        .from("leads")
        .update({
          calendar_event_id: event_id,
          follow_up_due_at: dueAt.toISOString(),
        })
        .eq("id", body.lead_id);
      if (error) console.error("[schedule-followup] lead update failed", error);
      else updatedLead = true;
    }

    // In-app task (shows on /tasks)
    let taskId: string | null = null;
    {
      const { data: task, error: taskErr } = await supabase
        .from("follow_up_tasks")
        .insert({
          delivery_id: crypto.randomUUID(), // synthetic — not tied to fund_update_deliveries
          trigger_type: "sgnl_followup",
          recipient_name: body.lead_name,
          recipient_email: body.recipient_email ?? "",
          note: `${title} — ${description}`,
          due_date: dueAt.toISOString().slice(0, 10),
        } as never)
        .select("id")
        .maybeSingle();
      if (taskErr) console.error("[schedule-followup] task insert failed", taskErr);
      else taskId = (task as { id: string } | null)?.id ?? null;
    }

    // Compliance log
    await supabase.from("historical_context").insert({
      entry_type: "followup_scheduled",
      source: "schedule-followup",
      subject: title,
      body: description,
      recipient_email: body.recipient_email ?? null,
      recipient_name: body.lead_name,
      metadata: {
        calendar_event_id: event_id,
        provider,
        due_at: dueAt.toISOString(),
        draft_id: body.draft_id ?? null,
        lead_id: body.lead_id ?? null,
        task_id: taskId,
      },
    } as never);

    return new Response(
      JSON.stringify({
        ok: true,
        calendar_event_id: event_id,
        provider,
        due_at: dueAt.toISOString(),
        title,
        lead_updated: updatedLead,
        task_id: taskId,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("[schedule-followup] error", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "unknown" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
