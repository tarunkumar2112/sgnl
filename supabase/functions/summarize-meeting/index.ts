import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { notes, advisorName, firmName } = await req.json();

    if (!notes || !advisorName) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: notes, advisorName" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "LOVABLE_API_KEY is not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = `You are an institutional-grade meeting assistant for KPC Private Funds, a firm focused on evergreen private fund strategies including real estate, private credit, and infrastructure.

Your job is to:
1. Summarize meeting notes into concise, professional bullet points capturing key discussion topics and action items
2. Draft a professional follow-up email in the tone of a Goldman Sachs-caliber relationship manager

Guidelines:
- Focus exclusively on evergreen private fund strategies (no VC, growth equity, or venture references)
- Highlight transparency, liquidity features, and alignment of interests when relevant
- Keep the email warm but professional — first-name basis, concise, action-oriented
- The email should reference specific discussion points from the meeting
- Include a clear next step or call to action in the email`;

    const userPrompt = `Meeting with: ${advisorName}${firmName ? ` at ${firmName}` : ""}

Raw meeting notes:
${notes}

Please summarize and draft a follow-up email.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "meeting_summary",
              description: "Return a structured meeting summary with follow-up email",
              parameters: {
                type: "object",
                properties: {
                  summary_bullets: {
                    type: "array",
                    items: { type: "string" },
                    description: "3-6 concise bullet point summaries of key discussion topics and action items",
                  },
                  email_subject: {
                    type: "string",
                    description: "Professional follow-up email subject line",
                  },
                  email_body: {
                    type: "string",
                    description: "Professional follow-up email body in plain text. Use the advisor's first name. Include specific references to discussion points and a clear next step.",
                  },
                },
                required: ["summary_bullets", "email_subject", "email_body"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "meeting_summary" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add funds in Settings > Workspace > Usage." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResult = await response.json();
    const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      throw new Error("No structured response from AI");
    }

    const parsed = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ success: true, ...parsed }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("summarize-meeting error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
