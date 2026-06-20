import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface EmailRequest {
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  html?: string;
  text?: string;
  templateId?: string;
  dynamicTemplateData?: Record<string, unknown>;
  /** Optional SEC Rule 204-2 historical logging context */
  profileId?: string | null;
  firmId?: string | null;
  recipientName?: string | null;
}



serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const SENDGRID_API_KEY = Deno.env.get("SENDGRID_API_KEY");
  if (!SENDGRID_API_KEY) {
    return new Response(
      JSON.stringify({ success: false, error: "SENDGRID_API_KEY is not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const SENDGRID_FROM_EMAIL = Deno.env.get("SENDGRID_FROM_EMAIL");
  if (!SENDGRID_FROM_EMAIL) {
    return new Response(
      JSON.stringify({ success: false, error: "SENDGRID_FROM_EMAIL is not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const { to, cc, bcc, subject, html, text, templateId, dynamicTemplateData, profileId, firmId, recipientName } =
      (await req.json()) as EmailRequest;

    if (!to || (!subject && !templateId)) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required fields: to, subject (or templateId)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const recipients = Array.isArray(to) ? to : [to];
    const ccList = (cc ? (Array.isArray(cc) ? cc : [cc]) : []).filter(Boolean);
    const bccList = (bcc ? (Array.isArray(bcc) ? bcc : [bcc]) : []).filter(Boolean);

    const personalization: Record<string, unknown> = { to: recipients.map((email) => ({ email })) };
    if (ccList.length) personalization.cc = ccList.map((email) => ({ email }));
    if (bccList.length) personalization.bcc = bccList.map((email) => ({ email }));

    const message: Record<string, unknown> = {
      personalizations: [personalization],
      from: { email: SENDGRID_FROM_EMAIL, name: "KPC Private Funds" },
    };



    if (templateId) {
      message.template_id = templateId;
      if (dynamicTemplateData) {
        (message.personalizations as Record<string, unknown>[])[0].dynamic_template_data =
          dynamicTemplateData;
      }
    } else {
      message.subject = subject;
      message.content = [];
      if (text) (message.content as unknown[]).push({ type: "text/plain", value: text });
      if (html) (message.content as unknown[]).push({ type: "text/html", value: html });
      if (!(message.content as unknown[]).length) {
        (message.content as unknown[]).push({ type: "text/plain", value: "" });
      }
    }

    const sgResponse = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SENDGRID_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    });

    if (!sgResponse.ok) {
      const errorBody = await sgResponse.text();
      throw new Error(`SendGrid API error [${sgResponse.status}]: ${errorBody}`);
    }

    // Consume response body
    await sgResponse.text();

    // Log to historical_context for SEC Rule 204-2 (5-year retention)
    if (profileId || firmId) {
      try {
        const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
        const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
          const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
          const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
          await sb.from("historical_context").insert({
            profile_id: profileId || null,
            firm_id: firmId || null,
            entry_type: "manual_email",
            source: "send-email",
            subject: subject || null,
            body: text || html || null,
            recipient_email: recipients[0] || null,
            recipient_name: recipientName || null,
            metadata: { recipients, templateId: templateId || null },
          });
        }
      } catch (logErr) {
        console.warn("historical_context log failed (non-blocking):", logErr);
      }
    }

    return new Response(
      JSON.stringify({ success: true, message: `Email sent to ${recipients.join(", ")}` }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("SendGrid email error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
