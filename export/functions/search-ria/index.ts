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
    const { query, type = "firm" } = await req.json();

    if (!query || query.trim().length < 2) {
      return new Response(
        JSON.stringify({ error: "Query must be at least 2 characters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const trimmed = query.trim();
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!PERPLEXITY_API_KEY) {
      return new Response(
        JSON.stringify({ error: "Perplexity connector is not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    if (!LOVABLE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "LOVABLE_API_KEY is not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Step 1: Perplexity web search for real-time RIA data ──
    const searchTypeDesc =
      type === "firm" ? "RIA firms / registered investment adviser firms"
        : type === "individual" ? "individual financial advisors / investment adviser representatives"
        : "RIA firms and individual financial advisors";

    const isCRD = /^\d+$/.test(trimmed);
    const searchQuery = isCRD
      ? `SEC IAPD CRD number ${trimmed} investment adviser`
      : `${trimmed} ${searchTypeDesc} SEC registered investment adviser`;

    console.log("Perplexity search:", searchQuery);

    const perplexityRes = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PERPLEXITY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sonar",
        messages: [
          {
            role: "system",
            content: `You are a financial data researcher. When given a search query about RIA firms or financial advisors, provide detailed factual information including: firm name, CRD number, SEC registration status, AUM (assets under management), location (city, state), number of accounts, website, and any key people. Focus on SEC IAPD data and official regulatory filings. Be factual and specific — include numbers and identifiers.`,
          },
          {
            role: "user",
            content: searchQuery,
          },
        ],
        max_tokens: 1500,
        temperature: 0.1,
        search_domain_filter: [
          "adviserinfo.sec.gov",
          "brokercheck.finra.org",
          "sec.gov",
        ],
      }),
    });

    if (!perplexityRes.ok) {
      const errText = await perplexityRes.text();
      console.error(`Perplexity error [${perplexityRes.status}]:`, errText);
      throw new Error(`Perplexity search failed: ${perplexityRes.status}`);
    }

    const perplexityData = await perplexityRes.json();
    const searchContent = perplexityData.choices?.[0]?.message?.content || "";
    const citations = perplexityData.citations || [];

    console.log("Perplexity returned", searchContent.length, "chars,", citations.length, "citations");

    // ── Step 2: Use Lovable AI to extract structured results ──
    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You extract structured data from web search results about SEC-registered investment advisers. Parse the search results and return structured records using the provided tool. Be accurate — only include data points that are clearly stated in the search results. For CRD numbers, only include them if explicitly mentioned. For AUM, use the format "$X.XB" or "$XXXM".`,
          },
          {
            role: "user",
            content: `Original query: "${trimmed}"\nSearch type: ${type}\n\nSearch results:\n${searchContent}\n\nCitations:\n${citations.map((c: string, i: number) => `[${i + 1}] ${c}`).join("\n")}`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "return_ria_results",
              description: "Return structured RIA search results",
              parameters: {
                type: "object",
                properties: {
                  ai_summary: {
                    type: "string",
                    description: "2-3 sentence actionable summary for an investment sales team. Highlight key facts: AUM, registration status, notable details.",
                  },
                  results: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        type: { type: "string", enum: ["firm", "individual"] },
                        name: { type: "string", description: "Official legal name" },
                        crd: { type: "string", description: "CRD number if found in results, empty string if not" },
                        city: { type: "string" },
                        state: { type: "string", description: "2-letter state code" },
                        status: { type: "string", description: "SEC Registered, State Registered, Dual Registered, etc." },
                        aum: { type: "string", description: "AUM like $500M or $1.2B, null if unknown" },
                        num_accounts: { type: "number", description: "Number of client accounts, null if unknown" },
                        website: { type: "string", description: "Website URL, null if unknown" },
                        firm_name: { type: "string", description: "For individuals only: the firm they work at" },
                        firm_crd: { type: "string", description: "For individuals only: their firm's CRD" },
                        key_people: {
                          type: "array",
                          items: { type: "string" },
                          description: "Notable people at the firm (CEO, CIO, etc.), empty array if unknown",
                        },
                        description: { type: "string", description: "One sentence about the firm/person" },
                      },
                      required: ["type", "name"],
                    },
                  },
                },
                required: ["ai_summary", "results"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "return_ria_results" } },
        max_tokens: 3000,
        temperature: 0.2,
      }),
    });

    if (!aiRes.ok) {
      const status = aiRes.status;
      if (status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded, please try again shortly" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Add credits in workspace settings." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI extraction failed: ${status}`);
    }

    const aiData = await aiRes.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      throw new Error("No structured response from AI");
    }

    const parsed = JSON.parse(toolCall.function.arguments);

    // Enrich with SEC filing URLs
    const results = (parsed.results || []).map((r: any) => ({
      ...r,
      crd: r.crd || "",
      city: r.city || "",
      state: r.state || "",
      status: r.status || "",
      key_people: r.key_people || [],
      description: r.description || "",
      sec_filing_url: r.crd
        ? r.type === "firm"
          ? `https://adviserinfo.sec.gov/firm/summary/${r.crd}`
          : `https://adviserinfo.sec.gov/individual/summary/${r.crd}`
        : null,
    }));

    return new Response(
      JSON.stringify({
        query: trimmed,
        total: results.length,
        results,
        ai_summary: parsed.ai_summary || null,
        citations,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("search-ria error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
