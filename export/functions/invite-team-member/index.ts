import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const SENDGRID_API_KEY = Deno.env.get("SENDGRID_API_KEY");
  const SENDGRID_FROM_EMAIL = Deno.env.get("SENDGRID_FROM_EMAIL");

  if (!SENDGRID_API_KEY || !SENDGRID_FROM_EMAIL) {
    return new Response(
      JSON.stringify({ success: false, error: "Email configuration missing" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const body = await req.json();
    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const { role, personalMessage, senderName, appUrl } = body;

    if (!name || !email) {
      return new Response(
        JSON.stringify({ success: false, error: "Name and email are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // Generate a temporary password
    const tempPassword = `KPC-${name.split(" ")[0]}-${Date.now().toString(36).slice(-4)}!`;

    // Create the auth user
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name: name },
    });

    if (authError) {
      // If user already exists, that's ok — just send the welcome email
      if (!authError.message.includes("already been registered")) {
        throw new Error(`Failed to create account: ${authError.message}`);
      }
    }

    // If new user was created, link profile
    if (authUser?.user) {
      // Check if there's an existing profile by email (pre-created contact)
      const { data: existingProfile } = await supabaseAdmin
        .from("profiles")
        .select("id")
        .eq("email", email)
        .is("user_id", null)
        .maybeSingle();

      if (existingProfile) {
        // Link existing profile to the new auth user
        await supabaseAdmin
          .from("profiles")
          .update({ user_id: authUser.user.id, role: role || "junior_sales" })
          .eq("id", existingProfile.id);
      }
      // If no existing profile, the handle_new_user trigger will create one
    }

    // Build the welcome email HTML
    const firstName = name.split(" ")[0];
    const loginUrl = appUrl || "https://crmkpcprivatefunds.lovable.app";

    const personalSection = personalMessage
      ? `<div style="background:#f0f4ff;border-left:3px solid #1e3a5f;padding:16px 20px;margin:24px 0;border-radius:0 8px 8px 0;">
           <p style="margin:0;color:#1e3a5f;font-size:14px;line-height:1.6;font-style:italic;">"${personalMessage}"</p>
           <p style="margin:8px 0 0;color:#64748b;font-size:13px;">— ${senderName || "The Team"}</p>
         </div>`
      : "";

    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f0;font-family:Georgia,'Times New Roman',serif;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    
    <!-- Header -->
    <div style="text-align:center;padding:32px 0;border-bottom:2px solid #1e3a5f;">
      <h1 style="margin:0;color:#1e3a5f;font-size:24px;font-weight:normal;letter-spacing:0.5px;">KPC Private Funds</h1>
      <p style="margin:8px 0 0;color:#64748b;font-size:13px;letter-spacing:1px;text-transform:uppercase;">Welcome to WesNet CRM</p>
    </div>

    <!-- Body -->
    <div style="padding:32px 0;">
      <p style="color:#1e3a5f;font-size:16px;line-height:1.6;margin:0 0 16px;">Dear ${firstName},</p>
      
      <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px;">
        You've been invited to join the KPC Private Funds team on our WesNet CRM platform. 
        This is your central hub for managing advisor relationships, tracking pipeline activity, 
        and accessing fund marketing collateral.
      </p>

      ${personalSection}

      <!-- Credentials Card -->
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin:24px 0;">
        <h3 style="margin:0 0 16px;color:#1e3a5f;font-size:14px;text-transform:uppercase;letter-spacing:1px;">Your Login Credentials</h3>
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:8px 0;color:#64748b;font-size:13px;width:100px;">Email:</td>
            <td style="padding:8px 0;color:#1e3a5f;font-size:14px;font-weight:bold;">${email}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#64748b;font-size:13px;">Password:</td>
            <td style="padding:8px 0;color:#1e3a5f;font-size:14px;font-weight:bold;font-family:monospace;">${tempPassword}</td>
          </tr>
        </table>
        <p style="margin:12px 0 0;color:#ef4444;font-size:12px;">⚠️ Please change your password after your first login.</p>
      </div>

      <!-- CTA Button -->
      <div style="text-align:center;margin:32px 0;">
        <a href="${loginUrl}" style="display:inline-block;background:#1e3a5f;color:#ffffff;text-decoration:none;padding:14px 40px;border-radius:8px;font-size:15px;letter-spacing:0.5px;">
          Sign In to WesNet CRM
        </a>
      </div>

      <!-- Quick Overview -->
      <div style="border-top:1px solid #e2e8f0;padding-top:24px;margin-top:24px;">
        <h3 style="margin:0 0 12px;color:#1e3a5f;font-size:14px;">What You Can Do</h3>
        <ul style="margin:0;padding:0 0 0 20px;color:#374151;font-size:14px;line-height:2;">
          <li>View and manage your assigned advisor contacts</li>
          <li>Track pipeline deals and meeting activity</li>
          <li>Send fund updates and marketing collateral</li>
          <li>Search RIA firms with deep enrichment data</li>
          <li>Access compliance documents and fund reports</li>
        </ul>
      </div>

      <!-- Sign off -->
      <p style="color:#374151;font-size:15px;line-height:1.7;margin:32px 0 0;">
        We appreciate your consideration and welcome the opportunity to discuss further at your convenience.
      </p>
      <p style="color:#1e3a5f;font-size:15px;margin:16px 0 0;">
        ${senderName || "The KPC Team"}<br/>
        <span style="color:#64748b;font-size:13px;">KPC Private Funds</span>
      </p>
    </div>

    <!-- Footer -->
    <div style="border-top:1px solid #e2e8f0;padding:20px 0;text-align:center;">
      <p style="margin:0;color:#94a3b8;font-size:11px;">
        This is a confidential invitation. Please do not forward this email.<br/>
        © ${new Date().getFullYear()} KPC Private Funds. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>`;

    // Send the welcome email via SendGrid
    const sgResponse = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SENDGRID_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email, name }] }],
        from: { email: SENDGRID_FROM_EMAIL, name: "KPC Private Funds" },
        subject: `Welcome to KPC Private Funds — Your WesNet CRM Access`,
        content: [{ type: "text/html", value: html }],
      }),
    });

    if (!sgResponse.ok) {
      const errorBody = await sgResponse.text();
      throw new Error(`SendGrid error [${sgResponse.status}]: ${errorBody}`);
    }
    await sgResponse.text();

    return new Response(
      JSON.stringify({
        success: true,
        message: `Welcome email sent to ${email}`,
        tempPassword,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Invite error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
