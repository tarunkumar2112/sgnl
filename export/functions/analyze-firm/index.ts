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
    const { firmId } = await req.json();
    if (!firmId) throw new Error("firmId is required");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");

    if (!FIRECRAWL_API_KEY) throw new Error("FIRECRAWL_API_KEY not configured");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    // Get firm details
    const { data: firm, error: firmErr } = await supabase
      .from("firms")
      .select("id, name, website, description, industry, aum_display, aum, custodian, tier")
      .eq("id", firmId)
      .single();

    if (firmErr || !firm) throw new Error("Firm not found");

    // ── TIER GATE: Only Tier 1 & 2 get the expensive AI treatment ──
    if (firm.tier === 3) {
      return new Response(
        JSON.stringify({ error: "Deep Intelligence is reserved for Tier 1 & 2 firms.", tierGated: true }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── BUDGET CHECK: Configurable daily limit ──
    const { data: limitSetting } = await supabase
      .from("app_settings")
      .select("value")
      .eq("key", "daily_analysis_limit")
      .single();

    const dailyLimit = parseInt(limitSetting?.value || "20", 10);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const { count: todayUsage } = await supabase
      .from("api_logs")
      .select("id", { count: "exact", head: true })
      .gte("created_at", todayStart.toISOString());

    if ((todayUsage || 0) >= dailyLimit) {
      return new Response(
        JSON.stringify({
          error: `Daily AI limit reached (${dailyLimit}). Save some for tomorrow, Worldwide Wes!`,
          budgetExceeded: true,
          used: todayUsage,
          limit: dailyLimit,
        }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const website = firm.website;
    if (!website) throw new Error("Firm has no website to analyze");

    const formattedUrl = website.startsWith("http") ? website : `https://${website}`;
    const domain = formattedUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

    // ── Step 1: Targeted URL scraping ──
    console.log(`Analyzing firm: ${firm.name} (${formattedUrl})`);

    const targetPaths = ["/insights", "/blog", "/team", "/about", "/our-team", "/investment-philosophy", "/research", "/commentary"];
    const targetUrls = targetPaths.map((p) => `https://${domain}${p}`);

    const scrapeUrl = async (url: string): Promise<string> => {
      try {
        const res = await fetch("https://api.firecrawl.dev/v1/scrape", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ url, formats: ["markdown"], onlyMainContent: true }),
        });
        if (res.ok) {
          const d = await res.json();
          return d.data?.markdown || d.markdown || "";
        }
      } catch (e) {
        console.error(`Scrape failed for ${url}:`, e);
      }
      return "";
    };

    // Scrape main page
    const mainContent = await scrapeUrl(formattedUrl);

    // Scrape targeted pages (batch of 4 at a time)
    let targetedContent = "";
    const scrapedUrls: string[] = [];
    for (let i = 0; i < targetUrls.length; i += 4) {
      const batch = targetUrls.slice(i, i + 4);
      const results = await Promise.all(batch.map(scrapeUrl));
      results.forEach((md, idx) => {
        if (md.length > 100) {
          targetedContent += `\n\n--- PAGE: ${batch[idx]} ---\n${md.slice(0, 3000)}`;
          scrapedUrls.push(batch[idx]);
        }
      });
      if (i + 4 < targetUrls.length) await new Promise((r) => setTimeout(r, 500));
    }

    // Also find blog posts via map
    let blogContent = "";
    let blogPostCount = 0;
    try {
      const mapRes = await fetch("https://api.firecrawl.dev/v1/map", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: formattedUrl,
          search: "blog insights commentary market outlook newsletter",
          limit: 20,
        }),
      });

      if (mapRes.ok) {
        const mapData = await mapRes.json();
        const blogUrls = (mapData.links || [])
          .filter((u: string) =>
            /blog|insight|commentary|outlook|newsletter|market-update|research|perspective/i.test(u)
          )
          .filter((u: string) => !scrapedUrls.includes(u))
          .slice(0, 3);

        for (const blogUrl of blogUrls) {
          const md = await scrapeUrl(blogUrl);
          if (md.length > 100) {
            blogContent += `\n\n--- BLOG POST: ${blogUrl} ---\n${md.slice(0, 3000)}`;
            blogPostCount++;
            scrapedUrls.push(blogUrl);
          }
          await new Promise((r) => setTimeout(r, 500));
        }
      }
    } catch (e) {
      console.error("Map failed:", e);
    }

    const allContent = `${mainContent.slice(0, 5000)}\n\n${targetedContent.slice(0, 8000)}\n\n${blogContent.slice(0, 6000)}`;

    // ── Step 2: AI Analysis (Lovable AI) ──
    const systemPrompt = `You are an Institutional Investment Research Analyst for KPC Private Funds. Synthesize raw web data into a high-impact sales briefing.

Identify 'Hooks' connecting KPC's Private Credit and Model Portfolio strategies to the RIA's investment philosophy.

Output Requirements:
1. The Stance: Active vs Passive? Do they use Alternatives (PE, Credit, RE)?
2. Recent Sentiment: Outlook on Interest Rates and Fixed Income from recent content.
3. The KPC Hook: One specific opening line for a phone call referencing their recent content.
4. Red Flags: Mention if they explicitly state "Passive Only" or only use low-cost ETFs/index funds.
5. Investment Committee: Names and titles of key investment decision makers found on team/about pages.
6. Private Credit Mentions: Does the firm mention "private credit", "private lending", "direct lending", or "alternative credit" anywhere?
7. Passive Only Mentions: Does the firm explicitly say they are "passive only", "index only", or exclusively use ETFs?

Tone: Professional, analytical, concise.`;

    const userPrompt = `Firm: ${firm.name}
AUM: ${firm.aum_display || "Unknown"}
Custodian: ${firm.custodian || "Unknown"}
Industry: ${firm.industry || "Financial Services"}

--- SCRAPED CONTENT (${scrapedUrls.length} pages) ---
${allContent}`;

    console.log("Running AI analysis...");

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [{
          type: "function",
          function: {
            name: "return_firm_intel",
            description: "Return structured firm intelligence analysis",
            parameters: {
              type: "object",
              properties: {
                stance: { type: "string", description: "Active vs Passive management stance. 1-2 sentences." },
                uses_alternatives: { type: "boolean", description: "Whether the firm currently uses alternative investments" },
                recent_sentiment: { type: "string", description: "Outlook on interest rates and fixed income. 2-3 sentences." },
                kpc_hook: { type: "string", description: "One specific opening line for a phone call referencing their content." },
                red_flags: { type: "string", description: "Red flags like only using index funds. Say 'None identified' if none." },
                investment_committee: { type: "string", description: "Names and titles of key investment decision makers. Say 'Not found' if none." },
                mentions_private_credit: { type: "boolean", description: "True if firm mentions private credit, direct lending, or alternative credit." },
                mentions_passive_only: { type: "boolean", description: "True if firm explicitly states passive-only or index-only approach." },
              },
              required: ["stance", "uses_alternatives", "recent_sentiment", "kpc_hook", "red_flags", "investment_committee", "mentions_private_credit", "mentions_passive_only"],
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "return_firm_intel" } },
        max_tokens: 1500,
        temperature: 0.2,
      }),
    });

    if (!aiRes.ok) {
      if (aiRes.status === 429) throw new Error("Rate limited — try again in a moment");
      if (aiRes.status === 402) throw new Error("AI credits exhausted — add funds in Settings");
      throw new Error(`AI analysis failed: ${aiRes.status}`);
    }

    const aiData = await aiRes.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall?.function?.arguments) throw new Error("AI did not return structured analysis");

    const intel = JSON.parse(toolCall.function.arguments);

    // ── Step 3: Perplexity "Vibe Check" (if available) ──
    let perplexitySummary = "";
    if (PERPLEXITY_API_KEY) {
      try {
        console.log("Running Perplexity vibe check...");
        const pplxRes = await fetch("https://api.perplexity.ai/chat/completions", {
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
                content: "You are a senior investment research analyst. Provide a concise 3-4 sentence 'vibe check' on this RIA firm for a private fund wholesaler. Focus on: their investment philosophy, any recent news, whether they'd be receptive to alternative investments like private credit."
              },
              {
                role: "user",
                content: `Give me a quick vibe check on "${firm.name}" (${firm.aum_display || "unknown AUM"}, based in ${firm.custodian || "unknown"}). Their website is ${formattedUrl}. Are they a good fit for private credit and alternative investment strategies?`
              }
            ],
            max_tokens: 300,
            temperature: 0.2,
          }),
        });

        if (pplxRes.ok) {
          const pplxData = await pplxRes.json();
          perplexitySummary = pplxData.choices?.[0]?.message?.content || "";
          console.log("Perplexity vibe check complete");
        } else {
          console.error("Perplexity error:", pplxRes.status);
        }
      } catch (e) {
        console.error("Perplexity failed:", e);
      }
    }

    // ── Step 4: Calculate Elite Lead Score ──
    let leadScore = 0;
    if (intel.mentions_private_credit) leadScore += 20;
    if (firm.aum && firm.aum > 1_000_000_000) leadScore += 30;
    if (intel.uses_alternatives) leadScore += 10;
    if (blogPostCount > 0 || targetedContent.length > 500) leadScore += 15;
    if (intel.investment_committee && intel.investment_committee !== "Not found") leadScore += 10;
    if (perplexitySummary && !perplexitySummary.toLowerCase().includes("not a good fit") && !perplexitySummary.toLowerCase().includes("unlikely")) leadScore += 15;
    if (intel.mentions_passive_only) leadScore -= 50;
    leadScore = Math.max(0, Math.min(100, leadScore));

    // ── Step 5: Upsert to firm_intel ──
    const { error: upsertError } = await supabase
      .from("firm_intel")
      .upsert({
        firm_id: firmId,
        stance: intel.stance,
        uses_alternatives: intel.uses_alternatives,
        recent_sentiment: intel.recent_sentiment,
        kpc_hook: intel.kpc_hook,
        red_flags: intel.red_flags,
        investment_committee: intel.investment_committee,
        mentions_private_credit: intel.mentions_private_credit,
        mentions_passive_only: intel.mentions_passive_only,
        blog_posts_analyzed: blogPostCount,
        lead_score: leadScore,
        perplexity_summary: perplexitySummary || null,
        target_urls_scraped: scrapedUrls,
        analyzed_at: new Date().toISOString(),
        raw_analysis: JSON.stringify(intel),
      }, { onConflict: "firm_id" });

    if (upsertError) throw upsertError;

    // ── Step 6: Log API usage ──
    await supabase.from("api_logs").insert({
      action: "analyze-firm",
      firm_id: firmId,
    });

    console.log(`✓ Analysis complete for ${firm.name} (Score: ${leadScore})`);

    return new Response(
      JSON.stringify({ success: true, intel, leadScore, perplexitySummary, blogPostCount }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("analyze-firm error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
