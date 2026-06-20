import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { statement_id } = await req.json();
    if (!statement_id) {
      return new Response(JSON.stringify({ error: "statement_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const sb = createClient(supabaseUrl, serviceKey);

    // Get statement record
    const { data: stmt, error: stmtErr } = await sb
      .from("client_statements")
      .select("*")
      .eq("id", statement_id)
      .single();
    if (stmtErr || !stmt) {
      return new Response(JSON.stringify({ error: "Statement not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Download PDF from storage
    const { data: fileData, error: dlErr } = await sb.storage
      .from("client-statements")
      .download(stmt.file_path);
    if (dlErr || !fileData) {
      return new Response(JSON.stringify({ error: "File download failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Convert to base64 for AI processing
    const arrayBuffer = await fileData.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

    // Use Lovable AI to extract structured data
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "AI key not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiResponse = await fetch("https://ai-gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You extract structured data from investor capital account statements. Return ONLY valid JSON with these fields:
- period: string (YYYY-MM format, e.g. "2025-03")
- beginning_nav: number (beginning balance/NAV)
- ending_nav: number (ending balance/NAV)
- net_return: number (net return percentage as decimal, e.g. 0.05 for 5%)
- contributions: number (total contributions during period)
- distributions: number (total distributions during period)
If a value is not found, use null.`,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Extract the financial data from this investor capital account statement PDF.",
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:application/pdf;base64,${base64}`,
                },
              },
            ],
          },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      return new Response(JSON.stringify({ error: "AI extraction failed", details: errText }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiResult = await aiResponse.json();
    const content = aiResult.choices?.[0]?.message?.content;
    let extracted: Record<string, unknown> = {};
    try {
      extracted = JSON.parse(content);
    } catch {
      return new Response(JSON.stringify({ error: "Failed to parse AI response", raw: content }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update statement record with extracted data
    const updateData: Record<string, unknown> = {};
    if (extracted.beginning_nav != null) updateData.beginning_nav = extracted.beginning_nav;
    if (extracted.ending_nav != null) updateData.ending_nav = extracted.ending_nav;
    if (extracted.net_return != null) updateData.net_return = extracted.net_return;
    if (extracted.contributions != null) updateData.contributions = extracted.contributions;
    if (extracted.distributions != null) updateData.distributions = extracted.distributions;
    if (extracted.period) updateData.period = extracted.period;

    if (Object.keys(updateData).length > 0) {
      const { error: upErr } = await sb
        .from("client_statements")
        .update(updateData)
        .eq("id", statement_id);
      if (upErr) {
        return new Response(JSON.stringify({ error: upErr.message || String(upErr) }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    return new Response(JSON.stringify({ success: true, extracted }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
