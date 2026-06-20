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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) {
    return jsonResponse({ error: "LOVABLE_API_KEY not configured" }, 500);
  }

  try {
    const { source_type, source_id, step_number, total_steps } = await req.json();

    if (!source_type || !source_id) {
      return jsonResponse({ error: "source_type and source_id are required" }, 400);
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    let documentName = "";
    let documentContext = "";

    if (source_type === "fund_report") {
      const { data: fund } = await supabase
        .from("fund_reports")
        .select("*")
        .eq("id", source_id)
        .single();
      if (!fund) return jsonResponse({ error: "Fund report not found" }, 404);

      documentName = fund.display_name;
      documentContext = [
        `Document: ${fund.display_name}`,
        fund.subtitle ? `Subtitle: ${fund.subtitle}` : null,
        fund.strategy_aum ? `Strategy AUM: ${fund.strategy_aum}` : null,
        fund.inception ? `Inception: ${fund.inception}` : null,
        fund.annualized_itd ? `Annualized ITD (net): +${Number(fund.annualized_itd).toFixed(1)}%` : null,
        fund.minimum ? `Minimum: ${fund.minimum}` : null,
      ].filter(Boolean).join("\n");
    } else if (source_type === "collateral") {
      const { data: collateral } = await supabase
        .from("collateral")
        .select("*")
        .eq("id", source_id)
        .single();
      if (!collateral) return jsonResponse({ error: "Collateral not found" }, 404);

      documentName = collateral.title;
      documentContext = [
        `Document: ${collateral.title}`,
        `Category: ${collateral.category}`,
        collateral.description ? `Description: ${collateral.description}` : null,
      ].filter(Boolean).join("\n");
    } else if (source_type === "model_portfolio") {
      const { data: mp } = await supabase
        .from("model_portfolios")
        .select("*, model_portfolio_allocations(*)")
        .eq("id", source_id)
        .single();
      if (!mp) return jsonResponse({ error: "Model portfolio not found" }, 404);

      documentName = mp.name;
      const allocations = (mp.model_portfolio_allocations || [])
        .map((a: any) => `${a.fund_name}: ${a.allocation_pct}% (${a.category})`)
        .join(", ");
      documentContext = [
        `Model Portfolio: ${mp.name}`,
        `Risk Level: ${mp.risk_level}`,
        `Target Return: ${mp.target_return}`,
        mp.description ? `Description: ${mp.description}` : null,
        allocations ? `Allocations: ${allocations}` : null,
      ].filter(Boolean).join("\n");
    } else {
      return jsonResponse({ error: "Invalid source_type. Use fund_report, collateral, or model_portfolio." }, 400);
    }

    // Determine step context for the AI
    const stepContext = step_number && total_steps
      ? `This is email ${step_number} of ${total_steps} in a drip sequence. ${
          step_number === 1
            ? "This is the introductory email — set the tone and build curiosity."
            : step_number === total_steps
            ? "This is the final email in the sequence — create urgency and a clear call-to-action."
            : "This is a mid-sequence follow-up — add new value and reference prior touchpoints naturally."
        }`
      : "";

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `You are a compliance-aware investment communications writer for KPC Private Funds, an SEC-registered investment adviser that helps independent RIAs access alternative investments.

Write in a confident, institutional tone — think Goldman Sachs or Blackstone. Be warm but professional. Use "you" and "your" freely.

${stepContext}

COMPLIANCE RULES:
- Never guarantee or promise future returns or performance.
- Use qualifiers: "seeks to", "targets", "is designed to", "may", "potentially".
- Never use superlatives like "best", "guaranteed", "risk-free".
- No exclamation marks.

OUTPUT FORMAT (strict):
SUBJECT:
(One compelling subject line, 6-10 words)

BODY:
(Email body in plain text. Start with "Dear {{name}}," on the first line. 
Keep it 3-5 short paragraphs. Reference the specific document being shared.
End with a professional sign-off but do NOT include a signature — just end with the closing line.
Use {{name}} and {{company}} as merge fields where appropriate.)`,
          },
          {
            role: "user",
            content: `Write a sequence email for sharing this document with an independent wealth advisor:

${documentContext}

The email should make the advisor want to review "${documentName}" and understand how it could benefit their clients' portfolios.`,
          },
        ],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return jsonResponse({ error: "Rate limit exceeded. Please try again in a moment." }, 429);
      }
      if (aiResponse.status === 402) {
        return jsonResponse({ error: "AI credits exhausted. Please add credits in workspace settings." }, 402);
      }
      const text = await aiResponse.text();
      console.error("AI draft error:", aiResponse.status, text);
      return jsonResponse({ error: "Failed to generate draft" }, 500);
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    // Parse subject and body from response
    let subject = "";
    let body = "";

    const subjectMatch = content.match(/SUBJECT:\s*\n?(.*?)(?:\n\nBODY:|\nBODY:)/s);
    const bodyMatch = content.match(/BODY:\s*\n?([\s\S]*)/);

    if (subjectMatch) {
      subject = subjectMatch[1].trim();
    }
    if (bodyMatch) {
      body = bodyMatch[1].trim();
    }

    // Fallback parsing if format wasn't followed
    if (!subject && !body) {
      const lines = content.split("\n").filter((l: string) => l.trim());
      subject = lines[0] || "Fund Update from KPC Private Funds";
      body = lines.slice(1).join("\n");
    }

    return jsonResponse({
      subject,
      body,
      source_name: documentName,
      source_type,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Draft sequence email error:", msg);
    return jsonResponse({ error: msg }, 500);
  }
});
