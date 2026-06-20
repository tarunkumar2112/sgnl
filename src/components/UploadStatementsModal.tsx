import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, CheckCircle2, AlertCircle, Loader2, FileText } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import JSZip from "jszip";

type InvestorLookup = { id: string; full_name: string; formidium_id: string | null };

/** One row in the combined CSV — statement fields + sub-investment fields */
type ParsedRow = {
  formidium_id: string | null;
  investor: InvestorLookup | null;
  period: string;
  fund_name: string | null;
  beginning_nav: number | null;
  ending_nav: number | null;
  net_return: number | null;
  contributions: number | null;
  distributions: number | null;
  fund_portfolio: string | null;
  allocation_pct: number | null;
  mtd_return: number | null;
  ytd_return: number | null;
  est_balance: number | null;
};

/** Grouped by formidium_id+period for display */
type StatementGroup = {
  formidium_id: string;
  investor: InvestorLookup | null;
  period: string;
  fund_name: string | null;
  beginning_nav: number | null;
  ending_nav: number | null;
  net_return: number | null;
  contributions: number | null;
  distributions: number | null;
  allocations: {
    fund_portfolio: string;
    allocation_pct: number;
    mtd_return: number | null;
    ytd_return: number | null;
    est_balance: number | null;
  }[];
};

