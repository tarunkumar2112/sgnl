import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function getBaseUrl(req: Request): string {
  return "https://crmkpcprivatefunds.lovable.app";
}

function generateAiIntroFromOverrides(strategyDesc: string, highlights: string[]): string {
  const bulletsText = highlights.map((b: string) => `• ${b}`).join("\n");
  return `STRATEGY_DESCRIPTION:\n${strategyDesc}\n\nFUND_HIGHLIGHTS:\n${bulletsText}`;
}

async function fetchCollateralTeaser(documentName: string, recipientFirm?: string): Promise<string> {
  const isOverview = documentName.toLowerCase().includes("overview") || documentName.toLowerCase().includes("kpc");

  const firmContext = recipientFirm
    ? ` The recipient works at ${recipientFirm}. Naturally reference their firm once in the opening sentence (e.g., "As you and the team at ${recipientFirm} evaluate..." or "For advisors at ${recipientFirm}..."). Do NOT force it — weave it in smoothly.`
    : "";

  const toneGuidance = isOverview
    ? `You're writing a warm, grateful intro from one financial professional to another. The tone is appreciative — thank them for their time and invite them to explore what KPC offers. Do NOT lecture advisors about their job or imply they struggle with sourcing. Instead, express gratitude and frame this as a simple introduction to how KPC helps. Use "you" and "your" freely. Be collegial, humble, and genuinely inviting. No stiff corporate language.${firmContext}`
    : `You're writing a professional but approachable intro for a specific document being shared with a wealth advisor. Be direct and helpful — explain what they'll find inside and why it matters for their practice. Keep it warm but substantive.${firmContext}`;

  const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
    },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages: [
        {
          role: "system",
          content: `You are writing email copy for KPC Private Funds, an SEC-registered investment adviser that helps independent RIAs access alternative investments for their clients.

KPC STRATEGY GUARDRAILS — follow these strictly:
- KPC offers EVERGREEN private fund strategies (private credit, real estate, income). NEVER mention venture capital, growth equity, or startup investing — KPC does not offer these.
- Emphasize transparent terms and built-in liquidity (quarterly or periodic redemption windows).
- Highlight operational ease for advisors: single K-1 tax reporting, seamless custodian reporting (Schwab, Fidelity, Pershing), and simplified back-office integration.
- Frame KPC as making alternatives accessible and manageable — not complex or opaque.

${toneGuidance}

COMPLIANCE: Never guarantee returns. Use qualifiers like "seeks to", "designed to", "may". No superlatives. No exclamation marks.`,
        },
        {
          role: "user",
          content: `Write a brief email teaser for a document titled "${documentName}" being shared with an independent wealth advisor${recipientFirm ? ` at ${recipientFirm}` : ""}.

Format:
STRATEGY_DESCRIPTION:
(Exactly 2 sentences. ${isOverview ? "Warm, collegial tone — like a trusted colleague reaching out. Focus on how this can help their practice and their clients." : "Professional but approachable. Explain what the document covers and why it's useful."})

FUND_HIGHLIGHTS:
• (key takeaway 1)
• (key takeaway 2)
• (key takeaway 3)`,
        },
      ],
    }),
  });

  if (aiResponse.ok) {
    const aiData = await aiResponse.json();
    return aiData.choices?.[0]?.message?.content || "";
  }
  console.error("Collateral AI teaser failed:", aiResponse.status, await aiResponse.text());
  return "";
}

