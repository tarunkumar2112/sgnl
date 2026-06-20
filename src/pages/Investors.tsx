import { useState, useRef } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Plus, Users, Building2, UserCheck, Upload, ChevronDown, ChevronRight, FileText, Loader2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useImpersonate } from "@/contexts/ImpersonateContext";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AddInvestorModal } from "@/components/AddInvestorModal";
import { UploadStatementsModal } from "@/components/UploadStatementsModal";
import { UploadTaxDocsModal } from "@/components/UploadTaxDocsModal";
import { InvestorStatements } from "@/components/InvestorStatements";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

type InvestorRow = {
  id: string;
  full_name: string;
  investor_type: "direct" | "advised";
  email: string;
  phone: string | null;
  aum: number;
  aum_display: string;
  status: string;
  notes: string | null;
  address: string | null;
  formidium_id: string | null;
  advisor_id: string | null;
  firm_id: string | null;
  owner_id: string | null;
  created_at: string;
  advisor?: { id: string; full_name: string } | null;
  firm?: { id: string; name: string } | null;
};

const Investors = () => {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [statementsOpen, setStatementsOpen] = useState(false);
  const [taxDocsOpen, setTaxDocsOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<"all" | "direct" | "advised">("all");
  const [importing, setImporting] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [batchGenerating, setBatchGenerating] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { data: currentProfile } = useCurrentProfile();
  const { impersonating } = useImpersonate();
  const isAdmin = !impersonating && (currentProfile?.role === "admin" || currentProfile?.role === "superuser");
  const effectiveProfileId = impersonating?.id || currentProfile?.id;

  const { data: allInvestors = [], isLoading } = useQuery({
    queryKey: ["investors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("investors")
        .select("*, advisor:advisor_id(id, full_name), firm:firm_id(id, name)")
        .order("full_name");
      if (error) throw error;
      return (data || []) as unknown as InvestorRow[];
    },
  });

  const investors = isAdmin
    ? allInvestors
    : allInvestors.filter((i) => i.owner_id === effectiveProfileId);

  const filtered = investors.filter((i) => {
    if (typeFilter !== "all" && i.investor_type !== typeFilter) return false;
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      i.full_name.toLowerCase().includes(s) ||
      i.email.toLowerCase().includes(s) ||
      (i.advisor?.full_name || "").toLowerCase().includes(s) ||
      (i.firm?.name || "").toLowerCase().includes(s)
    );
  });

  const directCount = investors.filter((i) => i.investor_type === "direct").length;
  const advisedCount = investors.filter((i) => i.investor_type === "advised").length;

  const formatAum = (val: number) => {
    if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(1)}B`;
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`;
    return `$${val}`;
  };

  const handleImportXlsx = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();
    if (fileName.endsWith(".zip")) {
      toast.error("That ZIP belongs in the Statements uploader. Click the Statements button instead.");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    setImporting(true);
    try {
      const ab = await file.arrayBuffer();
      const wb = XLSX.read(ab, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: Record<string, string>[] = XLSX.utils.sheet_to_json(ws, { defval: "" });

      // Send in batches of 50
      const batchSize = 50;
      let totalImported = 0;
      let totalSkipped = 0;
      let totalFirms = 0;
      let totalAdvisors = 0;

      for (let i = 0; i < rows.length; i += batchSize) {
        const batch = rows.slice(i, i + batchSize);
        const { data, error } = await supabase.functions.invoke("import-investors", {
          body: { rows: batch },
        });
        if (error) throw error;
        totalImported += data.imported || 0;
        totalSkipped += data.skipped || 0;
        totalFirms += data.firms_created || 0;
        totalAdvisors += data.advisors_created || 0;
      }

      toast.success(
        `Imported ${totalImported} investors, skipped ${totalSkipped}. Created ${totalFirms} firms, ${totalAdvisors} advisors.`
      );
      queryClient.invalidateQueries({ queryKey: ["investors"] });
    } catch (err: any) {
      toast.error(err.message || "Import failed");
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };
  const handleBatchGenerate = async () => {
    // Auto-detect the latest period that has statements
    const { data: latestRow, error: lpErr } = await supabase
      .from("client_statements")
      .select("period")
      .not("investor_id", "is", null)
      .order("period", { ascending: false })
      .limit(1)
      .single();

    if (lpErr || !latestRow) {
      toast.error("No statements found in the database");
      return;
    }

    const period = latestRow.period;

    const { data: stmts, error: stErr } = await supabase
      .from("client_statements")
      .select("investor_id")
      .eq("period", period)
      .not("investor_id", "is", null);

    if (stErr || !stmts || stmts.length === 0) {
      toast.error("No statements found for " + period);
      return;
    }

    const investorIds = [...new Set(stmts.map(s => s.investor_id!))];
    setBatchGenerating(true);
    let success = 0;
    let failed = 0;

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
      // Update toast progress
      if ((success + failed) % 10 === 0) {
        toast.info(`Progress: ${success + failed}/${investorIds.length}`, { id: "batch-progress" });
      }
    }

    toast.dismiss("batch-progress");
    toast.success(`Generated ${success} PDFs for ${period}${failed ? `, ${failed} failed` : ""}`);
    queryClient.invalidateQueries({ queryKey: ["investor-statements"] });
    setBatchGenerating(false);
  };

  const totalAum = filtered.reduce((sum, i) => sum + i.aum, 0);

  return (
    <CRMLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Investors</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {filtered.length} investor{filtered.length !== 1 ? "s" : ""} · {formatAum(totalAum)} total AUM
            </p>
          </div>
          {isAdmin && (
            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,.xls,.xlsm"
                className="hidden"
                onChange={handleImportXlsx}
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => fileRef.current?.click()}
                disabled={importing}
                className="gap-1.5"
                title="Import investor records from an Excel workbook"
              >
                <Upload className="h-3.5 w-3.5" />
                {importing ? "Importing…" : "Import Investors"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setStatementsOpen(true)}
                className="gap-1.5"
              >
                <Upload className="h-3.5 w-3.5" />
                Statements
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setTaxDocsOpen(true)}
                className="gap-1.5"
              >
                <FileText className="h-3.5 w-3.5" />
                Tax Docs
              </Button>
              <Button size="sm" onClick={() => setAddOpen(true)} className="gap-1.5">
                <Plus className="h-3.5 w-3.5" /> Add Investor
              </Button>
            </div>
          )}
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="cursor-pointer border" onClick={() => setTypeFilter("all")}>
            <CardContent className="p-3 flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <div>
                <p className="text-lg font-semibold text-foreground">{investors.length}</p>
                <p className="text-[10px] text-muted-foreground">All Investors</p>
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer border" onClick={() => setTypeFilter("direct")}>
            <CardContent className="p-3 flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-primary" />
              <div>
                <p className="text-lg font-semibold text-foreground">{directCount}</p>
                <p className="text-[10px] text-muted-foreground">Direct</p>
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer border" onClick={() => setTypeFilter("advised")}>
            <CardContent className="p-3 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              <div>
                <p className="text-lg font-semibold text-foreground">{advisedCount}</p>
                <p className="text-[10px] text-muted-foreground">Advised</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search + filter tabs */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search investors, advisors, firms…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-9 text-xs"
            />
          </div>
          <Tabs value={typeFilter} onValueChange={(v) => setTypeFilter(v as typeof typeFilter)}>
            <TabsList className="h-9">
              <TabsTrigger value="all" className="text-xs px-3">All</TabsTrigger>
              <TabsTrigger value="direct" className="text-xs px-3">Direct</TabsTrigger>
              <TabsTrigger value="advised" className="text-xs px-3">Advised</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4 space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                {investors.length === 0 ? "No investors yet — add your first one above." : "No investors match your search."}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Name</TableHead>
                    <TableHead className="text-xs">Type</TableHead>
                    <TableHead className="text-xs">AUM</TableHead>
                    <TableHead className="text-xs">Advisor</TableHead>
                    <TableHead className="text-xs">Firm</TableHead>
                    <TableHead className="text-xs">Email</TableHead>
                    <TableHead className="text-xs">Address</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((inv) => (
                    <>
                      <TableRow
                        key={inv.id}
                        className="text-xs cursor-pointer"
                        onClick={() => setExpandedId(expandedId === inv.id ? null : inv.id)}
                      >
                        <TableCell className="font-medium text-foreground flex items-center gap-1.5">
                          {expandedId === inv.id ? (
                            <ChevronDown className="h-3 w-3 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="h-3 w-3 text-muted-foreground" />
                          )}
                          {inv.full_name}
                        </TableCell>
                        <TableCell>
                          <Badge variant={inv.investor_type === "direct" ? "default" : "secondary"} className="text-[10px]">
                            {inv.investor_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {inv.aum_display || formatAum(inv.aum)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {inv.advisor?.full_name || "—"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {inv.firm?.name || "—"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{inv.email || "—"}</TableCell>
                        <TableCell className="text-muted-foreground max-w-[200px] truncate">
                          {inv.address || "—"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px]">{inv.status}</Badge>
                        </TableCell>
                      </TableRow>
                      {expandedId === inv.id && (
                        <TableRow key={`${inv.id}-statements`}>
                          <TableCell colSpan={8} className="p-0 bg-muted/20">
                            <InvestorStatements investorId={inv.id} />
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <AddInvestorModal
        open={addOpen}
        onOpenChange={setAddOpen}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["investors"] })}
      />

      <UploadStatementsModal
        open={statementsOpen}
        onOpenChange={setStatementsOpen}
        investors={allInvestors.map((i) => ({ id: i.id, full_name: i.full_name, formidium_id: i.formidium_id }))}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["investors"] })}
        currentProfileId={effectiveProfileId}
      />

      <UploadTaxDocsModal
        open={taxDocsOpen}
        onOpenChange={setTaxDocsOpen}
        investors={allInvestors.map((i) => ({ id: i.id, full_name: i.full_name, formidium_id: i.formidium_id }))}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["investor-tax-docs"] })}
        currentProfileId={effectiveProfileId}
      />
    </CRMLayout>
  );
};

export default Investors;