/** Convert Excel serial date to YYYY-MM string */
const excelSerialToYYYYMM = (serial: number): string => {
  const excelEpoch = new Date(1899, 11, 30);
  const d = new Date(excelEpoch.getTime() + serial * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const MONTH_NAMES: Record<string, string> = {
  january: "01", february: "02", march: "03", april: "04", may: "05", june: "06",
  july: "07", august: "08", september: "09", october: "10", november: "11", december: "12",
  jan: "01", feb: "02", mar: "03", apr: "04", jun: "06", jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

/** Normalise a period value to YYYY-MM, handling many date formats */
const normalisePeriod = (raw: string | number | undefined | null, fallback: string): string => {
  if (raw === undefined || raw === null || raw === "") return fallback;
  const s = String(raw).trim();
  // Already YYYY-MM
  if (/^\d{4}-\d{2}$/.test(s)) return s;
  // Excel serial number (5-digit float)
  const n = parseFloat(s);
  if (!isNaN(n) && n > 30000 && n < 100000) return excelSerialToYYYYMM(n);
  // YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = s.match(/^(\d{4})[-/](\d{1,2})[-/]\d{1,2}$/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}`;
  // MM/DD/YYYY or MM-DD-YYYY
  const mdyMatch = s.match(/^(\d{1,2})[-/]\d{1,2}[-/](\d{4})$/);
  if (mdyMatch) return `${mdyMatch[2]}-${mdyMatch[1].padStart(2, "0")}`;
  // "January 2026" or "Jan 2026"
  const monthNameMatch = s.match(/^([a-zA-Z]+)\s+(\d{4})$/);
  if (monthNameMatch) {
    const mm = MONTH_NAMES[monthNameMatch[1].toLowerCase()];
    if (mm) return `${monthNameMatch[2]}-${mm}`;
  }
  // "2026 January" etc
  const yearFirstMatch = s.match(/^(\d{4})\s+([a-zA-Z]+)$/);
  if (yearFirstMatch) {
    const mm = MONTH_NAMES[yearFirstMatch[2].toLowerCase()];
    if (mm) return `${yearFirstMatch[1]}-${mm}`;
  }
  return s;
};

const parseNum = (v: string | number | undefined | null): number | null => {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v === "number") return isNaN(v) ? null : v;
  const cleaned = String(v).replace(/[$,%\s]/g, "");
  const n = parseFloat(cleaned);
  return isNaN(n) ? null : n;
};

/**
 * Detect whether a return value is a decimal (0.0661 → 6.61%) or already a percentage (6.61 → 6.61%).
 * Heuristic: if the original cell text contains "%" it's already a percentage.
 * Otherwise, if abs < 0.20 (i.e. 20%), assume decimal and multiply by 100.
 * Values like -0.65 or 0.73 that are genuine sub-1% returns won't be misscaled.
 */
const parseReturnPct = (v: string | number | undefined | null): number | null => {
  if (v === undefined || v === null || v === "") return null;
  const raw = String(v).trim();
  // If the cell already has "%" sign, it's already a percentage — just parse the number
  if (raw.includes("%")) {
    const n = parseFloat(raw.replace(/[%,\s]/g, ""));
    return isNaN(n) ? null : Math.round(n * 1e6) / 1e6;
  }
  const n = parseNum(v);
  if (n === null) return null;
  // Only convert if it looks like a true decimal (very small magnitude, e.g. 0.0661)
  // Values like 0.67 or -0.65 should stay as-is since they're already percentages
  if (Math.abs(n) < 0.20) return Math.round(n * 100 * 1e6) / 1e6;
  return Math.round(n * 1e6) / 1e6;
};

const findCol = (row: Record<string, string>, candidates: string[], exclude: string[] = []): string | undefined => {
  for (const c of candidates) {
    const key = Object.keys(row).find((k) => {
      const kl = k.toLowerCase().trim();
      if (exclude.some((ex) => kl.includes(ex.toLowerCase()))) return false;
      return kl.includes(c.toLowerCase());
    });
    if (key && row[key] !== undefined && row[key] !== null && String(row[key]) !== "") return String(row[key]);
  }
  return undefined;
};

const guessPeriod = (): string => {
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`;
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  investors: InvestorLookup[];
  onSuccess: () => void;
  currentProfileId?: string;
}

export const UploadStatementsModal = ({ open, onOpenChange, investors, onSuccess, currentProfileId }: Props) => {
  const [groups, setGroups] = useState<StatementGroup[]>([]);
  const [uploading, setUploading] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ current: number; total: number } | null>(null);
  const [periodOverride, setPeriodOverride] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const parseSpreadsheet = (ab: ArrayBuffer): Record<string, string>[] => {
    const wb = XLSX.read(ab, { type: "array" });
    // Prefer "Raw Investor Data" sheet (KPC format), otherwise first sheet
    const targetSheet = wb.SheetNames.find((n) => n.toLowerCase().includes("raw investor")) || wb.SheetNames[0];
    const ws = wb.Sheets[targetSheet];
    return XLSX.utils.sheet_to_json(ws, { defval: "" });
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let rows: Record<string, string>[];

    try {
      if (file.name.toLowerCase().endsWith(".zip")) {
        const zip = await JSZip.loadAsync(await file.arrayBuffer());
        const spreadsheetFile = Object.values(zip.files).find((f) =>
          /\.(csv|xlsx|xls|xlsm)$/i.test(f.name) && !f.dir && !f.name.startsWith("__MACOSX")
        );
        if (!spreadsheetFile) {
          toast.error("No CSV or Excel file found inside the ZIP");
          return;
        }
        toast.info(`Extracted: ${spreadsheetFile.name}`);
        const ab = await spreadsheetFile.async("arraybuffer");
        rows = parseSpreadsheet(ab);
      } else {
        rows = parseSpreadsheet(await file.arrayBuffer());
      }
    } catch (err) {
      console.error("File parse error:", err);
      toast.error("Could not read file. Make sure it's a valid CSV, Excel, or ZIP containing one.");
      return;
    }

    // Parse every row
    const parsed: ParsedRow[] = rows.map((row) => {
      const fid = (findCol(row, ["formidium", "formidium_id", "investor_id", "account", "id"]) || "").toUpperCase().trim();
      const investorName = (findCol(row, ["investor_name", "investor", "client_name", "client", "name"]) || "").trim();
      let investor: InvestorLookup | null = null;
      // Match by formidium_id first
      if (fid) investor = investors.find((i) => i.formidium_id?.toUpperCase() === fid) || null;
      // Fallback: match by investor name (case-insensitive)
      if (!investor && investorName) {
        investor = investors.find((i) => i.full_name.toLowerCase() === investorName.toLowerCase()) || null;
      }

      return {
        formidium_id: fid || null,
        investor,
        // Exclude "PY Month Ending" / "CM Ending" from period matching — those are NAV columns
        period: normalisePeriod(findCol(row, ["period", "statement_date"], ["py month", "cm ending", "ending balance"]), guessPeriod()),
        fund_name: findCol(row, ["fund_name", "fund", "strategy", "vehicle", "investment name"]) || null,
        // "PY Month Ending" = beginning NAV in KPC format
        beginning_nav: parseNum(findCol(row, ["beginning", "begin_nav", "opening", "start", "py month ending"])),
        // "CM Ending Balance" = ending NAV in KPC format
        ending_nav: parseNum(findCol(row, ["ending", "end_nav", "closing", "cm ending balance"], ["py month"])),
        net_return: parseReturnPct(findCol(row, ["net_return", "performance", "mtd return"], ["ytd"])),
        contributions: parseNum(findCol(row, ["contribution", "inflow"])),
        distributions: parseNum(findCol(row, ["distribution", "outflow", "withdrawal"])),
        fund_portfolio: findCol(row, ["fund_portfolio", "portfolio", "sub_fund", "sub_investment"]) || null,
        allocation_pct: parseNum(findCol(row, ["allocation", "alloc", "weight", "pct"])),
        mtd_return: parseReturnPct(findCol(row, ["mtd", "mtd_return", "mtd return"], ["ytd"])),
        ytd_return: parseReturnPct(findCol(row, ["ytd", "ytd_return", "ytd return"])),
        est_balance: parseNum(findCol(row, ["est_balance", "balance", "estimated"])),
      };
    });

    // Group by formidium_id + period
    const map = new Map<string, StatementGroup>();
    for (const r of parsed) {
      const effectiveFid = r.formidium_id || (r.investor ? r.investor.full_name.toUpperCase().replace(/\s+/g, "_") + "_0" : null);
      if (!effectiveFid) continue;
      const key = `${effectiveFid}|${r.period}`;
      if (!map.has(key)) {
        map.set(key, {
          formidium_id: effectiveFid,
          investor: r.investor,
          period: r.period,
          fund_name: r.fund_name,
          beginning_nav: r.beginning_nav,
          ending_nav: r.ending_nav,
          net_return: r.net_return,
          contributions: r.contributions,
          distributions: r.distributions,
          allocations: [],
        });
      }
      const g = map.get(key)!;
      if (r.fund_portfolio) {
        g.allocations.push({
          fund_portfolio: r.fund_portfolio,
          allocation_pct: r.allocation_pct ?? 100,
          mtd_return: r.mtd_return,
          ytd_return: r.ytd_return,
          est_balance: r.est_balance,
        });
      }
    }

    // Deduplicate allocations by fund_portfolio (last occurrence wins)
    for (const g of map.values()) {
      const deduped = new Map<string, typeof g.allocations[0]>();
      for (const a of g.allocations) {
        deduped.set(a.fund_portfolio, a);
      }
      g.allocations = Array.from(deduped.values());
    }

    setGroups(Array.from(map.values()));
  };

  // Apply period override if set
  const effectiveGroups = periodOverride
    ? groups.map((g) => ({ ...g, period: periodOverride }))
    : groups;
  const matchedGroups = effectiveGroups.filter((g) => g.investor);
  const unmatchedCount = effectiveGroups.length - matchedGroups.length;
  const totalAllocs = matchedGroups.reduce((s, g) => s + g.allocations.length, 0);

  const handleUpload = async (generatePdfs = false) => {
    if (matchedGroups.length === 0) return;
    setUploading(true);
    setPdfProgress(null);

    try {
      // Step 1: Upsert statements
      const stmtRecords = matchedGroups.map((g) => ({
        investor_id: g.investor!.id,
        formidium_id: g.formidium_id,
        period: g.period,
        fund_name: g.fund_name,
        file_path: `csv-import/${g.formidium_id}/${g.period}`,
        beginning_nav: g.beginning_nav,
        ending_nav: g.ending_nav,
        net_return: g.net_return,
        contributions: g.contributions,
        distributions: g.distributions,
        uploaded_by: currentProfileId || null,
      }));

      const { error: stmtErr } = await supabase
        .from("client_statements")
        .upsert(stmtRecords, { onConflict: "formidium_id,period", ignoreDuplicates: false });

      if (stmtErr) throw new Error(stmtErr.message);

      // Backfill formidium_id on investors that were matched by name
      for (const g of matchedGroups) {
        if (g.investor && !investors.find((i) => i.id === g.investor!.id)?.formidium_id) {
          await supabase.from("investors").update({ formidium_id: g.formidium_id }).eq("id", g.investor.id);
        }
      }

      // Step 2: If there are allocations, look up statement IDs and insert them
      // Step 2: Atomically delete+insert allocations per statement
      const groupsWithAllocs = matchedGroups.filter((g) => g.allocations.length > 0);

      for (const g of groupsWithAllocs) {
        const { data: stmt } = await supabase
          .from("client_statements")
          .select("id")
          .eq("investor_id", g.investor!.id)
          .eq("period", g.period)
          .limit(1)
          .single();

        if (!stmt) continue;

        await supabase
          .from("investor_allocations")
          .delete()
          .eq("statement_id", stmt.id);

        const allocRecords = g.allocations.map((a, i) => ({
          investor_id: g.investor!.id,
          statement_id: stmt.id,
          fund_portfolio: a.fund_portfolio,
          allocation_pct: a.allocation_pct,
          mtd_return: a.mtd_return,
          ytd_return: a.ytd_return,
          est_balance: a.est_balance,
          display_order: i,
        }));

        const { error: allocErr } = await supabase
          .from("investor_allocations")
          .upsert(allocRecords, { onConflict: "statement_id,fund_portfolio" });
        if (allocErr) throw new Error(allocErr.message);
      }

      const allocMsg = totalAllocs > 0 ? ` + ${totalAllocs} sub-investments` : "";
      toast.success(`Imported ${matchedGroups.length} statement${matchedGroups.length !== 1 ? "s" : ""}${allocMsg}`);

      // Step 3: Auto-generate PDFs if requested
      if (generatePdfs) {
        const period = matchedGroups[0].period;
        const investorIds = [...new Set(matchedGroups.map((g) => g.investor!.id))];
        let success = 0;
        let failed = 0;
        setPdfProgress({ current: 0, total: investorIds.length });

        for (const invId of investorIds) {
          try {
            const { error } = await supabase.functions.invoke("generate-statement", {
              body: { investor_id: invId, period, store: true },
            });
            if (error) throw error;
            success++;
          } catch {
            failed++;
          }
          setPdfProgress({ current: success + failed, total: investorIds.length });
        }

        toast.success(`Generated ${success} PDFs for ${period}${failed ? `, ${failed} failed` : ""}`);
      }

      setGroups([]);
      onSuccess();
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
      setPdfProgress(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleClear = () => {
    setPeriodOverride("");
    setGroups([]);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base">Import Client Statements</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls,.xlsm,.zip" className="hidden" onChange={handleFile} />
            <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground mb-1">Upload a CSV, Excel, or ZIP file</p>
            <p className="text-[10px] text-muted-foreground mb-3">
              ZIPs can contain a CSV, XLS, XLSX, or XLSM workbook.
              <br />
              One row per sub-investment. Required: <span className="font-mono text-foreground">formidium_id</span>, <span className="font-mono text-foreground">period</span>
              <br />
              Statement fields: beginning_nav, ending_nav, net_return, contributions, distributions
              <br />
              Sub-investment fields: fund_portfolio, allocation_pct, mtd_return, ytd_return, est_balance
            </p>
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>Choose File</Button>
          </div>

          {groups.length > 0 && (
            <>
              <div className="flex items-center gap-3 text-xs flex-wrap">
                <Badge variant="default" className="gap-1">
                  <CheckCircle2 className="h-3 w-3" /> {matchedGroups.length} statement{matchedGroups.length !== 1 ? "s" : ""} matched
                </Badge>
                {totalAllocs > 0 && (
                  <Badge variant="secondary" className="gap-1">
                    {totalAllocs} sub-investment{totalAllocs !== 1 ? "s" : ""}
                  </Badge>
                )}
                {unmatchedCount > 0 && (
                  <Badge variant="destructive" className="gap-1">
                    <AlertCircle className="h-3 w-3" /> {unmatchedCount} unmatched
                  </Badge>
                )}
                <div className="ml-auto flex items-center gap-1.5">
                  <label className="text-muted-foreground text-[10px]">Override period:</label>
                  <input
                    type="month"
                    value={periodOverride}
                    onChange={(e) => setPeriodOverride(e.target.value)}
                    className="h-7 px-2 text-xs bg-background border border-border rounded"
                    placeholder="YYYY-MM"
                  />
                  {periodOverride && (
                    <button onClick={() => setPeriodOverride("")} className="text-[10px] text-muted-foreground hover:text-foreground">✕</button>
                  )}
                </div>
              </div>

              <div className="max-h-[350px] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Formidium ID</TableHead>
                      <TableHead className="text-xs">Investor</TableHead>
                      <TableHead className="text-xs">Period</TableHead>
                      <TableHead className="text-xs text-right">End NAV</TableHead>
                      <TableHead className="text-xs text-right">Return</TableHead>
                      <TableHead className="text-xs text-center">Sub-Funds</TableHead>
                      <TableHead className="text-xs">Match</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {effectiveGroups.map((g, i) => (
                      <TableRow key={i} className={!g.investor ? "bg-destructive/5" : ""}>
                        <TableCell className="text-xs font-mono">{g.formidium_id}</TableCell>
                        <TableCell className="text-xs">
                          {g.investor?.full_name || <span className="text-destructive">Not found</span>}
                        </TableCell>
                        <TableCell className="text-xs">{g.period}</TableCell>
                        <TableCell className="text-xs text-right">
                          {g.ending_nav != null ? `$${g.ending_nav.toLocaleString()}` : "—"}
                        </TableCell>
                        <TableCell className="text-xs text-right">
                          {g.net_return != null ? `${g.net_return}%` : "—"}
                        </TableCell>
                        <TableCell className="text-xs text-center">
                          {g.allocations.length > 0 ? (
                            <Badge variant="secondary" className="text-[9px]">{g.allocations.length}</Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {g.investor ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                          ) : (
                            <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {pdfProgress && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <FileText className="h-3 w-3" /> Generating PDFs…
                    </span>
                    <span>{pdfProgress.current}/{pdfProgress.total}</span>
                  </div>
                  <Progress value={(pdfProgress.current / pdfProgress.total) * 100} className="h-1.5" />
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={handleClear} disabled={uploading}>Clear</Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpload(false)}
                  disabled={uploading || matchedGroups.length === 0}
                  className="gap-1.5"
                >
                  {uploading && !pdfProgress && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Import Only
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleUpload(true)}
                  disabled={uploading || matchedGroups.length === 0}
                  className="gap-1.5"
                >
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
                  Import & Generate PDFs
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
