// Ask SGNL - Natural language Q&A over CRM data
// Uses Lovable AI Gateway with structured retrieval over historical_context, profiles, firms.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

type Msg = { role: "user" | "assistant" | "system"; content: string };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = (await req.json()) as { messages: Msg[] };
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "messages required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

    // Pull the last user query for retrieval keywords
    const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

    // ---- Retrieval: state + category + ILIKE on names ----
    const lower = lastUser.toLowerCase();

    const STATE_ABBR: Record<string, string> = {
      al:"AL",ak:"AK",az:"AZ",ar:"AR",ca:"CA",co:"CO",ct:"CT",de:"DE",fl:"FL",ga:"GA",
      hi:"HI",id:"ID",il:"IL",in:"IN",ia:"IA",ks:"KS",ky:"KY",la:"LA",me:"ME",md:"MD",
      ma:"MA",mi:"MI",mn:"MN",ms:"MS",mo:"MO",mt:"MT",ne:"NE",nv:"NV",nh:"NH",nj:"NJ",
      nm:"NM",ny:"NY",nc:"NC",nd:"ND",oh:"OH",ok:"OK",or:"OR",pa:"PA",ri:"RI",sc:"SC",
      sd:"SD",tn:"TN",tx:"TX",ut:"UT",vt:"VT",va:"VA",wa:"WA",wv:"WV",wi:"WI",wy:"WY",dc:"DC",
    };
    const STATE_NAMES: Record<string, string> = {
      alabama:"AL",alaska:"AK",arizona:"AZ",arkansas:"AR",california:"CA",colorado:"CO",
      connecticut:"CT",delaware:"DE",florida:"FL",georgia:"GA",hawaii:"HI",idaho:"ID",
      illinois:"IL",indiana:"IN",iowa:"IA",kansas:"KS",kentucky:"KY",louisiana:"LA",
      maine:"ME",maryland:"MD",massachusetts:"MA",michigan:"MI",minnesota:"MN",
      mississippi:"MS",missouri:"MO",montana:"MT",nebraska:"NE",nevada:"NV",
      "new hampshire":"NH","new jersey":"NJ","new mexico":"NM","new york":"NY",
      "north carolina":"NC","north dakota":"ND",ohio:"OH",oklahoma:"OK",oregon:"OR",
      pennsylvania:"PA","rhode island":"RI","south carolina":"SC","south dakota":"SD",
      tennessee:"TN",texas:"TX",utah:"UT",vermont:"VT",virginia:"VA",washington:"WA",
      "west virginia":"WV",wisconsin:"WI",wyoming:"WY",
    };
    const detected = new Set<string>();
    for (const [n, c] of Object.entries(STATE_NAMES)) if (lower.includes(n)) detected.add(c);
    for (const w of lower.split(/[^a-z]+/)) if (STATE_ABBR[w]) detected.add(STATE_ABBR[w]);
    const stateCodes = [...detected];

    const categoryMap: { match: RegExp; type: string }[] = [
      { match: /family\s*office/, type: "family_office" },
      { match: /service\s*provider/, type: "service_provider" },
      { match: /prospect\s*advisor|\bprospect\b/, type: "prospect_advisor" },
      { match: /wealth\s*advisor|\badvisor|\badviser/, type: "wealth_advisor" },
      { match: /friend\s*of\s*firm/, type: "friend_of_firm" },
    ];
    const contactTypes = categoryMap.filter((c) => c.match.test(lower)).map((c) => c.type);

    const stop = new Set(["the","and","with","when","what","last","contact","email","show","who","where","from","about","advisor","advisors","adviser","advisers","prospect","prospects","family","office","offices","service","provider","providers","firm","firms","based"]);
    const tokens = Array.from(new Set(
      lastUser.replace(/[^\w@.\s-]/g, " ").split(/\s+/)
        .filter((t) => t.length >= 3 && !stop.has(t.toLowerCase()))
        .slice(0, 6),
    ));
    const orFilter = (col: string) => tokens.map((t) => `${col}.ilike.%${t}%`).join(",");

    // Profiles
    let profiles: any[] = [];
    if (stateCodes.length || contactTypes.length || tokens.length) {
      let q = supabase.from("profiles")
        .select("id, full_name, email, job_title, contact_type, city, state, firm_id");
      if (stateCodes.length) q = q.in("state", stateCodes);
      if (contactTypes.length) q = q.in("contact_type", contactTypes);
      if (!stateCodes.length && !contactTypes.length && tokens.length) {
        q = q.or([orFilter("full_name"), orFilter("email")].join(","));
      }
      const { data } = await q.limit(25);
      profiles = data ?? [];
    }

    // Firms
    let firms: any[] = [];
    if (stateCodes.length || tokens.length) {
      let q = supabase.from("firms")
        .select("id, name, city, state, aum_display, status, last_contacted");
      if (stateCodes.length) q = q.in("state", stateCodes);
      else if (tokens.length) q = q.or(orFilter("name"));
      const { data } = await q.limit(25);
      firms = data ?? [];
    }

    const firmIds = firms.map((f) => f.id);
    const profileIds = profiles.map((p) => p.id);
    const emails = profiles.map((p) => p.email).filter(Boolean);

    let history: any[] = [];
    if (profileIds.length || firmIds.length || emails.length) {
      const orParts: string[] = [];
      if (profileIds.length) orParts.push(`profile_id.in.(${profileIds.join(",")})`);
      if (firmIds.length) orParts.push(`firm_id.in.(${firmIds.join(",")})`);
      if (emails.length) orParts.push(`recipient_email.in.(${emails.map((e) => `"${e}"`).join(",")})`);
      const { data: h } = await supabase
        .from("historical_context")
        .select("entry_type, source, subject, body, recipient_name, recipient_email, created_at, profile_id, firm_id")
        .or(orParts.join(","))
        .order("created_at", { ascending: false })
        .limit(25);
      history = h ?? [];
    }

    let deliveries: any[] = [];
    if (emails.length) {
      const { data: d } = await supabase
        .from("fund_update_deliveries")
        .select("recipient_name, recipient_email, status, email_status, opened_at, clicked_at, created_at, open_count, click_count")
        .in("recipient_email", emails)
        .order("created_at", { ascending: false })
        .limit(15);
      deliveries = d ?? [];
    }

    const today = new Date().toISOString().slice(0, 10);
    const ctx = {
      today,
      query_filters: { states: stateCodes, contact_types: contactTypes, tokens },
      profiles,
      firms,
      historical_context: history,
      email_deliveries: deliveries,
    };

    const systemPrompt = `You are Ask SGNL, an analyst inside the Signl CRM. Answer the user's question using ONLY the JSON data in <crm-data>.
Rules:
- Be precise and brief. Lead with the direct answer (a date, name, number).
- For list questions ("advisors in NJ", "family offices in TX"), enumerate matching rows from profiles/firms with name, firm, city/state. Use query_filters to confirm the slice.
- For "last contact" questions, look across historical_context (sort by created_at desc) AND email_deliveries (opened_at, clicked_at). Pick the most recent timestamp and state it as a date + relative ("Mar 14, 2026 — 38 days ago").
- Cite the source row briefly (e.g., "email opened" / "meeting note" / "call logged").
- If the data does not contain the answer, say so plainly. Do not invent contacts, dates, or AUM.
- Format with short markdown: a bold one-line answer, then 1–3 supporting bullets.
- Today is ${today}.

<crm-data>
${JSON.stringify(ctx).slice(0, 24000)}
</crm-data>`;

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        stream: true,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
    });

    if (!upstream.ok) {
      if (upstream.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit reached. Try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (upstream.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in Settings → Workspace → Usage." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await upstream.text();
      console.error("AI gateway error", upstream.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Emit retrieval results as an SSE prelude event, then proxy upstream AI stream.
    const encoder = new TextEncoder();
    const resultsPayload = {
      sgnl_results: profiles.map((p) => ({
        id: p.id,
        name: p.full_name,
        email: p.email,
        job_title: p.job_title,
        contact_type: p.contact_type,
        city: p.city,
        state: p.state,
        firm_id: p.firm_id,
      })).filter((p) => p.email),
    };

    const upstreamReader = upstream.body!.getReader();
    const stream = new ReadableStream({
      async start(controller) {
        controller.enqueue(encoder.encode(`event: sgnl_results\ndata: ${JSON.stringify(resultsPayload)}\n\n`));
        try {
          while (true) {
            const { value, done } = await upstreamReader.read();
            if (done) break;
            controller.enqueue(value);
          }
        } catch (err) {
          console.error("upstream stream error", err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });

  } catch (e) {
    console.error("ask-sgnl error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
