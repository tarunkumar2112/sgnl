import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const MONTHS = [
  "", "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function periodLabel(p: string): string {
  if (p && p.includes("-")) {
    const [y, m] = p.split("-");
    const mi = parseInt(m);
    return `${MONTHS[mi] || m} ${y}`;
  }
  return p;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const SENDGRID_API_KEY = Deno.env.get("SENDGRID_API_KEY");
  const SENDGRID_FROM_EMAIL = Deno.env.get("SENDGRID_FROM_EMAIL");
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  if (!SENDGRID_API_KEY || !SENDGRID_FROM_EMAIL) {
    return new Response(
      JSON.stringify({ success: false, error: "Email config missing" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const { investor_id, period, cc, override_to } = await req.json();

    if (!investor_id || !period) {
      return new Response(
        JSON.stringify({ success: false, error: "investor_id and period are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Fetch investor
    const { data: investor, error: invErr } = await supabase
      .from("investors")
      .select("id, full_name, email, advisor_id, firm_id")
      .eq("id", investor_id)
      .single();

    if (invErr || !investor) {
      return new Response(
        JSON.stringify({ success: false, error: "Investor not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // If override_to is set, skip the investor email check
    if (!override_to && !investor.email) {
      return new Response(
        JSON.stringify({ success: false, error: `No email on file for ${investor.full_name}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Fetch statement to get file_path
    const { data: stmt, error: stmtErr } = await supabase
      .from("client_statements")
      .select("id, file_path, period, ending_nav, net_return")
      .eq("investor_id", investor_id)
      .eq("period", period)
      .limit(1)
      .single();

    if (stmtErr || !stmt) {
      return new Response(
        JSON.stringify({ success: false, error: `No statement found for ${investor.full_name} / ${period}` }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Download PDF from storage
    const { data: fileData, error: dlErr } = await supabase.storage
      .from("client-statements")
      .download(stmt.file_path);

    if (dlErr || !fileData) {
      return new Response(
        JSON.stringify({ success: false, error: `PDF not found at ${stmt.file_path}` }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Convert to base64 for SendGrid attachment
    const arrayBuffer = await fileData.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);
    let binary = "";
    for (let i = 0; i < uint8.length; i++) {
      binary += String.fromCharCode(uint8[i]);
    }
    const base64Content = btoa(binary);

    const safeName = investor.full_name.replace(/[^a-zA-Z0-9 ]/g, "").replace(/\s+/g, "_");
    const fileName = `KPC_Statement_${safeName}_${period}.pdf`;
    const pLabel = periodLabel(period);

    // Build email HTML
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0a1628; padding: 24px 32px;">
          <h1 style="color: #b28e3f; margin: 0; font-size: 20px;">KPC INVESTMENT FUNDS</h1>
          <p style="color: #8899aa; margin: 4px 0 0; font-size: 12px;">Kelly Park Capital</p>
        </div>
        <div style="padding: 32px;">
          <p style="color: #333; font-size: 15px;">Dear ${investor.full_name.split(" ")[0]},</p>
          <p style="color: #555; font-size: 14px; line-height: 1.6;">
            Please find attached your account statement for <strong>${pLabel}</strong>.
          </p>
          <p style="color: #555; font-size: 14px; line-height: 1.6;">
            If you have any questions regarding your statement, please don't hesitate to reach out to our investor relations team.
          </p>
          <p style="color: #555; font-size: 14px; margin-top: 28px;">
            Warm regards,<br/>
            <strong style="color: #333;">KPC Private Funds</strong><br/>
            <span style="color: #888; font-size: 12px;">Investor Relations</span>
          </p>
        </div>
        <div style="background: #f5f5f3; padding: 16px 32px; border-top: 1px solid #e0e0dc;">
          <p style="color: #999; font-size: 11px; margin: 0;">
            This communication is confidential and intended solely for the addressee.
          </p>
        </div>
      </div>
    `;

    // Build recipients
    const recipientEmail = override_to || investor.email;
    const toList = [{ email: recipientEmail }];
    const personalizations: Record<string, unknown> = { to: toList };
    if (cc && Array.isArray(cc) && cc.length > 0) {
      // Don't CC the same address we're sending to
      const filteredCc = cc.filter((e: string) => e !== recipientEmail);
      if (filteredCc.length > 0) {
        personalizations.cc = filteredCc.map((e: string) => ({ email: e }));
      }
    }

    const sgPayload = {
      personalizations: [personalizations],
      from: { email: SENDGRID_FROM_EMAIL, name: "KPC Private Funds" },
      subject: `Your Account Statement – ${pLabel}`,
      content: [{ type: "text/html", value: html }],
      attachments: [
        {
          content: base64Content,
          filename: fileName,
          type: "application/pdf",
          disposition: "attachment",
        },
      ],
    };

    const sgRes = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SENDGRID_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(sgPayload),
    });

    if (!sgRes.ok) {
      const errBody = await sgRes.text();
      throw new Error(`SendGrid error [${sgRes.status}]: ${errBody}`);
    }
    await sgRes.text();

    return new Response(
      JSON.stringify({
        success: true,
        message: `Statement sent to ${recipientEmail}`,
        investor_name: investor.full_name,
        period,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    console.error("send-statement error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
