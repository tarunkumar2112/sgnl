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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) return jsonResponse({ error: "LOVABLE_API_KEY not configured" }, 500);

  try {
    const {
      prompt,
      recipientName,
      recipientEmail,
      currentSubject,
      currentBody,
      tone,
    } = await req.json();

    if (!prompt || !String(prompt).trim()) {
      return jsonResponse({ error: "prompt is required" }, 400);
    }

    const contextLines = [
      recipientName ? `Recipient name: ${recipientName}` : null,
      recipientEmail ? `Recipient email: ${recipientEmail}` : null,
      currentSubject ? `Existing subject (refine if useful): ${currentSubject}` : null,
      currentBody ? `Existing draft body (refine if useful):\n${currentBody}` : null,
      tone ? `Desired tone: ${tone}` : null,
    ].filter(Boolean).join("\n");

    const ai = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are a relationship-marketing writer for Signl, writing prospect emails on behalf of the firm to independent RIAs, advisors, and family offices.

Purpose: prospect outreach matched to the pipeline stage (e.g. first intro, follow-up, re-engage, commitment nudge, thank-you). This is NOT a fund pitch.

STRICT RULES:
- Do NOT mention, name, describe, or imply any fund, strategy, product, vehicle, allocation, performance, returns, yield, AUM, fees, or investment characteristics.
- Do NOT use phrases like "opportunity", "offering", "allocation", "investment", "portfolio", "fund".
- No compliance disclaimers. Nothing being marketed as a security.
- You MAY reference Signl at a brand level as "the intelligent layer" for advisor-led capital — an intelligence + workflow layer that helps advisors detect, connect, and convert. Keep it light, one short mention max, never product-specific.
- Match the email to the stage intent provided in the user message (first touch vs. follow-up vs. re-engage vs. commitment vs. thank-you).
- Focus on: rapport, staying top-of-mind, sharing perspective, suggesting a quick intro/call/coffee, or acknowledging a milestone.

Voice: confident, warm, institutional — Goldman Sachs "Modern Institutional". Concise. No exclamation marks. No hype.

OUTPUT FORMAT — strict, no preamble:
SUBJECT: <one line, 6-10 words>
BODY:
<plain text email. Greeting using the recipient's first name if known, otherwise "Hi there,". 2-3 short paragraphs. End with "Best," but no signature block.>`,
          },
          {
            role: "user",
            content: `${contextLines ? contextLines + "\n\n" : ""}Write the email per this instruction:\n${prompt}`,
          },
        ],
      }),
    });

    if (!ai.ok) {
      if (ai.status === 429) return jsonResponse({ error: "Rate limited — try again shortly." }, 429);
      if (ai.status === 402) return jsonResponse({ error: "AI credits exhausted." }, 402);
      const text = await ai.text();
      console.error("AI compose error", ai.status, text);
      return jsonResponse({ error: "Failed to generate draft" }, 500);
    }

    const data = await ai.json();
    let content: string = data.choices?.[0]?.message?.content ?? "";
    console.log("AI raw content:", content.slice(0, 500));

    // Strip code fences if present
    content = content.replace(/^```[a-z]*\s*/i, "").replace(/```\s*$/i, "").trim();
    // Strip markdown bold around labels
    content = content.replace(/\*\*\s*(SUBJECT|BODY)\s*\*\*\s*:/gi, "$1:");

    let subject = "";
    let body = "";
    const sMatch = content.match(/SUBJECT\s*:\s*(.+?)(?:\r?\n|$)/i);
    const bMatch = content.match(/BODY\s*:\s*\r?\n?([\s\S]*)/i);
    if (sMatch) subject = sMatch[1].trim();
    if (bMatch) body = bMatch[1].trim();
    if (!body) {
      // Fallback: treat first non-empty line as subject, rest as body
      const lines = content.split("\n").map((l) => l.trim()).filter(Boolean);
      if (!subject && lines[0]) {
        subject = lines[0].replace(/^subject\s*:\s*/i, "");
        body = lines.slice(1).join("\n\n");
      } else {
        body = lines.join("\n\n");
      }
    }

    if (!body && !subject) {
      console.error("Parsed empty draft from content:", content);
      return jsonResponse({ error: "AI returned empty draft. Try again." }, 502);
    }

    return jsonResponse({ subject, body });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("draft-compose-email error:", msg);
    return jsonResponse({ error: msg }, 500);
  }
});
