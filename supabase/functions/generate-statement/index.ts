import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { PDFDocument, rgb, StandardFonts } from "https://esm.sh/pdf-lib@1.17.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const NAVY = rgb(10 / 255, 22 / 255, 40 / 255);
const GOLD = rgb(178 / 255, 142 / 255, 63 / 255);
const DARK_TEXT = rgb(26 / 255, 26 / 255, 26 / 255);
const GRAY_TEXT = rgb(102 / 255, 102 / 255, 102 / 255);
const WHITE = rgb(1, 1, 1);
const LIGHT_BG = rgb(248 / 255, 248 / 255, 246 / 255);
const BORDER = rgb(224 / 255, 224 / 255, 220 / 255);
const GREEN = rgb(34 / 255, 139 / 255, 34 / 255);
const RED = rgb(200 / 255, 50 / 255, 50 / 255);

function fmtCurrency(v: number | null): string {
  if (v === null || v === undefined) return "\u2014";
  const abs = Math.abs(v);
  const formatted = "$" + abs.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  return v < 0 ? `(${formatted})` : formatted;
}

function fmtCurrencyDetailed(v: number | null): string {
  if (v === null || v === undefined) return "\u2014";
  const abs = Math.abs(v);
  const formatted = "$" + abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return v < 0 ? `(${formatted})` : formatted;
}

function fmtPct(v: number | null): string {
  if (v === null || v === undefined) return "\u2014";
  return (v >= 0 ? "+" : "") + Number(v).toFixed(2) + "%";
}

function periodLabel(p: string): string {
  const months = ["", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  // Handle YYYY-MM format
  if (p && p.includes("-")) {
    const [y, m] = p.split("-");
    const mi = parseInt(m);
    const monthName = months[mi] || m;
    // Get last day of month for display
    const lastDay = new Date(parseInt(y), mi, 0).getDate();
    return `${monthName} ${lastDay}, ${y}`;
  }

  // Fallback: try Excel serial number
  const serial = parseFloat(p);
  if (!isNaN(serial) && serial > 30000) {
    const epoch = new Date(1899, 11, 30);
    const d = new Date(epoch.getTime() + serial * 86400000);
    return `${months[d.getMonth() + 1]} ${d.getDate()}, ${d.getFullYear()}`;
  }

  return p || "Unknown Period";
}

function sanitizeName(name: string): string {
  if (!name) return "UNKNOWN";
  return name.trim().replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '').toUpperCase() || "UNKNOWN";
}

interface Investor {
  id: string;
  full_name: string;
  formidium_id: string | null;
  email: string;
  address: string | null;
  investor_type: string;
  aum_display: string;
}

interface Allocation {
  fund_portfolio: string;
  allocation_pct: number;
  mtd_return: number | null;
  ytd_return: number | null;
  est_balance: number | null;
  display_order: number;
}

function drawLine(page: any, x1: number, y: number, x2: number, color: any, width = 0.5) {
  page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness: width, color });
}

function rightAlignText(page: any, text: string, font: any, size: number, rightX: number, y: number, color: any) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: rightX - w, y, size, font, color });
}

