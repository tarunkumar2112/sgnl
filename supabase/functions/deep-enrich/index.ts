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
    const { profileId, email, firmWebsite } = await req.json();
    if (!profileId) throw new Error("profileId is required");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
    const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    const updates: Record<string, unknown> = {};
    const sources: string[] = [];
    let apolloData: any = null;

    // ── Source 1: Apollo People Match ──
    if (APOLLO_API_KEY && email) {
      try {
        console.log("Apollo: people match for", email);
        const apolloRes = await fetch("https://api.apollo.io/v1/people/match", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Api-Key": APOLLO_API_KEY },
          body: JSON.stringify({ email }),
        });
        const apolloStatus = apolloRes.status;
        const apolloBody = await apolloRes.text();
        console.log(`Apollo response [${apolloStatus}]: ${apolloBody.substring(0, 500)}`);
        
        if (apolloRes.ok) {
          const data = JSON.parse(apolloBody);
          apolloData = data.person;
          if (apolloData) {
            updates.job_title = apolloData.title || null;
            updates.photo_url = apolloData.photo_url || null;
            updates.linkedin_url = apolloData.linkedin_url || null;
            const city = apolloData.city || "";
            const state = apolloData.state || "";
            const country = apolloData.country || "";
            updates.location = [city, state, country].filter(Boolean).join(", ") || null;
            updates.city = city;
            updates.state = state;
            updates.phone = apolloData.phone_numbers?.[0]?.sanitized_number || null;
            sources.push("apollo");
            console.log(`✓ Apollo matched: ${apolloData.name}, LinkedIn: ${apolloData.linkedin_url}`);
          } else {
            console.log("Apollo: no person match found for this email");
          }
        } else {
          console.error(`Apollo API error [${apolloStatus}]: ${apolloBody.substring(0, 300)}`);
        }
      } catch (e) {
        console.error("Apollo enrichment failed:", e);
      }
    }

    // Determine firm website URL
    let websiteUrl = firmWebsite;
    if (!websiteUrl && apolloData?.organization?.website_url) {
      websiteUrl = apolloData.organization.website_url;
    }
    if (!websiteUrl && apolloData?.organization?.primary_domain) {
      websiteUrl = `https://${apolloData.organization.primary_domain}`;
    }

    // Capture Apollo org data
    if (apolloData?.organization) {
      updates.firm_website = websiteUrl || null;
    }

    // ── Auto-match or create firm from Apollo org data ──
    let resolvedFirmId: string | null = null;

    // Validate Apollo org matches the email domain — prevents linking wrong orgs
    // (e.g. advisor is on a board of directors of an unrelated org)
    let apolloOrgName = apolloData?.organization?.name || "";
    if (apolloOrgName && email) {
      const emailDomain = email.split("@")[1] || "";
      const apolloOrgDomain = apolloData?.organization?.primary_domain || 
                              apolloData?.organization?.website_url?.replace(/https?:\/\/(www\.)?/, "").split("/")[0] || "";
      
      if (emailDomain && apolloOrgDomain) {
        const emailRoot = emailDomain.split(".")[0].toLowerCase();
        const orgRoot = apolloOrgDomain.split(".")[0].toLowerCase();
        if (emailRoot !== orgRoot) {
          console.log(`⚠ Apollo org domain mismatch: email=${emailDomain} vs org=${apolloOrgDomain} — skipping org link, using email domain instead`);
          // Use email domain to derive firm name via Perplexity instead
          apolloOrgName = ""; // Reset so we fall through to email-based lookup below
          // Clear the incorrect website
          updates.firm_website = null;
        }
      }
    }

    // If Apollo org was rejected or missing, try deriving firm from email domain
    if (!apolloOrgName && email) {
      const emailDomain = email.split("@")[1] || "";
      if (emailDomain && emailDomain !== "gmail.com" && emailDomain !== "yahoo.com" && emailDomain !== "outlook.com") {
        if (PERPLEXITY_API_KEY) {
          try {
            console.log(`Perplexity: deriving firm name from email domain ${emailDomain}`);
            const domainRes = await fetch("https://api.perplexity.ai/chat/completions", {
              method: "POST",
              headers: { Authorization: `Bearer ${PERPLEXITY_API_KEY}`, "Content-Type": "application/json" },
              body: JSON.stringify({
                model: "sonar",
                messages: [
                  { role: "system", content: "You are a financial data researcher. Return ONLY a JSON object with: firm_name (string), crd (string), aum_display (string), city (string), state (string 2-letter), website (string). Use empty string if not found." },
                  { role: "user", content: `What is the registered investment advisory firm that operates the website domain "${emailDomain}"? Search SEC EDGAR adviserinfo.sec.gov for this firm.` },
                ],
                max_tokens: 300,
                temperature: 0.1,
              }),
            });
            if (domainRes.ok) {
              const domainData = await domainRes.json();
              const content = domainData.choices?.[0]?.message?.content || "";
              const jsonMatch = content.match(/\{[\s\S]*?\}/);
              if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                if (parsed.firm_name) {
                  apolloOrgName = parsed.firm_name;
                  const orgWebsite = parsed.website || `https://${emailDomain}`;
                  updates.firm_website = orgWebsite;
                  websiteUrl = websiteUrl || orgWebsite;
                  console.log(`✓ Derived firm from email domain: ${apolloOrgName}`);
                }
              }
            }
          } catch (e) {
            console.error("Email domain firm lookup failed:", e);
          }
        }
      }
    }

    if (apolloOrgName) {
      const orgName = apolloOrgName.trim();
      const orgCity = apolloData?.organization?.city || "";
      const orgState = apolloData?.organization?.state || "";

      try {
        // 1) Try case-insensitive match on existing firms
        const { data: matchedFirms } = await supabase
          .from("firms")
          .select("id, name, crd")
          .ilike("name", orgName)
          .limit(1);

        if (matchedFirms && matchedFirms.length > 0) {
          resolvedFirmId = matchedFirms[0].id;
          console.log(`✓ Matched existing firm: ${matchedFirms[0].name} (${resolvedFirmId})`);
        } else {
          // 2) No match — search SEC/FINRA via Perplexity for real CRD
          let realCrd = "";
          let realAum = "";

          if (PERPLEXITY_API_KEY) {
            try {
              console.log(`Perplexity: searching SEC for CRD of "${orgName}"`);
              const secRes = await fetch("https://api.perplexity.ai/chat/completions", {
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
                      content: "You are a financial compliance researcher. Search SEC EDGAR and FINRA BrokerCheck for the given RIA firm. Return ONLY a JSON object with these fields: crd (string, the SEC/FINRA CRD number), aum_display (string, total AUM like '$1.2B'), city (string), state (string, 2-letter). If a field is not found, use an empty string.",
                    },
                    {
                      role: "user",
                      content: `Find SEC registration details for this RIA firm: "${orgName}"${orgCity ? ` located in ${orgCity}, ${orgState}` : ""}. Search SEC EDGAR adviser search at https://www.sec.gov/cgi-bin/browse-edgar and adviserinfo.sec.gov.`,
                    },
                  ],
                  max_tokens: 300,
                  temperature: 0.1,
                }),
              });

              if (secRes.ok) {
                const secData = await secRes.json();
                const content = secData.choices?.[0]?.message?.content || "";
                console.log(`Perplexity SEC response: ${content.substring(0, 300)}`);
                // Try to parse JSON from the response
                const jsonMatch = content.match(/\{[\s\S]*?\}/);
                if (jsonMatch) {
                  try {
                    const parsed = JSON.parse(jsonMatch[0]);
                    realCrd = parsed.crd || "";
                    realAum = parsed.aum_display || "";
                    if (parsed.city && !orgCity) updates.city = parsed.city;
                    if (parsed.state && !orgState) updates.state = parsed.state;
                  } catch (_) {
                    console.error("Failed to parse Perplexity SEC JSON");
                  }
                }
              }
            } catch (e) {
              console.error("Perplexity SEC lookup failed:", e);
            }
          }

          // 3) Create new firm record
          const aumRaw = realAum
            ? (() => {
                const n = parseFloat(realAum.replace(/[^0-9.]/g, ""));
                if (realAum.toUpperCase().includes("B")) return Math.round(n * 1_000_000_000);
                if (realAum.toUpperCase().includes("M")) return Math.round(n * 1_000_000);
                return 0;
              })()
            : 0;

          const { data: newFirm, error: firmInsertError } = await supabase
            .from("firms")
            .insert({
              name: orgName,
              crd: realCrd || "",
              website: websiteUrl || null,
              city: orgCity,
              state: orgState,
              aum: aumRaw,
              aum_display: realAum || "",
              status: "Prospect",
              tier: 2,
            })
            .select("id")
            .single();

          if (firmInsertError) {
            console.error("Failed to create firm:", firmInsertError);
          } else if (newFirm) {
            resolvedFirmId = newFirm.id;
            console.log(`✓ Created new firm: ${orgName} (CRD: ${realCrd || "pending"}) → ${resolvedFirmId}`);

            // ── Auto-trigger analyze-firm pipeline on newly created firm ──
            try {
              const analyzeUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/analyze-firm`;
              console.log(`Triggering analyze-firm for newly created firm: ${resolvedFirmId}`);
              
              // Fire-and-forget: don't await to avoid blocking the enrichment flow
              fetch(analyzeUrl, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
                },
                body: JSON.stringify({ firmId: resolvedFirmId }),
              }).then(async (res) => {
                if (res.ok) {
                  console.log(`✓ analyze-firm triggered for ${resolvedFirmId}`);
                } else {
                  const errText = await res.text();
                  console.error(`analyze-firm failed [${res.status}]: ${errText.substring(0, 200)}`);
                }
              }).catch((e) => {
                console.error("analyze-firm trigger error:", e);
              });
            } catch (e) {
              console.error("Failed to trigger analyze-firm:", e);
            }
          }
        }

        // 4) Link firm_id to this profile
        if (resolvedFirmId) {
          updates.firm_id = resolvedFirmId;
        }
      } catch (e) {
        console.error("Firm match/create failed:", e);
      }
    }

    // ── Source 2: Firecrawl Website Scrape ──
    if (FIRECRAWL_API_KEY && websiteUrl) {
      try {
        console.log("Firecrawl: scraping", websiteUrl);
        const scrapeRes = await fetch("https://api.firecrawl.dev/v1/scrape", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            url: websiteUrl,
            formats: [
              "markdown",
              {
                type: "json",
                schema: {
                  type: "object",
                  properties: {
                    firm_aum: { type: "string", description: "Assets under management (AUM), e.g. '$2.5B'" },
                    investment_strategy: { type: "string", description: "Primary investment strategy or focus areas" },
                    office_address: { type: "string", description: "Office address including city, state, zip" },
                    phone: { type: "string", description: "Main office phone number" },
                    team_members: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          name: { type: "string" },
                          title: { type: "string" },
                          bio: { type: "string" },
                          photo_url: { type: "string" },
                        },
                      },
                      description: "Key team members listed on the website",
                    },
                  },
                },
                prompt: "Extract the firm's AUM, investment strategy, office address, phone number, and team member details from this financial services firm website.",
              },
            ],
            onlyMainContent: true,
          }),
        });

        if (scrapeRes.ok) {
          const scrapeData = await scrapeRes.json();
          const extracted = scrapeData.data?.json || scrapeData.json;

          if (extracted) {
            if (extracted.firm_aum) updates.firm_aum = extracted.firm_aum;
            if (extracted.investment_strategy) updates.firm_strategy = extracted.investment_strategy;
            if (extracted.office_address) updates.office_address = extracted.office_address;
            if (extracted.phone && !updates.phone) updates.phone = extracted.phone;

            // Match the specific contact from team members
            if (extracted.team_members?.length) {
              const { data: profile } = await supabase
                .from("profiles")
                .select("full_name")
                .eq("id", profileId)
                .single();

              if (profile) {
                const contactName = profile.full_name.toLowerCase();
                const match = extracted.team_members.find((tm: any) =>
                  contactName.includes(tm.name?.toLowerCase()) ||
                  tm.name?.toLowerCase().includes(contactName)
                );
                if (match) {
                  if (match.bio) updates.bio = match.bio;
                  if (match.photo_url && !updates.photo_url) updates.photo_url = match.photo_url;
                  if (match.title && !updates.job_title) updates.job_title = match.title;
                }
              }
            }
            sources.push("firecrawl");
          }
        } else {
          console.error("Firecrawl scrape failed:", scrapeRes.status);
        }
      } catch (e) {
        console.error("Firecrawl enrichment failed:", e);
      }

      // Try scraping /team or /about page for bio data
      if (!updates.bio) {
        try {
          const teamUrl = new URL(websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`);
          const teamPaths = ["/team", "/about", "/our-team", "/about-us", "/people"];

          for (const path of teamPaths) {
            teamUrl.pathname = path;
            const teamRes = await fetch("https://api.firecrawl.dev/v1/scrape", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                url: teamUrl.toString(),
                formats: [{
                  type: "json",
                  schema: {
                    type: "object",
                    properties: {
                      team_members: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            name: { type: "string" },
                            title: { type: "string" },
                            bio: { type: "string" },
                            photo_url: { type: "string" },
                          },
                        },
                      },
                    },
                  },
                  prompt: "Extract all team member names, titles, bios, and photo URLs.",
                }],
                onlyMainContent: true,
              }),
            });

            if (teamRes.ok) {
              const teamData = await teamRes.json();
              const teamExtracted = teamData.data?.json || teamData.json;

              if (teamExtracted?.team_members?.length) {
                const { data: profile } = await supabase
                  .from("profiles")
                  .select("full_name")
                  .eq("id", profileId)
                  .single();

                if (profile) {
                  const contactName = profile.full_name.toLowerCase();
                  const match = teamExtracted.team_members.find((tm: any) =>
                    contactName.includes(tm.name?.toLowerCase()) ||
                    tm.name?.toLowerCase().includes(contactName.split(" ")[0])
                  );
                  if (match) {
                    if (match.bio && !updates.bio) updates.bio = match.bio;
                    if (match.photo_url && !updates.photo_url) updates.photo_url = match.photo_url;
                    if (match.title && !updates.job_title) updates.job_title = match.title;
                    break;
                  }
                }
              }
            }
            await new Promise((r) => setTimeout(r, 300));
          }
        } catch (e) {
          console.error("Team page scrape failed:", e);
        }
      }
    }

    // ── Source 3: Perplexity Web Search ──
    if (PERPLEXITY_API_KEY && LOVABLE_API_KEY) {
      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, firm_id")
          .eq("id", profileId)
          .single();

        if (profile) {
          let firmName = "";
          if (profile.firm_id) {
            const { data: firm } = await supabase
              .from("firms")
              .select("name")
              .eq("id", profile.firm_id)
              .single();
            firmName = firm?.name || "";
          }

          // ── 3a: LinkedIn-specific search when Apollo missed it ──
          if (!updates.linkedin_url) {
            try {
              const linkedinQuery = firmName
                ? `site:linkedin.com/in "${profile.full_name}" "${firmName}"`
                : `site:linkedin.com/in "${profile.full_name}" financial advisor`;

              console.log("Perplexity LinkedIn search:", linkedinQuery);
              const liRes = await fetch("https://api.perplexity.ai/chat/completions", {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${PERPLEXITY_API_KEY}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  model: "sonar",
                  messages: [
                    { role: "system", content: "Find the LinkedIn profile URL for this person. Return ONLY the LinkedIn URL (https://www.linkedin.com/in/...) if found, or 'NOT_FOUND' if you cannot find a matching profile. Do not include any other text." },
                    { role: "user", content: linkedinQuery },
                  ],
                  max_tokens: 200,
                  temperature: 0.1,
                }),
              });

              if (liRes.ok) {
                const liData = await liRes.json();
                const liContent = liData.choices?.[0]?.message?.content || "";
                const linkedinMatch = liContent.match(/https?:\/\/(www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+\/?/);
                if (linkedinMatch) {
                  updates.linkedin_url = linkedinMatch[0].replace(/\/$/, "");
                  sources.push("linkedin-search");
                  console.log(`✓ LinkedIn found via Perplexity: ${updates.linkedin_url}`);
                }
              }
            } catch (e) {
              console.error("LinkedIn Perplexity search failed:", e);
            }
          }

          // ── 3b: General bio/professional search ──
          const searchQuery = firmName
            ? `"${profile.full_name}" "${firmName}" financial advisor investment`
            : `"${profile.full_name}" financial advisor registered investment adviser`;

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
                { role: "system", content: "You are a financial data researcher. Find professional background info on this person: their role, firm, AUM they manage, certifications (CFA, CFP, etc.), education, and any SEC/FINRA registrations. Be factual and specific." },
                { role: "user", content: searchQuery },
              ],
              max_tokens: 800,
              temperature: 0.1,
            }),
          });

          if (ppxRes.ok) {
            const ppxData = await ppxRes.json();
            const searchContent = ppxData.choices?.[0]?.message?.content || "";

            if (searchContent.length > 50) {
              const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${LOVABLE_API_KEY}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  model: "google/gemini-2.5-flash",
                  messages: [
                    { role: "system", content: "Extract structured professional data from search results about a financial advisor. Only include data clearly stated in the results." },
                    { role: "user", content: `Person: ${profile.full_name}\nFirm: ${firmName || 'unknown'}\n\nSearch results:\n${searchContent}` },
                  ],
                  tools: [{
                    type: "function",
                    function: {
                      name: "return_advisor_data",
                      description: "Return structured advisor data",
                      parameters: {
                        type: "object",
                        properties: {
                          bio: { type: "string", description: "1-2 sentence professional bio" },
                          certifications: { type: "string", description: "Professional certifications like CFA, CFP, CAIA" },
                          job_title: { type: "string", description: "Current job title" },
                          linkedin_url: { type: "string", description: "LinkedIn profile URL if found" },
                        },
                        required: [],
                      },
                    },
                  }],
                  tool_choice: { type: "function", function: { name: "return_advisor_data" } },
                  max_tokens: 500,
                  temperature: 0.1,
                }),
              });

              if (aiRes.ok) {
                const aiData = await aiRes.json();
                const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
                if (toolCall?.function?.arguments) {
                  const advisorData = JSON.parse(toolCall.function.arguments);
                  if (advisorData.bio && !updates.bio) updates.bio = advisorData.bio;
                  if (advisorData.job_title && !updates.job_title) updates.job_title = advisorData.job_title;
                  if (advisorData.linkedin_url && !updates.linkedin_url) updates.linkedin_url = advisorData.linkedin_url;
                  if (!sources.includes("web")) sources.push("web");
                }
              }
            }
          } else {
            console.error("Perplexity error:", ppxRes.status);
          }
        }
      } catch (e) {
        console.error("Perplexity/AI enrichment failed:", e);
      }
    }

    // ── Save updates ──
    updates.enriched_at = new Date().toISOString();

    const { error: updateError } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", profileId);

    if (updateError) throw updateError;

    console.log(`Enriched profile ${profileId} from sources: ${sources.join(", ")}`);

    return new Response(
      JSON.stringify({ success: true, sources, updates }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("deep-enrich error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
