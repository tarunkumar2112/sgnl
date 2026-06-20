import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { filePath, fileName, mode, customInstructions } = await req.json();

    if (!filePath || !fileName) {
      return new Response(JSON.stringify({ error: "filePath and fileName are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Download the file from storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from("collateral-uploads")
      .download(filePath);

    if (downloadError || !fileData) {
      return new Response(JSON.stringify({ error: "Failed to download file: " + (downloadError?.message || "Unknown") }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Extract text content from the file
    const textContent = await fileData.text();
    const truncated = textContent.slice(0, 15000); // limit for AI context

    const kpcGuardrails = `- Focus on evergreen private fund strategies: private credit, real estate, income funds
- Emphasize transparent terms, liquidity, and operational simplicity (single K-1, custodian reporting)
- NEVER mention venture capital or growth equity
- Include the tagline: "KPC Private Funds — Smart Investments, Made Simple."`;

    const otherGuardrails = `- Faithfully represent the content of the uploaded document — do NOT inject assumptions about strategy type
- Highlight key investment merits, terms, risk factors, and differentiators found in the document`;

    const systemPrompt = `You are a professional investment marketing content specialist. Your job is to transform uploaded documents into polished, advisor-ready collateral.

Guidelines:
${mode === "kpc" ? kpcGuardrails : otherGuardrails}
- Use a professional, institutional tone appropriate for financial advisors and allocators
- Keep language compliant and avoid promissory or guaranteed-return language
${customInstructions ? `\nAdditional user instructions (follow these closely):\n${customInstructions}` : ""}

Based on the uploaded content, generate:

1. **summary**: A concise 2-3 paragraph executive summary rewritten for advisor distribution
2. **keyPoints**: An array of 4-6 key takeaways/bullet points  
3. **emailTeaser**: A short 2-3 sentence email teaser to accompany the collateral
4. **suggestedTitle**: A polished title for the collateral piece
5. **sections**: An array of content sections, each with "heading" and "body" fields, suitable for a professional report layout
6. **stats**: An array of exactly 4 objects with "label" and "value" — extract the most impressive, real data points from the document (e.g. AUM, target return, fund size, minimum investment, number of holdings, track record length, IRR). Use short values like "$2.1B", "15%", "8+ Yrs". Do NOT use meta stats like word count or section count.`;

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
          {
            role: "user",
            content: `Transform the following document into professional investment collateral. The file is named "${fileName}".\n\nDocument content:\n${truncated}`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "create_collateral",
              description: "Generate structured collateral content from a document",
              parameters: {
                type: "object",
                properties: {
                  suggestedTitle: { type: "string", description: "Polished title for the collateral" },
                  summary: { type: "string", description: "2-3 paragraph executive summary" },
                  keyPoints: {
                    type: "array",
                    items: { type: "string" },
                    description: "4-6 key takeaways",
                  },
                  emailTeaser: { type: "string", description: "Short email teaser (2-3 sentences)" },
                  sections: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        heading: { type: "string" },
                        body: { type: "string" },
                      },
                      required: ["heading", "body"],
                    },
                    description: "Content sections for a report layout",
                  },
                },
                required: ["suggestedTitle", "summary", "keyPoints", "emailTeaser", "sections"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "create_collateral" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "AI rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds in Settings > Workspace > Usage." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      throw new Error("AI processing failed");
    }

    const aiResult = await response.json();

    // Extract tool call result
    let collateral;
    const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall?.function?.arguments) {
      try {
        collateral = JSON.parse(toolCall.function.arguments);
      } catch {
        // Fallback: try to extract JSON from response
        const content = aiResult.choices?.[0]?.message?.content || "";
        const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonMatch) {
          collateral = JSON.parse(jsonMatch[1]);
        } else {
          throw new Error("Could not parse AI response");
        }
      }
    } else {
      // Fallback parsing
      const content = aiResult.choices?.[0]?.message?.content || "";
      const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        collateral = JSON.parse(jsonMatch[1]);
      } else {
        throw new Error("AI did not return structured output");
      }
    }

    return new Response(JSON.stringify({ collateral }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-collateral error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : String(e) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