async function buildPdf(investor: Investor, statements: any[], allocations: Allocation[]) {
  const stmt = statements[0];
  const fundName: string | null = stmt.fund_name || null;
  const W = 612;
  const H = 792;
  const LM = 48;
  const RM = W - 48;
  const CW = RM - LM;

  const doc = await PDFDocument.create();
  const page = doc.addPage([W, H]);
  const helvetica = await doc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await doc.embedFont(StandardFonts.HelveticaBold);

  // Fixed zones
  const headerH = 56;
  const goldBarH = 28;
  const footerH = 56;

  // Pre-calculate section heights
  const investorSectionH = fundName ? 46 : 32;
  const metricBoxH = 68;
  const caHeaderH = 22;
  const caItems = 5;
  const caBoxH = caItems * 22 + 8;
  const capitalActivityH = caHeaderH + caBoxH;

  const hasAllocations = allocations.length > 0;
  const allocHeaderH = 22;
  const allocSubHeaderH = 20;
  const allocRowH = 18;
  const allocTotalH = 20;
  const allocationTableH = hasAllocations
    ? allocHeaderH + allocSubHeaderH + allocations.length * allocRowH + allocTotalH
    : 0;

  const hasHistory = statements.length > 1;
  const histHeaderH = 22;
  const histSubHeaderH = 20;
  const histRowH = 16;
  const maxHistRows = Math.min(statements.length, 12);
  const historyTableH = hasHistory
    ? histHeaderH + histSubHeaderH + maxHistRows * histRowH
    : 0;

  // Total content height (without gaps)
  const contentH = investorSectionH + metricBoxH + capitalActivityH + allocationTableH + historyTableH;

  // Available space between header/gold bar and footer
  const availableH = H - headerH - goldBarH - footerH;

  // Count gaps between sections
  let sectionCount = 3; // investor, metric boxes, capital activity
  if (hasAllocations) sectionCount++;
  if (hasHistory) sectionCount++;
  const totalGaps = sectionCount; // gaps between sections + top/bottom padding

  // Distribute remaining space evenly as gaps
  const remainingSpace = availableH - contentH;
  const gap = Math.max(12, Math.min(40, remainingSpace / totalGaps));

  // ═══════════════════════════════════════════════
  // HEADER — Navy bar
  // ═══════════════════════════════════════════════
  page.drawRectangle({ x: 0, y: H - headerH, width: W, height: headerH, color: NAVY });
  page.drawText("KPC INVESTMENT FUNDS", { x: LM + 8, y: H - 28, size: 16, font: helveticaBold, color: WHITE });
  rightAlignText(page, "ACCOUNT STATEMENT", helveticaBold, 13, RM - 8, H - 24, WHITE);
  rightAlignText(page, "Kelly Park Capital", helvetica, 9, RM - 8, H - 40, rgb(0.8, 0.8, 0.8));

  // ═══════════════════════════════════════════════
  // GOLD PERIOD BAR
  // ═══════════════════════════════════════════════
  const goldBarY = H - headerH - goldBarH;
  page.drawRectangle({ x: 0, y: goldBarY, width: W, height: goldBarH, color: GOLD });
  page.drawText(periodLabel(stmt.period), { x: LM + 8, y: goldBarY + 9, size: 10, font: helveticaBold, color: WHITE });

  // ═══════════════════════════════════════════════
  // INVESTOR NAME + FUND
  // ═══════════════════════════════════════════════
  let y = goldBarY - gap * 0.5;
  page.drawText("Account Holder", { x: LM, y, size: 8, font: helvetica, color: GRAY_TEXT });
  y -= 18;
  page.drawText(investor.full_name, { x: LM, y, size: 15, font: helveticaBold, color: DARK_TEXT });
  if (fundName) {
    y -= 14;
    page.drawText(fundName, { x: LM, y, size: 10, font: helvetica, color: GOLD });
  }
  y -= 6;
  drawLine(page, LM, y, RM, BORDER, 0.5);

  // ═══════════════════════════════════════════════
  // TWO BIG METRIC BOXES
  // ═══════════════════════════════════════════════
  y -= gap * 0.6;
  const boxW = (CW - 16) / 2;
  const boxH = metricBoxH;
  const box1X = LM;
  const box2X = LM + boxW + 16;
  const boxTop = y;

  // Box 1 — Ending Market Value
  page.drawRectangle({ x: box1X, y: boxTop - boxH, width: boxW, height: boxH, color: LIGHT_BG });
  page.drawRectangle({ x: box1X, y: boxTop - boxH, width: boxW, height: boxH, borderColor: BORDER, borderWidth: 0.5, color: LIGHT_BG });
  page.drawText("ENDING MARKET VALUE", { x: box1X + 12, y: boxTop - 18, size: 7, font: helveticaBold, color: GRAY_TEXT });
  page.drawText(fmtCurrency(stmt.ending_nav), { x: box1X + 12, y: boxTop - 42, size: 22, font: helveticaBold, color: DARK_TEXT });
  page.drawText("Ending market value is based on manager-reported valuations and internal", { x: box1X + 12, y: boxTop - 56, size: 5, font: helvetica, color: GRAY_TEXT });
  page.drawText("methodologies and may be unaudited and subject to revision.", { x: box1X + 12, y: boxTop - 62, size: 5, font: helvetica, color: GRAY_TEXT });

  // Box 2 — Period Return
  const retVal = stmt.net_return;
  const retColor = retVal != null && retVal >= 0 ? GREEN : RED;
  page.drawRectangle({ x: box2X, y: boxTop - boxH, width: boxW, height: boxH, color: LIGHT_BG });
  page.drawRectangle({ x: box2X, y: boxTop - boxH, width: boxW, height: boxH, borderColor: BORDER, borderWidth: 0.5, color: LIGHT_BG });
  page.drawText("PERIOD RETURN", { x: box2X + 12, y: boxTop - 18, size: 7, font: helveticaBold, color: GRAY_TEXT });
  page.drawText(fmtPct(retVal), { x: box2X + 12, y: boxTop - 42, size: 22, font: helveticaBold, color: retColor });
  page.drawText("Period return reflects the investor's net performance for the period shown", { x: box2X + 12, y: boxTop - 56, size: 5, font: helvetica, color: GRAY_TEXT });
  page.drawText("after fees and expenses and is impacted by the timing of capital", { x: box2X + 12, y: boxTop - 62, size: 5, font: helvetica, color: GRAY_TEXT });

  y = boxTop - boxH - gap;

  // ═══════════════════════════════════════════════
  // CAPITAL ACTIVITY
  // ═══════════════════════════════════════════════
  page.drawRectangle({ x: LM, y: y - caHeaderH, width: CW, height: caHeaderH, color: NAVY });
  page.drawText(`CAPITAL ACTIVITY \u2014 ${periodLabel(stmt.period)}`, { x: LM + 10, y: y - 15, size: 8, font: helveticaBold, color: WHITE });
  y -= caHeaderH;

  const netIncome = (stmt.ending_nav != null && stmt.beginning_nav != null)
    ? stmt.ending_nav - stmt.beginning_nav - (stmt.contributions || 0) + (stmt.distributions || 0)
    : null;

  const caItemsArr = [
    { label: "Beginning Net Asset Value", value: fmtCurrencyDetailed(stmt.beginning_nav) },
    { label: "Contributions", value: fmtCurrencyDetailed(stmt.contributions || 0) },
    { label: "Net Investment Income (Loss)", value: fmtCurrencyDetailed(netIncome), highlight: true },
    { label: "Distributions", value: fmtCurrencyDetailed(stmt.distributions || 0) },
    { label: "Ending Net Asset Value", value: fmtCurrencyDetailed(stmt.ending_nav), bold: true },
  ];

  const actualCaBoxH = caItemsArr.length * 22 + 8;
  page.drawRectangle({ x: LM, y: y - actualCaBoxH, width: CW, height: actualCaBoxH, color: LIGHT_BG });
  page.drawRectangle({ x: LM, y: y - actualCaBoxH, width: CW, height: actualCaBoxH, borderColor: BORDER, borderWidth: 0.5, color: LIGHT_BG });

  let caY = y - 18;
  caItemsArr.forEach((item, idx) => {
    const fnt = item.bold ? helveticaBold : helvetica;
    const valColor = item.highlight && netIncome != null ? (netIncome >= 0 ? GREEN : RED) : DARK_TEXT;
    page.drawText(item.label, { x: LM + 12, y: caY, size: 9, font: helvetica, color: GRAY_TEXT });
    rightAlignText(page, item.value, fnt, 9, RM - 12, caY, valColor);
    if (idx < caItemsArr.length - 1) {
      drawLine(page, LM + 8, caY - 7, RM - 8, BORDER, 0.3);
    }
    caY -= 22;
  });

  y -= actualCaBoxH + gap;

  // ═══════════════════════════════════════════════
  // FUND / PORTFOLIO ALLOCATION TABLE
  // ═══════════════════════════════════════════════
  if (hasAllocations) {
    page.drawRectangle({ x: LM, y: y - allocHeaderH, width: CW, height: allocHeaderH, color: NAVY });
    page.drawText("FUND / PORTFOLIO ALLOCATION", { x: LM + 10, y: y - 15, size: 8, font: helveticaBold, color: WHITE });
    y -= allocHeaderH;

    const allocColX = [LM + 10, LM + 240, LM + 340, LM + 420];
    const allocHeadLabels = ["Fund / Portfolio", "Allocation %", "MTD Return", "Est. Balance"];
    y -= 16;
    allocHeadLabels.forEach((h, i) => {
      page.drawText(h, { x: allocColX[i], y, size: 7, font: helveticaBold, color: GRAY_TEXT });
    });
    drawLine(page, LM, y - 4, RM, BORDER, 0.5);
    y -= 4;

    allocations.forEach((a, idx) => {
      y -= allocRowH;
      if (idx % 2 === 0) page.drawRectangle({ x: LM, y: y - 4, width: CW, height: allocRowH, color: LIGHT_BG });
      page.drawText(a.fund_portfolio, { x: allocColX[0], y, size: 8, font: helvetica, color: DARK_TEXT });
      page.drawText(a.allocation_pct.toFixed(1) + "%", { x: allocColX[1], y, size: 8, font: helvetica, color: DARK_TEXT });
      const mtdColor = a.mtd_return != null && a.mtd_return >= 0 ? GREEN : RED;
      page.drawText(fmtPct(a.mtd_return), { x: allocColX[2], y, size: 8, font: helvetica, color: a.mtd_return != null ? mtdColor : GRAY_TEXT });
      page.drawText(fmtCurrency(a.est_balance), { x: allocColX[3], y, size: 8, font: helvetica, color: DARK_TEXT });
    });

    y -= allocTotalH;
    page.drawRectangle({ x: LM, y: y - 4, width: CW, height: allocTotalH, color: NAVY });
    page.drawText("Total", { x: allocColX[0], y, size: 8, font: helveticaBold, color: WHITE });
    const totalPct = allocations.reduce((s, a) => s + a.allocation_pct, 0);
    page.drawText(totalPct.toFixed(1) + "%", { x: allocColX[1], y, size: 8, font: helveticaBold, color: WHITE });
    const totalBal = allocations.reduce((s, a) => s + (a.est_balance || 0), 0);
    page.drawText(fmtCurrency(totalBal > 0 ? totalBal : null), { x: allocColX[3], y, size: 8, font: helveticaBold, color: WHITE });

    y -= gap;
  }

  // ═══════════════════════════════════════════════
  // HISTORICAL PERFORMANCE TABLE
  // ═══════════════════════════════════════════════
  if (hasHistory) {
    // Recalculate how many rows fit between current y and footer
    const availForHist = y - footerH - 60;
    const fittableRows = Math.max(1, Math.floor(availForHist / histRowH));
    const rowCount = Math.min(statements.length, fittableRows);

    page.drawRectangle({ x: LM, y: y - histHeaderH, width: CW, height: histHeaderH, color: NAVY });
    page.drawText("HISTORICAL PERFORMANCE", { x: LM + 10, y: y - 15, size: 8, font: helveticaBold, color: WHITE });
    y -= histHeaderH;

    const histCols = [LM + 10, LM + 130, LM + 240, LM + 340, LM + 440];
    const histHeaders = ["Period", "Begin NAV", "End NAV", "Return", "Net Change"];
    y -= 16;
    histHeaders.forEach((h, i) => {
      page.drawText(h, { x: histCols[i], y, size: 7, font: helveticaBold, color: GRAY_TEXT });
    });
    drawLine(page, LM, y - 4, RM, BORDER, 0.5);
    y -= 4;

    statements.slice(0, rowCount).forEach((s: any, idx: number) => {
      y -= histRowH;
      if (idx % 2 === 0) page.drawRectangle({ x: LM, y: y - 4, width: CW, height: histRowH, color: LIGHT_BG });
      page.drawText(periodLabel(s.period), { x: histCols[0], y, size: 8, font: helvetica, color: DARK_TEXT });
      page.drawText(fmtCurrency(s.beginning_nav), { x: histCols[1], y, size: 8, font: helvetica, color: DARK_TEXT });
      page.drawText(fmtCurrency(s.ending_nav), { x: histCols[2], y, size: 8, font: helvetica, color: DARK_TEXT });
      const retC = s.net_return != null && s.net_return >= 0 ? GREEN : RED;
      page.drawText(fmtPct(s.net_return), { x: histCols[3], y, size: 8, font: helvetica, color: s.net_return != null ? retC : GRAY_TEXT });
      const change = s.ending_nav != null && s.beginning_nav != null ? s.ending_nav - s.beginning_nav : null;
      page.drawText(fmtCurrency(change), { x: histCols[4], y, size: 8, font: helvetica, color: DARK_TEXT });
    });
  }

  // ═══════════════════════════════════════════════
  // FOOTER
  // ═══════════════════════════════════════════════
  page.drawRectangle({ x: 0, y: 0, width: W, height: footerH, color: NAVY });
  page.drawText("CONFIDENTIAL \u2014 FOR INTENDED RECIPIENT ONLY", { x: LM, y: 36, size: 7, font: helveticaBold, color: GOLD });
  page.drawText("This document is provided for informational purposes only and does not constitute an offer to sell or a solicitation of an offer to buy any securities.", { x: LM, y: 22, size: 5.5, font: helvetica, color: rgb(0.5, 0.5, 0.5) });
  page.drawText("Past performance is not indicative of future results. Values are based on manager-reported data and may be unaudited. \u00A9 Kelly Park Capital. All rights reserved.", { x: LM, y: 12, size: 5.5, font: helvetica, color: rgb(0.5, 0.5, 0.5) });

  return await doc.save();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const { investor_id, period, batch, store } = body;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    async function fetchAllocations(statementIds: string[]): Promise<Map<string, Allocation[]>> {
      if (statementIds.length === 0) return new Map();
      const { data } = await supabase
        .from("investor_allocations")
        .select("statement_id, fund_portfolio, allocation_pct, mtd_return, ytd_return, est_balance, display_order")
        .in("statement_id", statementIds)
        .order("display_order", { ascending: true });

      const map = new Map<string, Allocation[]>();
      for (const row of (data || [])) {
        const sid = row.statement_id;
        if (!map.has(sid)) map.set(sid, []);
        map.get(sid)!.push(row as Allocation);
      }
      return map;
    }

    // ─── BATCH MODE ───
    if (batch && period) {
      const { data: stmts, error: stErr } = await supabase
        .from("client_statements")
        .select("*, investors!client_statements_investor_id_fkey(id, full_name, formidium_id, email, address, investor_type, aum_display)")
        .eq("period", period)
        .not("investor_id", "is", null);

      if (stErr) throw new Error(stErr.message);
      if (!stmts || stmts.length === 0) throw new Error("No statements found for " + period);

      const byInvestor = new Map<string, { investor: Investor; stmts: any[] }>();
      for (const s of stmts) {
        const inv = (s as any).investors as Investor;
        if (!inv) continue;
        if (!byInvestor.has(inv.id)) byInvestor.set(inv.id, { investor: inv, stmts: [] });
        byInvestor.get(inv.id)!.stmts.push(s);
      }

      const investorIds = Array.from(byInvestor.keys());
      const { data: allHistory } = await supabase
        .from("client_statements")
        .select("*")
        .in("investor_id", investorIds)
        .order("period", { ascending: false });

      const historyByInvestor = new Map<string, any[]>();
      for (const h of (allHistory || [])) {
        const iid = h.investor_id;
        if (!historyByInvestor.has(iid)) historyByInvestor.set(iid, []);
        historyByInvestor.get(iid)!.push(h);
      }

      const periodStmtIds = stmts.map((s: any) => s.id);
      const allocMap = await fetchAllocations(periodStmtIds);

      const results: { investor_id: string; name: string; file_path: string; status: string }[] = [];

      for (const [invId, { investor }] of byInvestor) {
        try {
          const history = historyByInvestor.get(invId) || byInvestor.get(invId)!.stmts;
          const currentStmt = byInvestor.get(invId)!.stmts[0];
          const allocs = allocMap.get(currentStmt.id) || [];
          const pdfBytes = await buildPdf(investor, history, allocs);

          const filePath = `${period}/${sanitizeName(investor.full_name)}.pdf`;
          const { error: upErr } = await supabase.storage
            .from("client-statements")
            .upload(filePath, pdfBytes, { contentType: "application/pdf", upsert: true });
          if (upErr) throw upErr;

          await supabase
            .from("client_statements")
            .update({ file_path: filePath })
            .eq("investor_id", invId)
            .eq("period", period);

          results.push({ investor_id: invId, name: investor.full_name, file_path: filePath, status: "ok" });
        } catch (e) {
          results.push({ investor_id: invId, name: investor.full_name, file_path: "", status: e.message });
        }
      }

      return new Response(JSON.stringify({ generated: results.filter(r => r.status === "ok").length, failed: results.filter(r => r.status !== "ok").length, results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── SINGLE MODE ───
    if (!investor_id) throw new Error("investor_id required");

    const { data: investor, error: invErr } = await supabase
      .from("investors")
      .select("id, full_name, formidium_id, email, address, investor_type, aum_display")
      .eq("id", investor_id)
      .single();
    if (invErr || !investor) throw new Error("Investor not found");

    let query = supabase.from("client_statements").select("*").eq("investor_id", investor_id).order("period", { ascending: false });
    if (period) query = query.eq("period", period);
    const { data: statements, error: stErr } = await query;
    if (stErr) throw new Error(stErr.message);
    if (!statements || statements.length === 0) throw new Error("No statements found");

    const currentStmtId = statements[0].id;
    const allocMap = await fetchAllocations([currentStmtId]);
    const allocs = allocMap.get(currentStmtId) || [];

    const pdfBytes = await buildPdf(investor as Investor, statements, allocs);
    const targetPeriod = period || statements[0].period;

    if (store) {
      const filePath = `${targetPeriod}/${sanitizeName(investor.full_name)}.pdf`;
      const { error: upErr } = await supabase.storage
        .from("client-statements")
        .upload(filePath, pdfBytes, { contentType: "application/pdf", upsert: true });
      if (upErr) throw new Error(upErr.message);

      await supabase.from("client_statements").update({ file_path: filePath }).eq("investor_id", investor_id).eq("period", targetPeriod);

      return new Response(JSON.stringify({ file_path: filePath }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(pdfBytes, {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${sanitizeName(investor.full_name)}_${targetPeriod}.pdf"`,
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
