import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Helper: parse AUM string like "$1.2B" or "$500M" to number
function parseAum(aumStr: string | null | undefined): number | null {
  if (!aumStr) return null;
  const cleaned = aumStr.replace(/[^0-9.BMKbmk]/g, "");
  const num = parseFloat(cleaned);
  if (isNaN(num)) return null;
  if (aumStr.toLowerCase().includes("b")) return num * 1_000_000_000;
  if (aumStr.toLowerCase().includes("m")) return num * 1_000_000;
  if (aumStr.toLowerCase().includes("k")) return num * 1_000;
  return num;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { firmId, firmName, firmDomain, firmCrd } = await req.json();

    if (!firmId || (!firmName && !firmDomain)) {
      return new Response(
        JSON.stringify({ success: false, error: "firmId and either firmName or firmDomain required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
    const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    const merged: Record<string, unknown> = {};
    const sources: string[] = [];

    // ── Source 1: Apollo Organization Enrich ──
    if (APOLLO_API_KEY) {
      try {
        console.log("Apollo: enriching org", firmName || firmDomain);
        const apolloBody: Record<string, unknown> = {};
        if (firmDomain) apolloBody.domain = firmDomain;
        else apolloBody.name = firmName;

        const apolloRes = await fetch("https://api.apollo.io/v1/organizations/enrich", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Api-Key": APOLLO_API_KEY },
          body: JSON.stringify(apolloBody),
        });

        if (apolloRes.ok) {
          const { organization: org } = await apolloRes.json();
          if (org) {
            if (org.website_url) merged.website = org.website_url;
            if (org.industry) merged.industry = org.industry;
            if (org.short_description) merged.description = org.short_description;
            if (org.estimated_num_employees) merged.employee_count = org.estimated_num_employees;
            if (org.linkedin_url) merged.linkedin_url = org.linkedin_url;
            if (org.city && !merged.city) merged.city = org.city;
            if (org.state && !merged.state) merged.state = org.state;
            sources.push("apollo");
          }
        } else {
          console.error("Apollo error:", apolloRes.status, await apolloRes.text());
        }
      } catch (e) {
        console.error("Apollo fetch failed:", e);
      }
    }

    // ── Source 2: Firecrawl Website Scrape ──
    const websiteUrl = (merged.website as string) || (firmDomain ? `https://${firmDomain}` : null);
    if (FIRECRAWL_API_KEY && websiteUrl) {
      try {
        console.log("Firecrawl: scraping", websiteUrl);
        const fcRes = await fetch("https://api.firecrawl.dev/v1/scrape", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            url: websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`,
            formats: [{ type: "json", prompt: "Extract: company description, services offered, AUM if mentioned, office locations, leadership team names and titles, custodian/broker-dealer relationships, investment philosophy. Return as structured JSON." }],
            onlyMainContent: true,
          }),
        });

        if (fcRes.ok) {
          const fcData = await fcRes.json();
          const extracted = fcData.data?.json || fcData.json;
          if (extracted) {
            // Only fill gaps — don't overwrite Apollo data
            if (!merged.description && extracted.company_description) merged.description = extracted.company_description;
            if (extracted.custodian && !merged.custodian) merged.custodian = extracted.custodian;
            // Store raw scraped data for reference
            merged._firecrawl_data = extracted;
            sources.push("firecrawl");
          }
        } else {
          console.error("Firecrawl error:", fcRes.status);
        }
      } catch (e) {
        console.error("Firecrawl fetch failed:", e);
      }
    }

    // ── Source 3: Perplexity SEC/RIA Search ──
    if (PERPLEXITY_API_KEY && LOVABLE_API_KEY && (firmCrd || firmName)) {
      try {
        const searchQuery = firmCrd
          ? `SEC IAPD CRD number ${firmCrd} investment adviser AUM assets`
          : `"${firmName}" SEC registered investment adviser AUM assets under management`;

        console.log("Perplexity: searching", searchQuery);
        const ppxRes = await fetch("https://api.perplexity.ai/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${PERPLEXITY_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "sonar",
            messages: [
              { role: "system", content: "You are a financial data researcher. Provide factual SEC/IAPD data about this RIA firm: AUM, number of accounts, registration status, custodian, key personnel." },
              { role: "user", content: searchQuery },
            ],
            max_tokens: 800,
            temperature: 0.1,
            search_domain_filter: ["adviserinfo.sec.gov", "brokercheck.finra.org", "sec.gov"],
          }),
        });

        if (ppxRes.ok) {
          const ppxData = await ppxRes.json();
          const searchContent = ppxData.choices?.[0]?.message?.content || "";

          // Use AI to extract structured data from search results
          const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${LOVABLE_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-2.5-flash",
              messages: [
                { role: "system", content: "Extract structured data from SEC/IAPD search results. Return JSON with the provided tool." },
                { role: "user", content: `Firm: ${firmName}\nCRD: ${firmCrd || 'unknown'}\n\nSearch results:\n${searchContent}` },
              ],
              tools: [{
                type: "function",
                function: {
                  name: "return_firm_data",
                  description: "Return structured firm data from SEC results",
                  parameters: {
                    type: "object",
                    properties: {
                      aum: { type: "string", description: "AUM like $500M or $1.2B" },
                      num_accounts: { type: "number", description: "Number of client accounts" },
                      registration_status: { type: "string", description: "SEC Registered, State Registered, etc." },
                      custodian: { type: "string", description: "Primary custodian/broker-dealer" },
                      crd: { type: "string", description: "CRD number if found" },
                    },
                    required: [],
                  },
                },
              }],
              tool_choice: { type: "function", function: { name: "return_firm_data" } },
              max_tokens: 500,
              temperature: 0.1,
            }),
          });

          if (aiRes.ok) {
            const aiData = await aiRes.json();
            const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
            if (toolCall?.function?.arguments) {
              const secData = JSON.parse(toolCall.function.arguments);

              // SEC AUM is authoritative — always prefer it
              const parsedAum = parseAum(secData.aum);
              if (parsedAum && parsedAum > 0) {
                merged.aum = parsedAum;
                merged.aum_display = secData.aum;
              }
              if (secData.custodian) merged.custodian = secData.custodian;
              if (secData.crd && !firmCrd) merged.crd = secData.crd;
              sources.push("sec");
            }
          }
        } else {
          console.error("Perplexity error:", ppxRes.status);
        }
      } catch (e) {
        console.error("Perplexity/AI fetch failed:", e);
      }
    }

    // ── Persist merged data ──
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Remove internal fields before saving
    const firecrawlData = merged._firecrawl_data;
    delete merged._firecrawl_data;

    if (Object.keys(merged).length === 0) {
      return new Response(
        JSON.stringify({ success: true, sources, message: "No new data found from any source" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { error: updateError } = await supabase
      .from("firms")
      .update(merged)
      .eq("id", firmId);

    if (updateError) {
      throw new Error(`Database update failed: ${updateError.message}`);
    }

    console.log(`Enriched firm ${firmId} from sources: ${sources.join(", ")}`);

    return new Response(
      JSON.stringify({
        success: true,
        sources,
        data: {
          website: merged.website || null,
          industry: merged.industry || null,
          description: merged.description || null,
          employeeCount: merged.employee_count || null,
          linkedinUrl: merged.linkedin_url || null,
          city: merged.city || null,
          state: merged.state || null,
          aum: merged.aum || null,
          aumDisplay: merged.aum_display || null,
          custodian: merged.custodian || null,
          crd: merged.crd || null,
        },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Firm enrichment error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