async function fetchAiIntro(fund: any): Promise<string> {
  const fundContext = [
    `Fund: ${fund.display_name}`,
    fund.subtitle ? `Subtitle: ${fund.subtitle}` : null,
    fund.strategy_aum ? `Strategy AUM: ${fund.strategy_aum}` : null,
    fund.inception ? `Inception: ${fund.inception}` : null,
    fund.annualized_itd ? `Annualized ITD (net, as of year-end 2025): +${Number(fund.annualized_itd).toFixed(1)}%` : null,
  ].filter(Boolean).join("\n");

  const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
    },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages: [
        {
          role: "system",
          content: `You are a compliance-aware investment communications writer for KPC Private Funds, an SEC-registered investment adviser (RIA). Write in a confident, institutional tone — think Goldman Sachs or Blackstone. Be concise, factual, and compelling. No hype, no exclamation marks. Use data where available.

KPC STRATEGY GUARDRAILS — follow these strictly:
- KPC offers EVERGREEN private fund strategies (private credit, real estate, income). NEVER mention venture capital, growth equity, or startup investing — KPC does not offer these.
- Emphasize transparent terms and built-in liquidity (quarterly or periodic redemption windows).
- Highlight operational ease for advisors: single K-1 tax reporting, seamless custodian reporting (Schwab, Fidelity, Pershing), and simplified back-office integration.
- Frame KPC as making alternatives accessible and manageable — not complex or opaque.

CRITICAL COMPLIANCE RULES:
- Never guarantee or promise future returns or performance.
- All performance references must be clearly identified as past/historical.
- Always use qualifiers: "seeks to", "targets", "is designed to", "may", "potentially".
- Never use superlatives like "best", "guaranteed", "risk-free", "safe".
- Do not characterize risk as low or minimal.
- When referencing returns, specify they are net or gross if known.`,
        },
        {
          role: "user",
          content: `Write a brief fund update intro for an email. Include:
1. Exactly 2 sentences for the strategy description.
2. Exactly 3 bullet points titled "Fund Highlights".

Format:
STRATEGY_DESCRIPTION:
(2 sentences)

FUND_HIGHLIGHTS:
• bullet 1
• bullet 2
• bullet 3

Fund data:
${fundContext}`,
        },
      ],
    }),
  });

  if (aiResponse.ok) {
    const aiData = await aiResponse.json();
    return aiData.choices?.[0]?.message?.content || "";
  }
  console.error("AI generation failed:", aiResponse.status, await aiResponse.text());
  return "";
}

function parseIntro(generatedIntro: string) {
  let strategyHtml = "";
  let bulletsHtml = "";
  let strategyDescription = "";
  let fundHighlights: string[] = [];

  if (generatedIntro) {
    const parts = generatedIntro.split("FUND_HIGHLIGHTS:");
    const descPart = (parts[0] || "").replace("STRATEGY_DESCRIPTION:", "").trim();
    const bulletsPart = (parts[1] || "").trim();

    strategyDescription = descPart;
    if (descPart) {
      strategyHtml = `<p style="color: #333; line-height: 1.6; margin-bottom: 20px;">${descPart}</p>`;
    }
    if (bulletsPart) {
      const bullets = bulletsPart.split("\n").map((b: string) => b.replace(/^[•\-\*]\s*/, "").trim()).filter((b: string) => b.length > 0);
      fundHighlights = bullets;
      if (bullets.length > 0) {
        bulletsHtml = `
          <div style="background: #f8f9fa; border-left: 3px solid #1E3A5F; padding: 16px 20px; margin-bottom: 24px; border-radius: 0 4px 4px 0;">
            <p style="color: #1E3A5F; font-weight: 600; margin: 0 0 8px 0; font-size: 14px;">Fund Highlights</p>
            <ul style="margin: 0; padding-left: 16px; color: #333; font-size: 14px; line-height: 1.8;">
              ${bullets.map((b: string) => `<li>${b}</li>`).join("")}
            </ul>
          </div>`;
      }
    }
  }

  return { strategyHtml, bulletsHtml, strategyDescription, fundHighlights };
}

