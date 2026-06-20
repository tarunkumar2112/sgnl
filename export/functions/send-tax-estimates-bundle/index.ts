import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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
    const { investor_ids, tax_year, advisor_email, advisor_name } = await req.json();

    if (!investor_ids || !Array.isArray(investor_ids) || investor_ids.length === 0 || !tax_year || !advisor_email) {
      return new Response(
        JSON.stringify({ success: false, error: "investor_ids (array), tax_year, and advisor_email are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Fetch all investors
    const { data: investors, error: invErr } = await supabase
      .from("investors")
      .select("id, full_name, formidium_id")
      .in("id", investor_ids);

    if (invErr || !investors || investors.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: "No investors found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Fetch tax documents for all investors
    const { data: taxDocs, error: taxErr } = await supabase
      .from("client_tax_documents")
      .select("id, file_path, investor_id, tax_year")
      .in("investor_id", investor_ids)
      .eq("tax_year", tax_year);

    if (taxErr || !taxDocs || taxDocs.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: `No tax estimates found for tax year ${tax_year}` }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Build investor lookup
    const investorMap: Record<string, { full_name: string; formidium_id: string | null }> = {};
    for (const inv of investors) {
      investorMap[inv.id] = { full_name: inv.full_name, formidium_id: inv.formidium_id };
    }

    // Download all PDFs and build attachments
    const attachments: { content: string; filename: string; type: string; disposition: string }[] = [];
    const attachedNames: string[] = [];

    for (const doc of taxDocs) {
      const inv = investorMap[doc.investor_id];
      if (!inv) continue;

      const { data: fileData, error: dlErr } = await supabase.storage
        .from("client-statements")
        .download(doc.file_path);

      if (dlErr || !fileData) {
        console.error(`Failed to download ${doc.file_path}:`, dlErr);
        continue;
      }

      const arrayBuffer = await fileData.arrayBuffer();
      const uint8 = new Uint8Array(arrayBuffer);
      let binary = "";
      for (let i = 0; i < uint8.length; i++) {
        binary += String.fromCharCode(uint8[i]);
      }
      const base64Content = btoa(binary);

      const safeName = inv.full_name.replace(/[^a-zA-Z0-9 ]/g, "").replace(/\s+/g, "_");
      const fileName = `KPC_Tax_Estimate_${safeName}_${tax_year}.pdf`;

      attachments.push({
        content: base64Content,
        filename: fileName,
        type: "application/pdf",
        disposition: "attachment",
      });
      attachedNames.push(inv.full_name);
    }

    if (attachments.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: "No PDFs could be downloaded" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Build email
    const recipientFirst = (advisor_name || "").split(" ")[0] || "Team";
    const investorList = attachedNames.map((n) => `<li>${n}</li>`).join("");

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0a1628; padding: 24px 32px;">
          <h1 style="color: #b28e3f; margin: 0; font-size: 20px;">KPC INVESTMENT FUNDS</h1>
          <p style="color: #8899aa; margin: 4px 0 0; font-size: 12px;">Kelly Park Capital</p>
        </div>
        <div style="padding: 32px;">
          <p style="color: #333; font-size: 15px;">Dear ${recipientFirst},</p>
          <p style="color: #555; font-size: 14px; line-height: 1.6;">
            Please find attached the tax estimates for tax year <strong>${tax_year}</strong> for the following investors:
          </p>
          <ul style="color: #555; font-size: 14px; line-height: 1.8; margin: 16px 0;">
            ${investorList}
          </ul>
          <p style="color: #555; font-size: 14px; line-height: 1.6;">
            Please share these documents with the appropriate tax advisors for planning purposes. If you have any questions, please don't hesitate to reach out to our investor relations team.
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

    const sgPayload = {
      personalizations: [{ to: [{ email: advisor_email }] }],
      from: { email: SENDGRID_FROM_EMAIL, name: "KPC Private Funds" },
      subject: `Tax Estimates – ${tax_year} (${attachments.length} investor${attachments.length !== 1 ? "s" : ""})`,
      content: [{ type: "text/html", value: html }],
      attachments,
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
        message: `${attachments.length} tax estimate${attachments.length !== 1 ? "s" : ""} sent to ${advisor_email}`,
        count: attachments.length,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    console.error("send-tax-estimates-bundle error:", error);
    const msg = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
