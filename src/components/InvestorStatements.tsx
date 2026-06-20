import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Download, Loader2, ChevronDown, ChevronRight, FileCheck, Eye } from "lucide-react";
import { toast } from "sonner";

type Statement = {
  id: string;
  period: string;
  fund_name: string | null;
  file_path: string;
  beginning_nav: number | null;
  ending_nav: number | null;
  net_return: number | null;
  contributions: number | null;
  distributions: number | null;
  uploaded_at: string;
};

type Allocation = {
  id: string;
  fund_portfolio: string;
  allocation_pct: number;
  mtd_return: number | null;
  ytd_return: number | null;
  est_balance: number | null;
};

const fmt = (v: number | null) => {
  if (v === null || v === undefined) return "—";
  if (Math.abs(v) >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
  if (Math.abs(v) >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
  return `$${v.toLocaleString()}`;
};

const fmtPct = (v: number | null) => {
  if (v === null || v === undefined) return "—";
  return `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;
};

export const InvestorStatements = ({ investorId }: { investorId: string }) => {
  const [generating, setGenerating] = useState<string | null>(null);
  const [expandedStmt, setExpandedStmt] = useState<string | null>(null);
  const [downloadingTax, setDownloadingTax] = useState<string | null>(null);

  const { data: statements = [], isLoading } = useQuery({
    queryKey: ["investor-statements", investorId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("client_statements")
        .select("id, period, fund_name, file_path, beginning_nav, ending_nav, net_return, contributions, distributions, uploaded_at")
        .eq("investor_id", investorId)
        .order("period", { ascending: false });
      if (error) throw error;
      return (data || []) as Statement[];
    },
  });

  const { data: allocations = [] } = useQuery({
    queryKey: ["investor-allocations", expandedStmt],
    enabled: !!expandedStmt,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("investor_allocations")
        .select("id, fund_portfolio, allocation_pct, mtd_return, ytd_return, est_balance")
        .eq("statement_id", expandedStmt!)
        .order("display_order", { ascending: true });
      if (error) throw error;
      return (data || []) as Allocation[];
    },
  });

  const getStatementBlob = async (s: Statement): Promise<Blob> => {
    if (s.file_path && s.file_path.endsWith(".pdf")) {
      const { data, error } = await supabase.storage
        .from("client-statements")
        .download(s.file_path);
      if (!error && data) return data;
    }
    const { data, error } = await supabase.functions.invoke("generate-statement", {
      body: { investor_id: investorId, period: s.period },
    });
    if (error) throw error;
    return new Blob([data], { type: "application/pdf" });
  };

  const handleView = async (s: Statement) => {
    setGenerating(s.period);
    try {
      const blob = await getStatementBlob(s);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      // Revoke after a delay so the tab has time to load
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      toast.success("Statement opened in new tab");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to view statement");
    } finally {
      setGenerating(null);
    }
  };

  const handleDownload = async (s: Statement) => {
    setGenerating(s.period);
    try {
      const blob = await getStatementBlob(s);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = s.file_path?.split("/").pop() || `statement_${s.period}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Statement downloaded");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to download statement");
    } finally {
      setGenerating(null);
    }
  };

  const handleGenerateLatest = async () => {
    setGenerating("all");
    try {
      const { data, error } = await supabase.functions.invoke("generate-statement", {
        body: { investor_id: investorId, store: true },
      });
      if (error) throw error;
      toast.success("Statement generated and stored");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to generate statement");
    } finally {
      setGenerating(null);
    }
  };

  if (isLoading) {
    return (
      <div className="px-6 py-3 space-y-1">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
    );
  }

  if (statements.length === 0) {
    return (
      <div className="px-6 py-3 text-xs text-muted-foreground italic">
        No statements imported yet.
      </div>
    );
  }

  return (
    <div className="px-6 py-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
          Statement History ({statements.length})
        </p>
        <Button
          variant="outline"
          size="sm"
          className="h-6 text-[10px] gap-1"
          onClick={handleGenerateLatest}
          disabled={generating !== null}
        >
          {generating === "all" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />}
          Generate Latest PDF
        </Button>
      </div>
      <div className="grid gap-1.5">
        {statements.map((s) => (
          <div key={s.id}>
            <div
              className="flex items-center gap-3 text-xs bg-muted/40 rounded px-3 py-1.5 cursor-pointer"
              onClick={() => setExpandedStmt(expandedStmt === s.id ? null : s.id)}
            >
              {expandedStmt === s.id ? (
                <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
              ) : (
                <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
              )}
              <FileText className="h-3 w-3 text-muted-foreground shrink-0" />
              <Badge variant="outline" className="text-[10px] font-mono">
                {s.period}
              </Badge>
              {s.fund_name && (
                <Badge variant="secondary" className="text-[10px]">
                  {s.fund_name}
                </Badge>
              )}
              <span className="text-muted-foreground">
                NAV: {fmt(s.beginning_nav)} → {fmt(s.ending_nav)}
              </span>
              {s.net_return !== null && (
                <span className={s.net_return >= 0 ? "text-green-600" : "text-red-500"}>
                  {s.net_return >= 0 ? "+" : ""}{s.net_return.toFixed(2)}%
                </span>
              )}
              {s.contributions !== null && s.contributions !== 0 && (
                <span className="text-muted-foreground">+{fmt(s.contributions)}</span>
              )}
              {s.distributions !== null && s.distributions !== 0 && (
                <span className="text-muted-foreground">-{fmt(s.distributions)}</span>
              )}
              <div className="flex items-center gap-0.5 ml-auto shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0"
                  title="View PDF"
                  onClick={(e) => { e.stopPropagation(); handleView(s); }}
                  disabled={generating !== null}
                >
                  {generating === s.period ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Eye className="h-3 w-3 text-muted-foreground" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0"
                  title="Download PDF"
                  onClick={(e) => { e.stopPropagation(); handleDownload(s); }}
                  disabled={generating !== null}
                >
                  <Download className="h-3 w-3 text-muted-foreground" />
                </Button>
              </div>
            </div>

            {/* Sub-investment allocation detail */}
            {expandedStmt === s.id && allocations.length > 0 && (
              <div className="ml-8 mt-1 mb-2 border border-border/50 rounded bg-background p-2 space-y-1">
                <p className="text-[9px] font-medium text-muted-foreground uppercase tracking-wide mb-1">
                  Fund / Portfolio Breakdown
                </p>
                <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-x-3 gap-y-0.5 text-[10px]">
                  <span className="font-medium text-muted-foreground">Fund</span>
                  <span className="font-medium text-muted-foreground text-right">Alloc %</span>
                  <span className="font-medium text-muted-foreground text-right">MTD</span>
                  <span className="font-medium text-muted-foreground text-right">YTD</span>
                  <span className="font-medium text-muted-foreground text-right">Est. Balance</span>
                  {allocations.map((a) => (
                    <>
                      <span key={`n-${a.id}`} className="text-foreground">{a.fund_portfolio}</span>
                      <span key={`p-${a.id}`} className="text-right">{a.allocation_pct.toFixed(1)}%</span>
                      <span key={`m-${a.id}`} className="text-right">{fmtPct(a.mtd_return)}</span>
                      <span key={`y-${a.id}`} className="text-right">{fmtPct(a.ytd_return)}</span>
                      <span key={`b-${a.id}`} className="text-right">{fmt(a.est_balance)}</span>
                    </>
                  ))}
                </div>
              </div>
            )}
            {expandedStmt === s.id && allocations.length === 0 && (
              <div className="ml-8 mt-1 mb-2 text-[10px] text-muted-foreground italic">
                No sub-investment allocations for this period.
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tax Documents Section */}
      <TaxDocuments investorId={investorId} downloading={downloadingTax} setDownloading={setDownloadingTax} />
    </div>
  );
};

const TaxDocuments = ({
  investorId,
  downloading,
  setDownloading,
}: {
  investorId: string;
  downloading: string | null;
  setDownloading: (v: string | null) => void;
}) => {
  const { data: taxDocs = [] } = useQuery({
    queryKey: ["investor-tax-docs", investorId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("client_tax_documents")
        .select("id, tax_year, document_type, file_path, uploaded_at")
        .eq("investor_id", investorId)
        .order("tax_year", { ascending: false });
      if (error) throw error;
      return (data || []) as { id: string; tax_year: number; document_type: string; file_path: string; uploaded_at: string }[];
    },
  });

  const handleDownload = async (doc: typeof taxDocs[0]) => {
    setDownloading(doc.id);
    try {
      const { data, error } = await supabase.storage
        .from("client-statements")
        .download(doc.file_path);
      if (error || !data) throw error || new Error("Download failed");
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.file_path.split("/").pop() || `tax_${doc.tax_year}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to download tax document");
    } finally {
      setDownloading(null);
    }
  };

  if (taxDocs.length === 0) return null;

  return (
    <div className="mt-3 border-t border-border/50 pt-2">
      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
        Tax Documents ({taxDocs.length})
      </p>
      <div className="grid gap-1">
        {taxDocs.map((doc) => (
          <div
            key={doc.id}
            className="flex items-center gap-3 text-xs bg-muted/40 rounded px-3 py-1.5"
          >
            <FileCheck className="h-3 w-3 text-muted-foreground shrink-0" />
            <Badge variant="outline" className="text-[10px] font-mono">
              {doc.tax_year}
            </Badge>
            <span className="text-muted-foreground capitalize">
              {doc.document_type.replace(/_/g, " ")}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 ml-auto shrink-0"
              onClick={() => handleDownload(doc)}
              disabled={downloading !== null}
            >
              {downloading === doc.id ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Download className="h-3 w-3 text-muted-foreground" />
              )}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};
