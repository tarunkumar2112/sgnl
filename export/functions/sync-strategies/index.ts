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
    const prismBaseUrl = "https://xssqzklmdloasbwulnws.supabase.co";

    // Call Prism's public export-strategies endpoint (no auth needed)
    const exportUrl = `${prismBaseUrl}/functions/v1/export-strategies`;
    console.log(`Fetching from Prism: ${exportUrl}`);

    const exportRes = await fetch(exportUrl, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!exportRes.ok) {
      const errText = await exportRes.text();
      throw new Error(`Prism export-strategies failed [${exportRes.status}]: ${errText}`);
    }

    const prismData = await exportRes.json();
    const prismFunds = prismData.fund_reports || [];
    const prismPortfolios = prismData.model_portfolios || [];

    console.log(`Received ${prismFunds.length} funds, ${prismPortfolios.length} portfolios from Prism`);

    // CRM client
    const crmClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // ── 1. Sync Fund Reports ──
    const { data: crmFunds } = await crmClient.from("fund_reports").select("slug");
    const existingFundSlugs = new Set((crmFunds || []).map((f: any) => f.slug));

    let fundsCreated = 0, fundsUpdated = 0;

    for (const pf of prismFunds) {
      const payload: Record<string, any> = { slug: pf.slug, display_name: pf.display_name };
      if (pf.subtitle !== null && pf.subtitle !== undefined) payload.subtitle = pf.subtitle;
      if (pf.status !== null && pf.status !== undefined) payload.status = pf.status;
      if (pf.strategy_aum !== null && pf.strategy_aum !== undefined) payload.strategy_aum = pf.strategy_aum;
      if (pf.inception !== null && pf.inception !== undefined) payload.inception = pf.inception;
      if (pf.minimum !== null && pf.minimum !== undefined) payload.minimum = pf.minimum;
      if (pf.annualized_itd !== null && pf.annualized_itd !== undefined) payload.annualized_itd = pf.annualized_itd;
      if (pf.audio_url !== null && pf.audio_url !== undefined) payload.audio_url = pf.audio_url;
      if (pf.audio_duration !== null && pf.audio_duration !== undefined) payload.audio_duration = pf.audio_duration;

      if (existingFundSlugs.has(pf.slug)) {
        const { error } = await crmClient.from("fund_reports").update(payload).eq("slug", pf.slug);
        if (!error) fundsUpdated++;
        else console.error(`Fund update failed ${pf.slug}: ${error.message}`);
      } else {
        const { error } = await crmClient.from("fund_reports").insert(payload);
        if (!error) fundsCreated++;
        else console.error(`Fund insert failed ${pf.slug}: ${error.message}`);
      }
    }

    // ── 2. Sync Model Portfolios + Allocations ──
    const { data: crmPortfolios } = await crmClient.from("model_portfolios").select("id, slug");
    const existingPortSlugs = new Map((crmPortfolios || []).map((p: any) => [p.slug, p.id]));

    let portsCreated = 0, portsUpdated = 0;

    for (const pp of prismPortfolios) {
      const payload: Record<string, any> = {
        slug: pp.slug, name: pp.name, description: pp.description,
        portfolio_fit: pp.portfolio_fit, risk_level: pp.risk_level,
        target_return: pp.target_return, icon_key: pp.icon_key,
        display_order: pp.display_order, status: pp.status,
      };
      if (pp.pdf_url !== null && pp.pdf_url !== undefined) payload.pdf_url = pp.pdf_url;

      let crmPortfolioId: string;

      if (existingPortSlugs.has(pp.slug)) {
        crmPortfolioId = existingPortSlugs.get(pp.slug)!;
        const { error } = await crmClient.from("model_portfolios").update(payload).eq("slug", pp.slug);
        if (!error) portsUpdated++;
        else console.error(`Portfolio update failed ${pp.slug}: ${error.message}`);
      } else {
        const { data: inserted, error } = await crmClient.from("model_portfolios").insert(payload).select("id").single();
        if (!error && inserted) { portsCreated++; crmPortfolioId = inserted.id; }
        else { console.error(`Portfolio insert failed ${pp.slug}: ${error?.message}`); continue; }
      }

      // Sync allocations from the nested data
      const allocations = pp.allocations || [];
      if (allocations.length > 0) {
        await crmClient.from("model_portfolio_allocations").delete().eq("model_portfolio_id", crmPortfolioId!);

        const allocPayloads = allocations.map((a: any) => ({
          model_portfolio_id: crmPortfolioId!,
          fund_name: a.fund_name,
          strategy_slug: a.strategy_slug,
          allocation_pct: a.allocation_pct,
          target_return: a.target_return,
          category: a.category,
          display_order: a.display_order,
        }));

        const { error: allocErr } = await crmClient.from("model_portfolio_allocations").insert(allocPayloads);
        if (allocErr) console.error(`Alloc insert failed for ${pp.slug}: ${allocErr.message}`);
      }
    }

    return new Response(
      JSON.stringify({
        message: "Synced from Prism",
        funds: { created: fundsCreated, updated: fundsUpdated, total: prismFunds.length },
        portfolios: { created: portsCreated, updated: portsUpdated, total: prismPortfolios.length },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("sync-strategies error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
