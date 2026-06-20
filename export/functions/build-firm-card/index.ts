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

    const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
    const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!APOLLO_API_KEY) throw new Error("APOLLO_API_KEY not configured");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    // ── Get firm details + budget check in parallel ──
    const [firmResult, limitResult] = await Promise.all([
      supabase.from("firms")
        .select("id, name, website, description, industry, aum_display, aum, custodian, tier, crd")
        .eq("id", firmId).single(),
      supabase.from("app_settings").select("value").eq("key", "daily_analysis_limit").single(),
    ]);

    if (firmResult.error || !firmResult.data) throw new Error("Firm not found");
    const firm = firmResult.data;

    if (firm.tier === 3) {
      return new Response(
        JSON.stringify({ error: "Complete Firm Card is reserved for Tier 1 & 2 firms.", tierGated: true }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const dailyLimit = parseInt(limitResult.data?.value || "200", 10);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const { count: todayUsage } = await supabase
      .from("api_logs").select("id", { count: "exact", head: true })
      .eq("action", "build-firm-card")
      .gte("created_at", todayStart.toISOString());
    if ((todayUsage || 0) >= dailyLimit) {
      return new Response(
        JSON.stringify({ error: `Daily AI limit reached (${dailyLimit}).`, budgetExceeded: true }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Resolve website from email domains if missing ──
    let website = firm.website;
    if (!website) {
      const { data: advisors } = await supabase
        .from("profiles").select("email").eq("firm_id", firmId).not("email", "is", null);
      if (advisors && advisors.length > 0) {
        const domains = [...new Set(
          advisors.map((a) => a.email.split("@")[1]?.toLowerCase())
            .filter((d) => d && !["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "aol.com", "icloud.com"].includes(d))
        )];
        if (domains.length > 0) {
          website = `https://${domains[0]}`;
          await supabase.from("firms").update({ website }).eq("id", firmId);
        }
      }
    }

    const formattedUrl = website ? (website.startsWith("http") ? website : `https://${website}`) : null;
    const domain = formattedUrl?.replace(/^https?:\/\//, "").replace(/\/$/, "") || null;

    console.log(`Building firm card: ${firm.name} (${formattedUrl || "no website"})`);

    // ── Run Apollo, Firecrawl, and Perplexity in PARALLEL ──
    const apolloHeaders = { "Content-Type": "application/json", "X-Api-Key": APOLLO_API_KEY };

    // Apollo org search
    const apolloOrgPromise = (async () => {
      try {
        const res = await fetch("https://api.apollo.io/api/v1/mixed_companies/search", {
          method: "POST", headers: apolloHeaders,
          body: JSON.stringify({
            q_organization_domains: domain ? [domain] : undefined,
            q_organization_name: domain ? undefined : firm.name,
            page: 1, per_page: 1,
          }),
        });
        if (res.ok) {
          const d = await res.json();
          return d.organizations?.[0] || d.accounts?.[0] || null;
        }
        await res.text();
        return null;
      } catch (e) { console.error("Apollo org failed:", e); return null; }
    })();

    // Apollo people search
    const apolloPeoplePromise = (async () => {
      const searchDomain = domain;
      if (!searchDomain) return [];
      try {
        const res = await fetch("https://api.apollo.io/api/v1/mixed_people/search", {
          method: "POST", headers: apolloHeaders,
          body: JSON.stringify({
            q_organization_domains: [searchDomain],
            person_seniorities: ["owner", "founder", "c_suite", "partner", "vp", "director"],
            page: 1, per_page: 10,
          }),
        });
        if (res.ok) { const d = await res.json(); return d.people || []; }
        await res.text();
        return [];
      } catch (e) { console.error("Apollo people failed:", e); return []; }
    })();

    // Firecrawl — scrape only 2 paths max (team + main) in parallel
    const firecrawlPromise = (async () => {
      if (!FIRECRAWL_API_KEY || !domain) return "";
      const paths = ["/team", "/about"];
      const fcHeaders = { Authorization: `Bearer ${FIRECRAWL_API_KEY}`, "Content-Type": "application/json" };

      const results = await Promise.allSettled([
        ...paths.map(async (path) => {
          const res = await fetch("https://api.firecrawl.dev/v1/scrape", {
            method: "POST", headers: fcHeaders,
            body: JSON.stringify({ url: `https://${domain}${path}`, formats: ["markdown"], onlyMainContent: true }),
          });
          if (!res.ok) { await res.text(); return ""; }
          const d = await res.json();
          const md = d.data?.markdown || d.markdown || "";
          return md.length > 200 ? `\n--- ${path} ---\n${md.slice(0, 4000)}` : "";
        }),
        (async () => {
          const res = await fetch("https://api.firecrawl.dev/v1/scrape", {
            method: "POST", headers: fcHeaders,
            body: JSON.stringify({ url: formattedUrl!, formats: ["markdown"], onlyMainContent: true }),
          });
          if (!res.ok) { await res.text(); return ""; }
          const d = await res.json();
          const md = d.data?.markdown || d.markdown || "";
          return md.length > 100 ? `\n--- MAIN ---\n${md.slice(0, 3000)}` : "";
        })(),
      ]);

      return results
        .filter((r): r is PromiseFulfilledResult<string> => r.status === "fulfilled")
        .map((r) => r.value)
        .join("");
    })();

    // Perplexity SEC lookup
    const perplexityPromise = (async () => {
      if (!PERPLEXITY_API_KEY) return "";
      try {
        const crdQuery = firm.crd ? `CRD ${firm.crd}` : firm.name;
        const res = await fetch("https://api.perplexity.ai/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${PERPLEXITY_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "sonar",
            messages: [
              { role: "system", content: "You are an SEC regulatory data researcher. Provide factual Form ADV data: exact AUM, number of accounts, registration status, CRD number, disciplinary history, business type, and custody arrangements." },
              { role: "user", content: `Look up the SEC Form ADV filing for "${crdQuery}" (${firm.name}). What is their exact AUM, number of client accounts, SEC registration status, CRD number, and any disciplinary disclosures?` },
            ],
            max_tokens: 800, temperature: 0.1,
            search_domain_filter: ["adviserinfo.sec.gov", "sec.gov", "brokercheck.finra.org"],
          }),
        });
        if (res.ok) {
          const d = await res.json();
          return d.choices?.[0]?.message?.content || "";
        }
        await res.text();
        return "";
      } catch (e) { console.error("Perplexity failed:", e); return ""; }
    })();

    // Wait for all data sources at once
    const [apolloOrg, apolloPeople, teamPageContent, secData] = await Promise.all([
      apolloOrgPromise, apolloPeoplePromise, firecrawlPromise, perplexityPromise,
    ]);

    console.log(`Data gathered: Apollo org=${!!apolloOrg}, people=${apolloPeople.length}, firecrawl=${teamPageContent.length}c, sec=${secData.length}c`);

    // ── AI Synthesis ──
    const apolloPeopleStr = apolloPeople.length > 0
      ? apolloPeople.map((p: any) =>
          `- ${p.first_name} ${p.last_name} | ${p.title || "?"} | ${p.email || "no email"} | ${p.linkedin_url || "no LI"} | Seniority: ${p.seniority || "?"}`
        ).join("\n")
      : "No executives found via Apollo.";

    const apolloOrgStr = apolloOrg
      ? `Industry: ${(apolloOrg as any).industry || "?"}, Employees: ${(apolloOrg as any).estimated_num_employees || "?"}, Founded: ${(apolloOrg as any).founded_year || "?"}, LinkedIn: ${(apolloOrg as any).linkedin_url || "?"}, Domain: ${(apolloOrg as any).primary_domain || "?"}`
      : "No org data from Apollo.";

    const prompt = `Firm: ${firm.name}
AUM: ${firm.aum_display || "Unknown"}
Custodian: ${firm.custodian || "Unknown"}
CRD: ${firm.crd || "Unknown"}

--- APOLLO ORG DATA ---
${apolloOrgStr}

--- APOLLO EXECUTIVES (${apolloPeople.length} found) ---
${apolloPeopleStr}

--- SEC / FORM ADV DATA ---
${secData || "No SEC data available."}

--- WEBSITE CONTENT (team pages + main) ---
${teamPageContent.slice(0, 10000) || "No website content scraped."}`;

    const aiPayload = {
      model: "google/gemini-2.5-flash",
      messages: [
        {
          role: "system",
          content: `You are an Institutional Investment Research Analyst for KPC Private Funds. Synthesize ALL provided data sources (Apollo, SEC filings, website content) into a comprehensive firm intelligence card.

Output Requirements:
1. stance: Active vs Passive management approach. 1-2 sentences.
2. uses_alternatives: Boolean — do they use PE, private credit, RE, hedge funds?
3. recent_sentiment: Their market outlook from website content. 2-3 sentences.
4. kpc_hook: ONE specific call opener referencing their content or strategy.
5. red_flags: "None identified" if none. Otherwise mention passive-only, regulatory issues, etc.
6. investment_committee: Names + titles of key decision makers from ALL sources (Apollo + website).
7. mentions_private_credit: Boolean.
8. mentions_passive_only: Boolean.
9. sec_registration_status: "SEC Registered", "State Registered", "Dual", or "Unknown".
10. sec_crd: CRD number if found, empty string otherwise.
11. sec_num_accounts: Number of client accounts if found, 0 otherwise.
12. perplexity_summary: 3-4 sentence "vibe check" on this firm's fit for private credit strategies.

Be factual. Use data from ALL sources — merge Apollo people + website team data for the most complete picture.`
        },
        { role: "user", content: prompt },
      ],
      tools: [{
        type: "function",
        function: {
          name: "return_firm_card",
          description: "Return the complete synthesized firm intelligence card",
          parameters: {
            type: "object",
            properties: {
              stance: { type: "string" },
              uses_alternatives: { type: "boolean" },
              recent_sentiment: { type: "string" },
              kpc_hook: { type: "string" },
              red_flags: { type: "string" },
              investment_committee: { type: "string" },
              mentions_private_credit: { type: "boolean" },
              mentions_passive_only: { type: "boolean" },
              sec_registration_status: { type: "string" },
              sec_crd: { type: "string" },
              sec_num_accounts: { type: "number" },
              perplexity_summary: { type: "string" },
            },
            required: [
              "stance", "uses_alternatives", "recent_sentiment", "kpc_hook",
              "red_flags", "investment_committee", "mentions_private_credit",
              "mentions_passive_only", "sec_registration_status", "sec_crd",
              "sec_num_accounts", "perplexity_summary"
            ],
          },
        },
      }],
      tool_choice: { type: "function", function: { name: "return_firm_card" } },
      max_tokens: 2000,
      temperature: 0.2,
    };

    let aiRes: Response | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify(aiPayload),
      });
      if (aiRes.ok || aiRes.status < 500) break;
      console.warn(`AI attempt ${attempt + 1} failed with ${aiRes.status}`);
      await new Promise((r) => setTimeout(r, 2000));
    }

    if (!aiRes || !aiRes.ok) {
      const status = aiRes?.status || 0;
      if (status === 429) throw new Error("Rate limited — try again in a moment");
      if (status === 402) throw new Error("AI credits exhausted");
      throw new Error(`AI synthesis failed: ${status}`);
    }

    const aiData = await aiRes.json();
    let intel: any;
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall?.function?.arguments) {
      intel = typeof toolCall.function.arguments === "string"
        ? JSON.parse(toolCall.function.arguments)
        : toolCall.function.arguments;
    } else {
      const content = aiData.choices?.[0]?.message?.content || "";
      const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonStr = codeBlockMatch ? codeBlockMatch[1].trim() : content;
      const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        intel = JSON.parse(jsonMatch[0]);
      } else {
        intel = {
          stance: content.slice(0, 200) || "Unable to determine",
          uses_alternatives: false, recent_sentiment: "Analysis unavailable",
          kpc_hook: "Follow up to learn more about their investment approach",
          red_flags: "AI analysis incomplete — manual review recommended",
          investment_committee: "Not identified",
          mentions_private_credit: false, mentions_passive_only: false,
          sec_registration_status: "Unknown", sec_crd: firm.crd || "",
          sec_num_accounts: 0,
          perplexity_summary: "AI structured output failed. Manual review needed.",
        };
      }
    }

    // ── Lead Score ──
    let leadScore = 0;
    if (intel.mentions_private_credit) leadScore += 20;
    if (firm.aum && firm.aum > 1_000_000_000) leadScore += 30;
    if (intel.uses_alternatives) leadScore += 10;
    if (teamPageContent.length > 500) leadScore += 15;
    if (apolloPeople.length > 0) leadScore += 10;
    if (intel.perplexity_summary && !intel.perplexity_summary.toLowerCase().includes("not a good fit")) leadScore += 15;
    if (intel.mentions_passive_only) leadScore -= 50;
    leadScore = Math.max(0, Math.min(100, leadScore));

    // ── Upsert firm_intel + store executives + log in parallel ──
    const upsertPromise = supabase.from("firm_intel").upsert({
      firm_id: firmId, stance: intel.stance, uses_alternatives: intel.uses_alternatives,
      recent_sentiment: intel.recent_sentiment, kpc_hook: intel.kpc_hook,
      red_flags: intel.red_flags, investment_committee: intel.investment_committee,
      mentions_private_credit: intel.mentions_private_credit,
      mentions_passive_only: intel.mentions_passive_only, lead_score: leadScore,
      perplexity_summary: intel.perplexity_summary,
      sec_registration_status: intel.sec_registration_status,
      sec_crd: intel.sec_crd, sec_num_accounts: intel.sec_num_accounts || 0,
      executives_found: apolloPeople.length, blog_posts_analyzed: 0,
      target_urls_scraped: [], analyzed_at: new Date().toISOString(),
      raw_analysis: JSON.stringify(intel),
    }, { onConflict: "firm_id" });

    const execPromise = (async () => {
      if (apolloPeople.length === 0) return;
      await supabase.from("firm_executives").delete().eq("firm_id", firmId);
      const execRows = apolloPeople.map((p: any) => ({
        firm_id: firmId,
        full_name: `${p.first_name || ""} ${p.last_name || ""}`.trim(),
        title: p.title || null, email: p.email || null,
        linkedin_url: p.linkedin_url || null, seniority: p.seniority || null,
        department: p.departments?.[0] || null, photo_url: p.photo_url || null,
        source: "apollo",
      }));
      const { error: execErr } = await supabase.from("firm_executives").insert(execRows);
      if (execErr) console.error("Exec insert error:", execErr);
    })();

    const logPromise = supabase.from("api_logs").insert({ action: "build-firm-card", firm_id: firmId });

    const [upsertResult] = await Promise.all([upsertPromise, execPromise, logPromise]);
    if (upsertResult.error) throw upsertResult.error;

    console.log(`✓ Firm card complete for ${firm.name} (Score: ${leadScore}, Execs: ${apolloPeople.length})`);

    return new Response(
      JSON.stringify({
        success: true, intel, leadScore,
        executivesFound: apolloPeople.length,
        websiteResolved: !!formattedUrl,
        sources: {
          apollo: !!apolloOrg, apolloPeople: apolloPeople.length,
          firecrawl: teamPageContent.length > 0, perplexity: secData.length > 0,
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : (typeof err === "object" && err !== null && "message" in err) ? String((err as any).message) : JSON.stringify(err);
    console.error("build-firm-card error:", msg, err);
    return new Response(
      JSON.stringify({ error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
