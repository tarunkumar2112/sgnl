import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY")!;

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const body = await req.json();
    const { folder, mode = "preview", confirmed_data } = body;

    // MODE: confirm — save previously reviewed data
    if (mode === "confirm" && confirmed_data) {
      return await handleConfirm(adminClient, confirmed_data);
    }

    if (!folder) {
      return new Response(JSON.stringify({ error: "folder is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Processing folder: ${folder} (mode: ${mode})`);

    // List PDFs in the folder
    const { data: files, error: listError } = await adminClient.storage
      .from("fund-reports")
      .list(folder, { limit: 100 });

    if (listError) throw listError;

    const pdfFiles = (files || []).filter((f) => f.name.toLowerCase().endsWith(".pdf"));
    if (pdfFiles.length === 0) {
      return new Response(
        JSON.stringify({ error: "No PDF files found in folder", folder }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch existing fund_reports for matching
    const { data: existingFunds } = await adminClient
      .from("fund_reports")
      .select("id, slug, display_name");
    const fundMap: Record<string, { id: string; slug: string; display_name: string }> = {};
    for (const f of existingFunds || []) {
      fundMap[f.display_name.toLowerCase()] = f;
      fundMap[f.slug.toLowerCase()] = f;
    }

    const extractedData: ExtractedFileData[] = [];

    for (const file of pdfFiles) {
      try {
        console.log(`Processing: ${file.name}`);

        const { data: fileData, error: dlError } = await adminClient.storage
          .from("fund-reports")
          .download(`${folder}/${file.name}`);
        if (dlError) throw dlError;

        const pdfBytes = await fileData.arrayBuffer();
        const base64Pdf = btoa(
          new Uint8Array(pdfBytes).reduce((s, b) => s + String.fromCharCode(b), "")
        );

        const geminiResponse = await fetch(
          "https://ai.gateway.lovable.dev/v1/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${lovableApiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-2.5-flash",
              messages: [
                {
                  role: "user",
                  content: [
                    {
                      type: "text",
                      text: `Extract fund performance data from this PDF report. Return ONLY valid JSON with this structure:

{
  "funds": [
    {
      "fund_name": "exact fund name as shown in report",
      "subtitle": "fund subtitle or strategy type if shown",
      "strategy_aum": "$750M+" (as displayed, include $ and suffix),
      "inception": "April 2009" (month and year),
      "minimum": "$100,000" (as displayed),
      "annualized_itd": 22.8 (number, percentage as decimal e.g. 22.8 for 22.8%),
      "total_invested": 5000000 (number, dollar amount without formatting)
    }
  ]
}

RULES:
- Extract ALL funds mentioned in the report
- annualized_itd should be the ITD (inception-to-date) annualized return as a percentage number
- total_invested should be the total capital invested/deployed as a raw number
- strategy_aum should be the strategy's total AUM as displayed (string with $ sign)
- Use null for any metric not found
- For fund_name, use the full official name as shown in the document`,
                    },
                    {
                      type: "image_url",
                      image_url: { url: `data:application/pdf;base64,${base64Pdf}` },
                    },
                  ],
                },
              ],
              max_tokens: 4000,
              temperature: 0.1,
            }),
          }
        );

        if (!geminiResponse.ok) {
          const errText = await geminiResponse.text();
          throw new Error(`AI API error: ${geminiResponse.status} - ${errText}`);
        }

        const geminiData = await geminiResponse.json();
        const content = geminiData.choices?.[0]?.message?.content || "";

        let jsonStr = content;
        const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) jsonStr = jsonMatch[1];

        const parsed = JSON.parse(jsonStr.trim());

        // Match extracted funds to existing fund_reports
        const fundMappings: FundMapping[] = [];
        for (const f of parsed.funds || []) {
          const nameKey = f.fund_name.toLowerCase();
          const match = fundMap[nameKey];
          fundMappings.push({
            extracted_name: f.fund_name,
            matched_id: match?.id || null,
            matched_slug: match?.slug || null,
            matched_display_name: match?.display_name || null,
            data: f,
          });
        }

        extractedData.push({
          file_name: file.name,
          fund_mappings: fundMappings,
        });
      } catch (fileError: unknown) {
        const msg = fileError instanceof Error ? fileError.message : String(fileError);
        console.error(`Error processing ${file.name}: ${msg}`);
        extractedData.push({
          file_name: file.name,
          error: msg,
          fund_mappings: [],
        });
      }
    }

    // PREVIEW MODE: return extracted data for review
    if (mode === "preview") {
      const availableFunds = (existingFunds || []).map((f) => ({
        id: f.id,
        slug: f.slug,
        display_name: f.display_name,
      }));

      return new Response(
        JSON.stringify({ mode: "preview", extracted: extractedData, available_funds: availableFunds }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // EXECUTE MODE: extract + save immediately
    const results = await saveAllData(adminClient, extractedData);
    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Fatal error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// ─── Types ──────────────────────────────────────────────────────────────

interface FundMapping {
  extracted_name: string;
  matched_id: string | null;
  matched_slug: string | null;
  matched_display_name: string | null;
  data: {
    fund_name: string;
    subtitle: string | null;
    strategy_aum: string | null;
    inception: string | null;
    minimum: string | null;
    annualized_itd: number | null;
    total_invested: number | null;
  };
}

interface ExtractedFileData {
  file_name: string;
  error?: string;
  fund_mappings: FundMapping[];
}

// ─── Confirm handler ────────────────────────────────────────────────────

async function handleConfirm(
  adminClient: ReturnType<typeof createClient>,
  confirmedData: {
    files: ExtractedFileData[];
    mapping_overrides: Record<string, string>; // extracted_name -> fund_report_id
  }
) {
  const results = {
    funds_updated: 0,
    funds_created: 0,
    errors: [] as string[],
    details: [] as Array<{ fund_name: string; action: string; id: string }>,
  };

  for (const fileData of confirmedData.files) {
    if (fileData.error) {
      results.errors.push(`${fileData.file_name}: ${fileData.error}`);
      continue;
    }

    for (const mapping of fileData.fund_mappings) {
      const targetId = confirmedData.mapping_overrides[mapping.extracted_name] || mapping.matched_id;
      const d = mapping.data;

      try {
        if (targetId) {
          // Update existing fund report
          const updateData: Record<string, unknown> = {};
          if (d.subtitle !== null) updateData.subtitle = d.subtitle;
          if (d.strategy_aum !== null) updateData.strategy_aum = d.strategy_aum;
          if (d.inception !== null) updateData.inception = d.inception;
          if (d.minimum !== null) updateData.minimum = d.minimum;
          if (d.annualized_itd !== null) updateData.annualized_itd = d.annualized_itd;
          if (d.total_invested !== null) updateData.total_invested = d.total_invested;

          const { error } = await adminClient
            .from("fund_reports")
            .update(updateData)
            .eq("id", targetId);

          if (error) throw error;
          results.funds_updated++;
          results.details.push({ fund_name: d.fund_name, action: "updated", id: targetId });
        } else {
          // Create new fund report
          const slug = d.fund_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          const { data: inserted, error } = await adminClient
            .from("fund_reports")
            .insert({
              slug,
              display_name: d.fund_name,
              subtitle: d.subtitle,
              strategy_aum: d.strategy_aum,
              inception: d.inception,
              minimum: d.minimum,
              annualized_itd: d.annualized_itd,
              total_invested: d.total_invested,
              status: "active",
            })
            .select("id")
            .single();

          if (error) throw error;
          results.funds_created++;
          results.details.push({ fund_name: d.fund_name, action: "created", id: inserted.id });
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        results.errors.push(`${d.fund_name}: ${msg}`);
      }
    }
  }

  return new Response(JSON.stringify(results), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// ─── Save all (execute mode) ────────────────────────────────────────────

async function saveAllData(
  adminClient: ReturnType<typeof createClient>,
  extractedData: ExtractedFileData[]
) {
  const results = {
    funds_updated: 0,
    funds_created: 0,
    errors: [] as string[],
  };

  for (const fileData of extractedData) {
    if (fileData.error) {
      results.errors.push(`${fileData.file_name}: ${fileData.error}`);
      continue;
    }

    for (const mapping of fileData.fund_mappings) {
      const d = mapping.data;
      try {
        if (mapping.matched_id) {
          const updateData: Record<string, unknown> = {};
          if (d.subtitle !== null) updateData.subtitle = d.subtitle;
          if (d.strategy_aum !== null) updateData.strategy_aum = d.strategy_aum;
          if (d.inception !== null) updateData.inception = d.inception;
          if (d.minimum !== null) updateData.minimum = d.minimum;
          if (d.annualized_itd !== null) updateData.annualized_itd = d.annualized_itd;
          if (d.total_invested !== null) updateData.total_invested = d.total_invested;

          const { error } = await adminClient.from("fund_reports").update(updateData).eq("id", mapping.matched_id);
          if (error) throw error;
          results.funds_updated++;
        } else {
          const slug = d.fund_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          const { error } = await adminClient.from("fund_reports").insert({
            slug, display_name: d.fund_name, subtitle: d.subtitle,
            strategy_aum: d.strategy_aum, inception: d.inception, minimum: d.minimum,
            annualized_itd: d.annualized_itd, total_invested: d.total_invested, status: "active",
          });
          if (error) throw error;
          results.funds_created++;
        }
      } catch (err: unknown) {
        results.errors.push(`${d.fund_name}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  return results;
}