function buildClassicEmailHtml(fund: any, note: string | null, strategyHtml: string, bulletsHtml: string, ctaUrl: string | null, ctaPlaceholder: boolean, recipientFirstName?: string, senderName?: string) {
  const sansFont = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  const serifFont = "Georgia,'Times New Roman',serif";
  const navy = "#1B2C50";
  const darkText = "#1a1a1a";
  const bodyText = "#3a3a3a";
  const mutedText = "#7a7a7a";
  const ruleColor = "#c8c8c8";
  const sentDate = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  // Clean strategy text for institutional tone
  const cleanStrategyHtml = strategyHtml
    ? strategyHtml.replace(/<p[^>]*>/g, `<p style="font-family:${serifFont};color:${bodyText};font-size:15px;line-height:1.75;margin:0 0 16px;">`).trim()
    : "";

  // Re-parse bullets into refined list
  let refinedBulletsHtml = "";
  if (bulletsHtml) {
    const liMatches = bulletsHtml.match(/<li>([^<]+)<\/li>/g);
    if (liMatches && liMatches.length > 0) {
      const items = liMatches.map(li => li.replace(/<\/?li>/g, "").trim());
      refinedBulletsHtml = `
        <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
          ${items.map(b => `
            <tr>
              <td width="16" valign="top" style="font-family:${sansFont};color:${navy};font-size:14px;padding:5px 12px 5px 0;">&#8226;</td>
              <td style="font-family:${sansFont};color:${bodyText};font-size:14px;line-height:1.6;padding:4px 0;">${b}</td>
            </tr>`).join("")}
        </table>`;
    }
  }

  let ctaHtml = "";
  if (ctaPlaceholder) {
    ctaHtml = `<p style="font-family:${sansFont};color:${mutedText};font-size:13px;margin:24px 0 0;letter-spacing:0.3px;">[Link will be included on send]</p>`;
  } else if (ctaUrl) {
    ctaHtml = `<p style="font-family:${sansFont};font-size:13px;margin:24px 0 0;"><a href="${ctaUrl}" target="_blank" style="color:${navy};text-decoration:none;border-bottom:1px solid ${navy};padding-bottom:1px;letter-spacing:0.3px;">View Document ›</a></p>`;
  }

  const hasMetrics = fund.strategy_aum || fund.inception || fund.minimum || fund.annualized_itd;
  const metricsItems = hasMetrics ? [
    fund.strategy_aum ? { label: "Strategy AUM", value: fund.strategy_aum } : null,
    fund.inception ? { label: "Inception", value: fund.inception } : null,
    fund.minimum ? { label: "Minimum", value: fund.minimum } : null,
    fund.annualized_itd ? { label: "Ann. ITD (Net)", value: "+" + Number(fund.annualized_itd).toFixed(1) + "%" } : null,
  ].filter(Boolean) : [];

  const metricsHtml = metricsItems.length > 0
    ? `<table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;border-top:1px solid ${ruleColor};border-bottom:1px solid ${ruleColor};"><tr>` +
      metricsItems.map((m: any, i: number) =>
        `<td style="padding:14px 0;${i > 0 ? `border-left:1px solid ${ruleColor};padding-left:20px;` : ''}font-family:${sansFont};">` +
          `<div style="font-size:9px;color:${mutedText};text-transform:uppercase;letter-spacing:1.5px;font-weight:500;margin-bottom:4px;">${m.label}</div>` +
          `<div style="font-size:16px;font-weight:600;color:${navy};letter-spacing:-0.2px;">${m.value}</div>` +
        `</td>`
      ).join("") + '</tr></table>'
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><title>${fund.display_name}</title></head>
<body style="margin:0;padding:0;font-family:${sansFont};background:#f5f5f0;color:${darkText};-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f0;">
    <tr><td align="center" style="padding:48px 20px;">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;">

        <!-- Thin navy rule -->
        <tr><td style="height:3px;background:${navy};"></td></tr>

        <!-- Header -->
        <tr><td style="padding:28px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0"><tr>
            <td style="font-family:${sansFont};font-size:10px;color:${mutedText};text-transform:uppercase;letter-spacing:2px;font-weight:500;">KPC Private Funds</td>
            <td align="right" style="font-family:${sansFont};font-size:10px;color:${mutedText};letter-spacing:0.5px;">${sentDate}</td>
          </tr></table>
        </td></tr>

        <!-- Divider -->
        <tr><td style="padding:16px 40px 0;"><div style="border-top:1px solid ${ruleColor};"></div></td></tr>

        <!-- Body -->
        <tr><td style="padding:28px 40px 36px;">
          <h1 style="font-family:${serifFont};color:${navy};font-size:22px;font-weight:400;margin:0 0 4px;letter-spacing:-0.3px;line-height:1.3;">${fund.display_name}</h1>
          ${fund.subtitle ? `<p style="font-family:${sansFont};color:${mutedText};font-size:12px;font-weight:400;margin:0 0 20px;letter-spacing:0.3px;">${fund.subtitle}</p>` : '<div style="margin-bottom:20px;"></div>'}
          ${recipientFirstName ? `<p style="font-family:${sansFont};color:${darkText};font-size:14px;margin:0 0 24px;font-weight:400;">Dear ${recipientFirstName},</p>` : ""}

          ${metricsHtml}

          ${note ? `<div style="border-left:2px solid ${navy};padding:10px 20px;margin-bottom:24px;"><p style="font-family:${serifFont};color:${bodyText};font-size:14px;font-style:italic;line-height:1.7;margin:0;">"${note}"</p></div>` : ""}

          ${cleanStrategyHtml}
          ${refinedBulletsHtml}
          ${ctaHtml}

          <!-- Sign-off -->
          <div style="margin-top:32px;">
            <p style="font-family:${serifFont};color:${bodyText};font-size:14px;line-height:1.7;margin:0 0 20px;">We appreciate your consideration and welcome the opportunity to discuss further at your convenience.</p>
            <p style="font-family:${sansFont};color:${darkText};font-size:14px;font-weight:600;margin:0;line-height:1.4;">${senderName || "The Team"}</p>
            <p style="font-family:${sansFont};color:${mutedText};font-size:12px;margin:2px 0 0;letter-spacing:0.3px;">KPC Private Funds</p>
          </div>
        </td></tr>

        <!-- Footer divider -->
        <tr><td style="padding:0 40px;"><div style="border-top:1px solid ${ruleColor};"></div></td></tr>

        <!-- Disclosures -->
        <tr><td style="padding:20px 40px 28px;">
          <p style="font-family:${sansFont};color:#a0a0a0;font-size:8.5px;line-height:1.7;margin:0;">
            This communication is provided for informational purposes only and does not constitute investment advice or a recommendation to buy or sell any security. Past performance is not indicative of future results. Investments in private funds are speculative, illiquid, and involve a high degree of risk, including the potential loss of all invested capital. KPC Private Funds is an SEC-registered investment adviser. Registration does not imply any level of skill or training. &copy; ${new Date().getFullYear()} KPC Private Funds. All rights reserved.
          </p>
        </td></tr>

        <!-- Bottom rule -->
        <tr><td style="height:2px;background:${navy};"></td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function buildEmailHtml(fund: any, note: string | null, strategyHtml: string, bulletsHtml: string, ctaUrl: string | null, ctaPlaceholder: boolean, recipientFirstName?: string, senderName?: string) {
  const hasMetrics = fund.strategy_aum || fund.inception || fund.minimum || fund.annualized_itd;
  const sansFont = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif";
  const navy = "#1B2C50";
  const accent = "#3378BD";
  const lightBg = "#f0f4f8";

  const metricsItems = hasMetrics ? [
    { label: "Strategy AUM", value: fund.strategy_aum || "—" },
    { label: "Inception", value: fund.inception || "—" },
    { label: "Minimum", value: fund.minimum || "—" },
    { label: "Annualized ITD", value: fund.annualized_itd ? "+" + Number(fund.annualized_itd).toFixed(1) + "%" : "—" },
  ] : [];

  const sentDate = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  const metricsHtml = metricsItems.length > 0
    ? `<table width="100%" cellpadding="0" cellspacing="0" style="background:${lightBg};border-radius:6px;margin-bottom:28px;"><tr>` +
      metricsItems.map((m, i) =>
        `<td style="padding:16px 18px;${i > 0 ? `border-left:1px solid #dce3eb;` : ''}font-family:${sansFont};">` +
          `<div style="font-size:9px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;font-weight:600;">${m.label}</div>` +
          `<div style="font-size:17px;font-weight:700;color:${navy};letter-spacing:-0.3px;">${m.value}</div>` +
        `</td>`
      ).join("") + '</tr></table>'
    : '';

  const ctaLabel = hasMetrics ? "View Full Report" : "View Document";

  // Redesigned strategy and bullets for the branded template — use sans-serif throughout
  const brandedStrategyHtml = strategyHtml
    ? strategyHtml.replace(/<p[^>]*>/g, `<p style="font-family:${sansFont};color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px;">`)
    : "";

  let brandedBulletsHtml = "";
  if (bulletsHtml) {
    const liMatches = bulletsHtml.match(/<li>([^<]+)<\/li>/g);
    if (liMatches && liMatches.length > 0) {
      const items = liMatches.map(li => li.replace(/<\/?li>/g, "").trim());
      brandedBulletsHtml = `
        <div style="background:${lightBg};border-radius:6px;padding:20px 24px;margin-bottom:28px;">
          <p style="font-family:${sansFont};color:${navy};font-weight:700;margin:0 0 12px;font-size:13px;text-transform:uppercase;letter-spacing:0.8px;">Key Highlights</p>
          <table width="100%" cellpadding="0" cellspacing="0">
            ${items.map(b => `
              <tr>
                <td width="24" valign="top" style="font-family:${sansFont};color:${accent};font-size:16px;font-weight:700;padding:4px 0;">›</td>
                <td style="font-family:${sansFont};color:#374151;font-size:14px;line-height:1.6;padding:4px 0;">${b}</td>
              </tr>`).join("")}
          </table>
        </div>`;
    }
  }

  let ctaHtml = "";
  if (ctaPlaceholder) {
    ctaHtml = `
      <div style="text-align:center;margin:32px 0 8px;">
        <span style="font-family:${sansFont};display:inline-block;background:#94a3b8;color:#ffffff;padding:14px 44px;font-size:14px;font-weight:600;letter-spacing:0.5px;border-radius:6px;">${ctaLabel}</span>
      </div>
      <p style="font-family:${sansFont};text-align:center;color:#aaa;font-size:11px;margin-top:8px;">Link generated on send</p>`;
  } else if (ctaUrl) {
    ctaHtml = `
      <div style="text-align:center;margin:32px 0 8px;">
        <a href="${ctaUrl}" target="_blank" style="font-family:${sansFont};display:inline-block;background:${accent};color:#ffffff;text-decoration:none;padding:14px 44px;font-size:14px;font-weight:600;letter-spacing:0.5px;border-radius:6px;">${ctaLabel}</a>
      </div>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><title>${fund.display_name} — KPC Private Funds</title></head>
<body style="margin:0;padding:0;font-family:${sansFont};background:#e8ecf1;color:#1f2937;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#e8ecf1;">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.06),0 12px 40px rgba(0,0,0,0.04);overflow:hidden;">

        <!-- Branded header -->
        <tr><td style="background:linear-gradient(135deg,${navy} 0%,#1a3a6a 100%);padding:28px 40px;">
          <table width="100%" cellpadding="0" cellspacing="0"><tr>
            <td style="font-family:${sansFont};color:#ffffff;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">KPC Private Funds</td>
            <td align="right" style="font-family:${sansFont};color:rgba(255,255,255,0.5);font-size:11px;letter-spacing:0.5px;">${sentDate}</td>
          </tr></table>
        </td></tr>

        <!-- Accent gradient bar -->
        <tr><td style="height:3px;background:linear-gradient(90deg,${accent} 0%,#5b9bd5 50%,${accent} 100%);"></td></tr>

        <!-- Content -->
        <tr><td style="padding:36px 40px 40px;">
          <h1 style="font-family:${sansFont};color:${navy};font-size:24px;font-weight:700;margin:0 0 4px;letter-spacing:-0.5px;line-height:1.25;">${fund.display_name}</h1>
          ${fund.subtitle ? `<p style="font-family:${sansFont};color:#6b7280;font-size:13px;font-weight:400;margin:0 0 24px;letter-spacing:0.2px;">${fund.subtitle}</p>` : '<div style="margin-bottom:24px;"></div>'}
          ${recipientFirstName ? `<p style="font-family:${sansFont};color:#1f2937;font-size:15px;margin:0 0 24px;font-weight:400;">Dear ${recipientFirstName},</p>` : ""}
          ${metricsHtml}
          ${note ? `<div style="background:${lightBg};border-left:3px solid ${accent};padding:14px 20px;margin-bottom:28px;border-radius:0 6px 6px 0;"><p style="font-family:${sansFont};color:#374151;font-size:14px;font-style:italic;line-height:1.7;margin:0;">"${note}"</p></div>` : ""}
          ${brandedStrategyHtml}
          ${brandedBulletsHtml}
          ${ctaHtml}

          <!-- Sign-off -->
          <div style="margin-top:36px;">
            <p style="font-family:${sansFont};color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px;">We appreciate your consideration and welcome the opportunity to discuss further at your convenience.</p>
            <p style="font-family:${sansFont};color:${navy};font-size:14px;font-weight:700;margin:0;line-height:1.4;">${senderName || "The Team"}</p>
            <p style="font-family:${sansFont};color:#6b7280;font-size:12px;margin:2px 0 0;letter-spacing:0.3px;">KPC Private Funds</p>
          </div>

          <hr style="border:none;border-top:1px solid #e5e7eb;margin:36px 0 20px;"/>
          <div style="font-family:${sansFont};color:#9ca3af;font-size:9px;line-height:1.7;">
            <p style="font-weight:600;color:#6b7280;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.8px;font-size:8px;">Important Disclosures</p>
            <p style="margin-bottom:4px;">This communication is provided for informational and reporting purposes only and does not constitute investment advice or a recommendation to buy or sell any security.</p>
            <p style="margin-bottom:4px;">Past performance is not indicative of future results. Investments in private funds are speculative, illiquid, and involve a high degree of risk, including the potential loss of all invested capital.</p>
            <p style="margin-bottom:4px;">Performance information, if shown, is presented net of fees and expenses unless otherwise indicated and may reflect unaudited data.</p>
            <p style="margin:0;">KPC Private Funds is an SEC-registered investment adviser (RIA). Registration does not imply any level of skill or training.</p>
          </div>
        </td></tr>

        <!-- Footer -->
        <tr><td style="background:${navy};padding:16px 40px;border-radius:0 0 8px 8px;">
          <p style="font-family:${sansFont};color:rgba(255,255,255,0.5);font-size:10px;letter-spacing:0.3px;margin:0;">&copy; ${new Date().getFullYear()} KPC Private Funds &middot; All rights reserved</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { fund_report_id, recipient_name, recipient_email, expires_in_days, note, preview } = body;
    const emailStyle = (body.email_style as string) || "designed";
    const useClassic = emailStyle === "classic";
    // Extract first name for mail-merge greeting
    const recipientFirstName = recipient_name ? (recipient_name as string).trim().split(/\s+/)[0] : undefined;
    const recipientFirm = (body.recipient_firm as string) || undefined;
    // Custom mode: send any link (collateral, model portfolio) without fund_reports lookup
    const customLink = body.custom_link as string | undefined;
    const customName = body.custom_name as string | undefined;
    const customSubject = (body.custom_subject as string) || undefined;
    const senderName = (body.sender_name as string) || undefined;

    if (!fund_report_id && !customLink) {
      return new Response(JSON.stringify({ error: "fund_report_id or custom_link is required." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!preview && (!recipient_name || !recipient_email)) {
      return new Response(JSON.stringify({ error: "recipient_name and recipient_email are required." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Build base URL for local report links
    const baseUrl = getBaseUrl(req);

    // ── CUSTOM LINK MODE (collateral / model portfolio) ──
    if (customLink) {
      const displayName = customName || "Document";
      const fakeFund = { display_name: displayName, subtitle: "KPC Private Funds — Smart Investments, Made Simple.", strategy_aum: null, inception: null, minimum: null, annualized_itd: null };

      // Generate AI teaser for the collateral piece
      let collateralIntro = "";
      try {
        collateralIntro = await fetchCollateralTeaser(displayName, recipientFirm);
      } catch (e) {
        console.error("Collateral teaser generation error:", e);
      }
      const { strategyHtml, bulletsHtml, strategyDescription, fundHighlights } = parseIntro(collateralIntro);

      if (preview) {
        const emailHtml = useClassic ? buildClassicEmailHtml(fakeFund, note || null, strategyHtml, bulletsHtml, null, true, recipientFirstName, senderName) : buildEmailHtml(fakeFund, note || null, strategyHtml, bulletsHtml, null, true, recipientFirstName, senderName);
        return new Response(JSON.stringify({ html: emailHtml, strategy_description: strategyDescription, fund_highlights: fundHighlights, metrics: [], prism_link: false }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      // Build full URL for the custom link — use the public published URL for relative paths
      const appBaseUrl = "https://crmkpcprivatefunds.lovable.app";
      const fullCustomLink = customLink.startsWith("http") ? customLink : `${appBaseUrl}${customLink}`;
      const emailHtml = useClassic ? buildClassicEmailHtml(fakeFund, note || null, strategyHtml, bulletsHtml, fullCustomLink, false, recipientFirstName, senderName) : buildEmailHtml(fakeFund, note || null, strategyHtml, bulletsHtml, fullCustomLink, false, recipientFirstName, senderName);
      const sendgridApiKey = Deno.env.get("SENDGRID_API_KEY");
      const sendgridFromEmail = Deno.env.get("SENDGRID_FROM_EMAIL");
      let emailSent = false;

      // Create a delivery record for engagement tracking (fund_report_id is null for collateral)
      const { data: collateralDelivery } = await adminClient
        .from("fund_update_deliveries")
        .insert({
          fund_report_id: null,
          recipient_name,
          recipient_email,
          note: note || null,
          generated_intro: collateralIntro || null,
          status: "sent",
        })
        .select("id")
        .single();

      const collateralDeliveryId = collateralDelivery?.id;

      // Auto-create Prospecting deal on first outreach
      try {
        const { data: profile } = await adminClient.from("profiles").select("full_name, firms:firm_id(name)").eq("email", recipient_email).maybeSingle();
        const firmName = (profile?.firms as any)?.name || "Unknown Firm";
        await adminClient.rpc("auto_create_prospecting_deal", {
          _advisor_name: recipient_name,
          _firm_name: firmName,
          _fund: displayName || "TBD",
          _advisor_email: recipient_email,
        });
      } catch (e) { console.error("Auto-create deal failed:", e); }

      if (sendgridApiKey && sendgridFromEmail) {
        try {
          const sgResponse = await fetch("https://api.sendgrid.com/v3/mail/send", {
            method: "POST",
            headers: { Authorization: `Bearer ${sendgridApiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              personalizations: [{ to: [{ email: recipient_email, name: recipient_name }], subject: customSubject || displayName }],
              from: { email: sendgridFromEmail, name: "KPC Private Funds" },
              content: [{ type: "text/html", value: emailHtml }],
              tracking_settings: { click_tracking: { enable: true }, open_tracking: { enable: true } },
            }),
          });
          if (!sgResponse.ok) { const e = await sgResponse.text(); console.error("SendGrid error:", e); }
          else {
            const sgMessageId = sgResponse.headers.get("x-message-id") || undefined;
            await sgResponse.text();
            emailSent = true;
            console.log("Custom link email sent to", recipient_email, sgMessageId ? `(ID: ${sgMessageId})` : "");
            if (collateralDeliveryId) {
              const trackingUpdate: Record<string, string> = { email_status: "sent" };
              if (sgMessageId) trackingUpdate.resend_message_id = sgMessageId;
              await adminClient.from("fund_update_deliveries").update(trackingUpdate).eq("id", collateralDeliveryId);
            }
          }
        } catch (e) { console.error("Email send failed:", e); }
      }

      return new Response(JSON.stringify({ share_url: customLink, delivery_id: collateralDeliveryId, email_sent: emailSent }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── FUND REPORT MODE ──
    const { data: fund, error: fundError } = await adminClient
      .from("fund_reports")
      .select("id, slug, display_name, subtitle, strategy_aum, inception, minimum, annualized_itd")
      .eq("id", fund_report_id)
      .single();

    if (fundError || !fund) {
      return new Response(JSON.stringify({ error: "Fund report not found." }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Generate AI intro
    let generatedIntro = "";
    if (body.strategy_description_override && body.fund_highlights_override) {
      generatedIntro = generateAiIntroFromOverrides(body.strategy_description_override, body.fund_highlights_override);
    } else {
      try {
        generatedIntro = await fetchAiIntro(fund);
      } catch (aiErr) {
        console.error("AI generation error:", aiErr);
      }
    }

    const { strategyHtml, bulletsHtml, strategyDescription, fundHighlights } = parseIntro(generatedIntro);

    const metricsItems = [
      { label: "Strategy AUM", value: fund.strategy_aum || "—" },
      { label: "Inception", value: fund.inception || "—" },
      { label: "Minimum", value: fund.minimum || "—" },
      { label: "Annualized ITD", value: fund.annualized_itd ? "+" + Number(fund.annualized_itd).toFixed(1) + "%" : "—" },
    ];

    // PREVIEW MODE — no share link exists yet, show placeholder CTA
    if (preview) {
      const emailHtml = useClassic ? buildClassicEmailHtml(fund, note || null, strategyHtml, bulletsHtml, null, true, recipientFirstName, senderName) : buildEmailHtml(fund, note || null, strategyHtml, bulletsHtml, null, true, recipientFirstName, senderName);
      return new Response(JSON.stringify({
        html: emailHtml,
        strategy_description: strategyDescription,
        fund_highlights: fundHighlights,
        metrics: metricsItems,
        prism_link: true,
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // SEND MODE — use local report page link

    const reportUrl = `${baseUrl}/reports/${fund.slug}`;

    // 1. Create local CRM delivery record
    const { data: localDelivery } = await adminClient
      .from("fund_update_deliveries")
      .insert({
        fund_report_id, recipient_name, recipient_email,
        note: note || null, generated_intro: generatedIntro || null,
        status: "sent",
      })
      .select("id")
      .single();

    const localDeliveryId = localDelivery?.id;

    // Auto-create Prospecting deal on first outreach
    try {
      const { data: profile } = await adminClient.from("profiles").select("full_name, firms:firm_id(name)").eq("email", recipient_email).maybeSingle();
      const firmName = (profile?.firms as any)?.name || "Unknown Firm";
      await adminClient.rpc("auto_create_prospecting_deal", {
        _advisor_name: recipient_name,
        _firm_name: firmName,
        _fund: fund.display_name || "TBD",
        _advisor_email: recipient_email,
      });
    } catch (e) { console.error("Auto-create deal failed:", e); }

    // 2. Create share link record locally for tracking
    const shareToken = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (expires_in_days || 14));
    const shareUrl = `${baseUrl}/reports/${fund.slug}`;

    if (localDeliveryId) {
      await adminClient
        .from("fund_update_share_links")
        .insert({ delivery_id: localDeliveryId, token: shareToken, share_url: shareUrl, expires_at: expiresAt.toISOString() });
    }

    // 3. Build email HTML with local report URL
    const emailHtml = useClassic ? buildClassicEmailHtml(fund, note || null, strategyHtml, bulletsHtml, reportUrl, false, recipientFirstName, senderName) : buildEmailHtml(fund, note || null, strategyHtml, bulletsHtml, reportUrl, false, recipientFirstName, senderName);

    // 4. Send email via SendGrid
    const sendgridApiKey = Deno.env.get("SENDGRID_API_KEY");
    const sendgridFromEmail = Deno.env.get("SENDGRID_FROM_EMAIL");

    if (sendgridApiKey && sendgridFromEmail) {
      try {
        const sgResponse = await fetch("https://api.sendgrid.com/v3/mail/send", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sendgridApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: recipient_email, name: recipient_name }], subject: `Fund Update: ${fund.display_name}` }],
            from: { email: sendgridFromEmail, name: "KPC Private Funds" },
            content: [{ type: "text/html", value: emailHtml }],
            tracking_settings: { click_tracking: { enable: true }, open_tracking: { enable: true } },
          }),
        });

        if (!sgResponse.ok) {
          const sgError = await sgResponse.text();
          console.error("SendGrid error:", sgResponse.status, sgError);
          if (localDeliveryId) await adminClient.from("fund_update_deliveries").update({ status: "link_only" }).eq("id", localDeliveryId);
        } else {
          const sgMessageId = sgResponse.headers.get("x-message-id") || undefined;
          console.log("Email sent to", recipient_email, sgMessageId ? `(ID: ${sgMessageId})` : "");
          const trackingUpdate: Record<string, string> = { email_status: "sent" };
          if (sgMessageId) trackingUpdate.resend_message_id = sgMessageId;
          if (localDeliveryId) await adminClient.from("fund_update_deliveries").update(trackingUpdate).eq("id", localDeliveryId);
        }
      } catch (emailErr) {
        console.error("Email send failed:", emailErr);
        if (localDeliveryId) await adminClient.from("fund_update_deliveries").update({ status: "link_only" }).eq("id", localDeliveryId);
      }
    } else {
      console.error("SendGrid not configured");
    }

    return new Response(JSON.stringify({ share_url: reportUrl, delivery_id: localDeliveryId }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Unexpected error:", err);
    return new Response(JSON.stringify({ error: "Internal server error." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
