// HNW Personal Intel — Lovable AI narrative + Perplexity grounded recent signals
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { full_name, firm_name, job_title, city, state, linkedin_url } = await req.json();
    if (!full_name) throw new Error("full_name is required");

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const personLabel = `${full_name}${job_title ? `, ${job_title}` : ""}${firm_name ? ` at ${firm_name}` : ""}${city || state ? ` (${[city, state].filter(Boolean).join(", ")})` : ""}`;

    // ── 1. Recent Signals via Perplexity (grounded, last 12 months) ──
    let recentSignals = "";
    let citations: string[] = [];
    if (PERPLEXITY_API_KEY) {
      try {
        const pplx = await fetch("https://api.perplexity.ai/chat/completions", {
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
                content:
                  "You are a wealth intelligence analyst. Identify recent (last 12 months) personal & professional signals about a high-net-worth individual that would matter to a private fund placement agent. Focus on: liquidity events (IPO, acquisition, secondary sale), board changes, philanthropy, real estate transactions, press coverage, public statements on investing. Be concise and factual. If little is found, say so honestly.",
              },
              {
                role: "user",
                content: `Find recent signals about ${personLabel}. Return 3-5 bullet points, each with date if known. No fluff.`,
              },
            ],
            search_recency_filter: "year",
            max_tokens: 600,
          }),
        });
        if (pplx.ok) {
          const j = await pplx.json();
          recentSignals = j.choices?.[0]?.message?.content || "";
          citations = j.citations || [];
        }
      } catch (e) {
        console.error("Perplexity error:", e);
      }
    }

    // ── 2. Vibe Check + Stance + Wealth Posture + KPC Hook via Lovable AI ──
    const aiPrompt = `Person: ${personLabel}
${linkedin_url ? `LinkedIn: ${linkedin_url}\n` : ""}${recentSignals ? `\nRecent grounded signals:\n${recentSignals}\n` : ""}
Generate a JSON object with these exact keys:
- "vibe_check": 3-4 sentence assessment of fit for evergreen private credit / alternative income strategies. Tone: institutional, confident, specific.
- "wealth_posture": 1-2 sentence summary of likely wealth source (operator, inheritor, executive, founder) and current liquidity stage (pre-exit, post-exit, steady-state).
- "stance": 1-2 sentence summary of their public investing posture and what they value.
- "kpc_hook": One paragraph (2-3 sentences) personalized angle for outreach — why now, why SGNL/KPC evergreen private credit, what to lead with. Reference a specific recent signal if available.

Investment context: SGNL/KPC offers evergreen private credit funds with monthly liquidity, single K-1, transparent NAV. Avoid mentioning VC or growth equity.

Return ONLY the JSON object, no markdown fences.`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a wealth intelligence analyst writing for private fund placement agents. Be specific, institutional, and avoid generic statements." },
          { role: "user", content: aiPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit reached. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiRes.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in workspace settings." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await aiRes.text();
      throw new Error(`AI gateway error ${aiRes.status}: ${t}`);
    }

    const aiJson = await aiRes.json();
    const raw = aiJson.choices?.[0]?.message?.content || "{}";
    let parsed: any = {};
    try { parsed = JSON.parse(raw); } catch { parsed = { vibe_check: raw }; }

    return new Response(JSON.stringify({
      vibe_check: parsed.vibe_check || "",
      wealth_posture: parsed.wealth_posture || "",
      stance: parsed.stance || "",
      kpc_hook: parsed.kpc_hook || "",
      recent_signals: recentSignals,
      citations,
      analyzed_at: new Date().toISOString(),
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("analyze-hnw error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
