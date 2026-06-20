import { useState, useMemo, useCallback } from "react";
import { InvestorStatements } from "@/components/InvestorStatements";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Search, Users, UserCheck, ChevronLeft, ChevronDown, ChevronRight,
  Mail, Phone, Linkedin, Globe, Building2, LayoutGrid, Table2, Filter,
  Send, Loader2, Sparkles, FileText,
} from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { InlineEditField } from "@/components/InlineEditField";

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
};

function formatAum(aum: number): string {
  if (aum >= 1_000_000_000) return `$${(aum / 1_000_000_000).toFixed(1)}B`;
  if (aum >= 1_000_000) return `$${(aum / 1_000_000).toFixed(0)}M`;
  if (aum >= 1_000) return `$${(aum / 1_000).toFixed(0)}K`;
  return `$${aum}`;
}

const ClientAdvisors = () => {
  const [search, setSearch] = useState("");
  const [selectedAdvisorId, setSelectedAdvisorId] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sendingTaxId, setSendingTaxId] = useState<string | null>(null);
  const [expandedInvestorId, setExpandedInvestorId] = useState<string | null>(null);
  const [batchSending, setBatchSending] = useState(false);
  const [batchSendingTax, setBatchSendingTax] = useState(false);
  const [enriching, setEnriching] = useState(false);
  // Tax batch dialog state
  const [taxBatchDialogOpen, setTaxBatchDialogOpen] = useState(false);
  const [taxBatchSendToInvestor, setTaxBatchSendToInvestor] = useState(false);
  const [taxBatchSendToSean, setTaxBatchSendToSean] = useState(true);
  const [taxBatchSendToAdvisor, setTaxBatchSendToAdvisor] = useState(false);
  const [taxBatchBundleToAdvisor, setTaxBatchBundleToAdvisor] = useState(false);
  const [taxBatchSendToCoverage, setTaxBatchSendToCoverage] = useState(false);
  const [taxBatchBundleToCoverage, setTaxBatchBundleToCoverage] = useState(false);
  const [taxBatchBundleToSean, setTaxBatchBundleToSean] = useState(false);
  // Statement batch dialog state
  const [stmtBatchDialogOpen, setStmtBatchDialogOpen] = useState(false);
  const [stmtBatchSendToInvestor, setStmtBatchSendToInvestor] = useState(false);
  const [stmtBatchSendToSean, setStmtBatchSendToSean] = useState(true);
  const [stmtBatchSendToAdvisor, setStmtBatchSendToAdvisor] = useState(false);
  const [stmtBatchBundleToAdvisor, setStmtBatchBundleToAdvisor] = useState(false);
  const [stmtBatchSendToCoverage, setStmtBatchSendToCoverage] = useState(false);
  const [stmtBatchBundleToCoverage, setStmtBatchBundleToCoverage] = useState(false);
  const [stmtBatchBundleToSean, setStmtBatchBundleToSean] = useState(false);
  const queryClient = useQueryClient();

  // Get advisor IDs that have at least one investor linked
  const { data: clientAdvisorIds } = useQuery({
    queryKey: ["client-advisor-ids"],
    queryFn: async () => {
      const { data } = await supabase
        .from("investors")
        .select("advisor_id")
        .not("advisor_id", "is", null);
      const ids = new Set((data || []).map((r) => r.advisor_id).filter(Boolean));
      return [...ids] as string[];
    },
  });

  const { data: advisors, isLoading } = useQuery({
    queryKey: ["client-advisors", clientAdvisorIds],
    queryFn: async () => {
      if (!clientAdvisorIds || clientAdvisorIds.length === 0) return [];
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, email, phone, job_title, city, state, firm_id, crd, linkedin_url, bio")
        .in("id", clientAdvisorIds)
        .order("full_name");
      return data || [];
    },
    enabled: !!clientAdvisorIds,
  });

  // Get firm names for linked advisors
  const firmIds = [...new Set((advisors || []).map((a) => a.firm_id).filter(Boolean))] as string[];
  const { data: firmMap } = useQuery({
    queryKey: ["client-advisor-firms", firmIds],
    queryFn: async () => {
      if (firmIds.length === 0) return {};
      const { data } = await supabase
        .from("firms")
        .select("id, name, crd, aum_display, custodian, owner_id")
        .in("id", firmIds);
      const map: Record<string, { name: string; crd: string; aum_display: string; custodian: string; owner_id: string | null }> = {};
      (data || []).forEach((f) => { map[f.id] = { name: f.name, crd: f.crd, aum_display: f.aum_display, custodian: f.custodian, owner_id: f.owner_id }; });
      return map;
    },
    enabled: firmIds.length > 0,
  });

  // Get investor counts per advisor
  const { data: investorCounts } = useQuery({
    queryKey: ["client-advisor-investor-counts", clientAdvisorIds],
    queryFn: async () => {
      if (!clientAdvisorIds || clientAdvisorIds.length === 0) return {};
      const { data } = await supabase
        .from("investors")
        .select("advisor_id")
        .not("advisor_id", "is", null);
      const counts: Record<string, number> = {};
      (data || []).forEach((r) => {
        if (r.advisor_id) counts[r.advisor_id] = (counts[r.advisor_id] || 0) + 1;
      });
      return counts;
    },
    enabled: !!clientAdvisorIds,
  });

  // Investors for drill-down
  const { data: advisorInvestors = [], isLoading: investorsLoading } = useQuery({
    queryKey: ["client-advisor-investors", selectedAdvisorId],
    queryFn: async () => {
      if (!selectedAdvisorId) return [];
      const { data } = await supabase
        .from("investors")
        .select("*")
        .eq("advisor_id", selectedAdvisorId)
        .order("full_name");
      return (data || []) as unknown as InvestorRow[];
    },
    enabled: !!selectedAdvisorId,
  });

  // Fetch latest statement period per investor for send
  const investorIds = advisorInvestors.map((i) => i.id);
  const { data: latestStatements = {} } = useQuery({
    queryKey: ["latest-statements", selectedAdvisorId, investorIds],
    queryFn: async () => {
      if (investorIds.length === 0) return {};
      const { data } = await supabase
        .from("client_statements")
        .select("investor_id, period")
        .in("investor_id", investorIds)
        .order("period", { ascending: false });
      const map: Record<string, string> = {};
      (data || []).forEach((s) => {
        if (s.investor_id && !map[s.investor_id]) map[s.investor_id] = s.period;
      });
      return map;
    },
    enabled: investorIds.length > 0,
  });

  // Fetch latest tax year per investor
  const { data: latestTaxDocs = {} } = useQuery({
    queryKey: ["latest-tax-docs", selectedAdvisorId, investorIds],
    queryFn: async () => {
      if (investorIds.length === 0) return {};
      const { data } = await supabase
        .from("client_tax_documents")
        .select("investor_id, tax_year")
        .in("investor_id", investorIds)
        .order("tax_year", { ascending: false });
      const map: Record<string, number> = {};
      (data || []).forEach((d) => {
        if (d.investor_id && !map[d.investor_id]) map[d.investor_id] = d.tax_year;
      });
      return map;
    },
    enabled: investorIds.length > 0,
  });

  const filtered = (advisors || []).filter((a) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      a.full_name.toLowerCase().includes(s) ||
      a.email?.toLowerCase().includes(s) ||
      a.city?.toLowerCase().includes(s) ||
      (a.firm_id && firmMap?.[a.firm_id]?.name?.toLowerCase().includes(s))
    );
  });

  const totalInvestors = filtered.reduce((sum, a) => sum + (investorCounts?.[a.id] || 0), 0);
  const selectedAdvisor = advisors?.find((a) => a.id === selectedAdvisorId);
  const selectedFirm = selectedAdvisor?.firm_id ? firmMap?.[selectedAdvisor.firm_id] : null;
  const coverageOwnerId = selectedFirm?.owner_id || null;

  // Fetch coverage person profile
  const { data: coveragePerson } = useQuery({
    queryKey: ["coverage-person", coverageOwnerId],
    queryFn: async () => {
      if (!coverageOwnerId) return null;
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .eq("id", coverageOwnerId)
        .single();
      return data;
    },
    enabled: !!coverageOwnerId,
  });

  const handleSendStatement = async (investorId: string, investorName: string, overrideEmail?: string) => {
    const period = latestStatements[investorId];
    if (!period) {
      toast.error(`No statement found for ${investorName}`);
      return;
    }
    setSendingId(investorId);
    try {
      const ccEmails = selectedAdvisor?.email ? [selectedAdvisor.email] : [];
      const body: Record<string, unknown> = { investor_id: investorId, period, cc: ccEmails };
      if (overrideEmail) body.override_to = overrideEmail;
      const { data, error } = await supabase.functions.invoke("send-statement", {
        body,
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || "Send failed");
      const target = overrideEmail || investorName;
      toast.success(`Statement sent to ${target}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send statement");
    } finally {
      setSendingId(null);
    }
  };

  const handleSendTaxEstimate = async (investorId: string, investorName: string, overrideEmail?: string) => {
    const taxYear = latestTaxDocs[investorId];
    if (!taxYear) {
      toast.error(`No tax estimate found for ${investorName}`);
      return;
    }
    setSendingTaxId(investorId);
    try {
      const ccEmails = selectedAdvisor?.email ? [selectedAdvisor.email] : [];
      const body: Record<string, unknown> = { investor_id: investorId, tax_year: taxYear, cc: ccEmails };
      if (overrideEmail) body.override_to = overrideEmail;
      const { data, error } = await supabase.functions.invoke("send-tax-estimate", { body });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || "Send failed");
      const target = overrideEmail || investorName;
      toast.success(`Tax estimate sent to ${target}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send tax estimate");
    } finally {
      setSendingTaxId(null);
    }
  };

  const handleBatchSend = async () => {
    const sendable = advisorInvestors.filter((i) => i.email && latestStatements[i.id]);
    if (sendable.length === 0) {
      toast.error("No investors with statements to send");
      return;
    }
    if (!stmtBatchSendToInvestor && !stmtBatchSendToSean && !stmtBatchSendToAdvisor && !stmtBatchBundleToAdvisor && !stmtBatchSendToCoverage && !stmtBatchBundleToCoverage && !stmtBatchBundleToSean) {
      toast.error("Select at least one recipient");
      return;
    }
    setStmtBatchDialogOpen(false);
    setBatchSending(true);
    let sent = 0;
    let failed = 0;

    // Individual sends
    const recipients: string[] = [];
    if (stmtBatchSendToSean) recipients.push("sean");
    if (stmtBatchSendToInvestor) recipients.push("investor");
    if (stmtBatchSendToAdvisor) recipients.push("advisor");
    if (stmtBatchSendToCoverage && coveragePerson?.email) recipients.push("coverage");

    for (const inv of sendable) {
      for (const target of recipients) {
        if (target === "advisor" && !selectedAdvisor?.email) continue;
        if (target === "coverage" && !coveragePerson?.email) continue;
        try {
          const ccEmails = (target !== "advisor" && target !== "coverage" && selectedAdvisor?.email) ? [selectedAdvisor.email] : [];
          const body: Record<string, unknown> = {
            investor_id: inv.id,
            period: latestStatements[inv.id],
            cc: ccEmails,
          };
          if (target === "sean") body.override_to = "sean.westley@gmail.com";
          if (target === "advisor") body.override_to = selectedAdvisor!.email;
          if (target === "coverage") body.override_to = coveragePerson!.email;
          const { data, error } = await supabase.functions.invoke("send-statement", { body });
          if (error || !data?.success) throw new Error(data?.error || "Failed");
          sent++;
        } catch {
          failed++;
        }
      }
    }

    // Bundle sends
    const period = Object.values(latestStatements)[0];
    const investorIdsForBundle = sendable.map((i) => i.id);

    if (stmtBatchBundleToAdvisor && selectedAdvisor?.email) {
      try {
        const { data, error } = await supabase.functions.invoke("send-statements-bundle", {
          body: { investor_ids: investorIdsForBundle, period, advisor_email: selectedAdvisor.email, advisor_name: selectedAdvisor.full_name },
        });
        if (error || !data?.success) throw new Error(data?.error || "Failed");
        sent++;
        toast.success(`Bundled ${data.count} statements sent to ${selectedAdvisor.full_name}`);
      } catch (err: unknown) {
        failed++;
        toast.error(err instanceof Error ? err.message : "Failed to send bundle");
      }
    }

    if (stmtBatchBundleToCoverage && coveragePerson?.email) {
      try {
        const { data, error } = await supabase.functions.invoke("send-statements-bundle", {
          body: { investor_ids: investorIdsForBundle, period, advisor_email: coveragePerson.email, advisor_name: coveragePerson.full_name },
        });
        if (error || !data?.success) throw new Error(data?.error || "Failed");
        sent++;
        toast.success(`Bundled ${data.count} statements sent to ${coveragePerson.full_name}`);
      } catch (err: unknown) {
        failed++;
        toast.error(err instanceof Error ? err.message : "Failed to send bundle to coverage");
      }
    }

    if (stmtBatchBundleToSean) {
      try {
        const { data, error } = await supabase.functions.invoke("send-statements-bundle", {
          body: { investor_ids: investorIdsForBundle, period, advisor_email: "sean.westley@gmail.com", advisor_name: "Sean Westley" },
        });
        if (error || !data?.success) throw new Error(data?.error || "Failed");
        sent++;
        toast.success(`Bundled ${data.count} statements sent to Sean`);
      } catch (err: unknown) {
        failed++;
        toast.error(err instanceof Error ? err.message : "Failed to send bundle to Sean");
      }
    }

    setBatchSending(false);
    if (failed === 0) {
      toast.success(`${sent} statement${sent !== 1 ? "s" : ""} sent successfully`);
    } else {
      toast.warning(`${sent} sent, ${failed} failed`);
    }
  };

  const handleBatchSendTax = async () => {
    const sendable = advisorInvestors.filter((i) => i.email && latestTaxDocs[i.id]);
    if (sendable.length === 0) {
      toast.error("No investors with tax estimates to send");
      return;
    }
    if (!taxBatchSendToInvestor && !taxBatchSendToSean && !taxBatchSendToAdvisor && !taxBatchBundleToAdvisor && !taxBatchSendToCoverage && !taxBatchBundleToCoverage && !taxBatchBundleToSean) {
      toast.error("Select at least one recipient");
      return;
    }
    setTaxBatchDialogOpen(false);
    setBatchSendingTax(true);
    let sent = 0;
    let failed = 0;

    const recipients: string[] = [];
    if (taxBatchSendToSean) recipients.push("sean");
    if (taxBatchSendToInvestor) recipients.push("investor");
    if (taxBatchSendToAdvisor) recipients.push("advisor");
    if (taxBatchSendToCoverage && coveragePerson?.email) recipients.push("coverage");

    for (const inv of sendable) {
      for (const target of recipients) {
        if (target === "advisor" && !selectedAdvisor?.email) continue;
        if (target === "coverage" && !coveragePerson?.email) continue;
        try {
          const ccEmails = (target !== "advisor" && target !== "coverage" && selectedAdvisor?.email) ? [selectedAdvisor.email] : [];
          const body: Record<string, unknown> = {
            investor_id: inv.id,
            tax_year: latestTaxDocs[inv.id],
            cc: ccEmails,
          };
          if (target === "sean") body.override_to = "sean.westley@gmail.com";
          if (target === "advisor") body.override_to = selectedAdvisor!.email;
          if (target === "coverage") body.override_to = coveragePerson!.email;
          const { data, error } = await supabase.functions.invoke("send-tax-estimate", { body });
          if (error || !data?.success) throw new Error(data?.error || "Failed");
          sent++;
        } catch {
          failed++;
        }
      }
    }

    if (taxBatchBundleToAdvisor && selectedAdvisor?.email) {
      try {
        const taxYear = Object.values(latestTaxDocs)[0];
        const investorIdsArr = sendable.map((i) => i.id);
        const { data, error } = await supabase.functions.invoke("send-tax-estimates-bundle", {
          body: { investor_ids: investorIdsArr, tax_year: taxYear, advisor_email: selectedAdvisor.email, advisor_name: selectedAdvisor.full_name },
        });
        if (error || !data?.success) throw new Error(data?.error || "Failed");
        sent++;
        toast.success(`Bundled ${data.count} tax estimates sent to ${selectedAdvisor.full_name}`);
      } catch (err: unknown) {
        failed++;
        toast.error(err instanceof Error ? err.message : "Failed to send bundle");
      }
    }

    if (taxBatchBundleToCoverage && coveragePerson?.email) {
      try {
        const taxYear = Object.values(latestTaxDocs)[0];
        const investorIdsArr = sendable.map((i) => i.id);
        const { data, error } = await supabase.functions.invoke("send-tax-estimates-bundle", {
          body: { investor_ids: investorIdsArr, tax_year: taxYear, advisor_email: coveragePerson.email, advisor_name: coveragePerson.full_name },
        });
        if (error || !data?.success) throw new Error(data?.error || "Failed");
        sent++;
        toast.success(`Bundled ${data.count} tax estimates sent to ${coveragePerson.full_name}`);
      } catch (err: unknown) {
        failed++;
        toast.error(err instanceof Error ? err.message : "Failed to send bundle to coverage");
      }
    }

    if (taxBatchBundleToSean) {
      try {
        const taxYear = Object.values(latestTaxDocs)[0];
        const investorIdsArr = sendable.map((i) => i.id);
        const { data, error } = await supabase.functions.invoke("send-tax-estimates-bundle", {
          body: { investor_ids: investorIdsArr, tax_year: taxYear, advisor_email: "sean.westley@gmail.com", advisor_name: "Sean Westley" },
        });
        if (error || !data?.success) throw new Error(data?.error || "Failed");
        sent++;
        toast.success(`Bundled ${data.count} tax estimates sent to Sean`);
      } catch (err: unknown) {
        failed++;
        toast.error(err instanceof Error ? err.message : "Failed to send bundle to Sean");
      }
    }

    setBatchSendingTax(false);
    if (failed === 0) {
      toast.success(`${sent} tax estimate${sent !== 1 ? "s" : ""} sent successfully`);
    } else {
      toast.warning(`${sent} sent, ${failed} failed`);
    }
  };

  const updateAdvisorField = async (field: string, value: string) => {
    if (!selectedAdvisorId) return;
    const { error } = await supabase
      .from("profiles")
      .update({ [field]: value || null })
      .eq("id", selectedAdvisorId);
    if (error) {
      toast.error(`Failed to update ${field}`);
    } else {
      toast.success("Updated");
      queryClient.invalidateQueries({ queryKey: ["client-advisors"] });
    }
  };

  const handleEnrichAdvisor = async () => {
    if (!selectedAdvisorId || !selectedAdvisor) return;
    setEnriching(true);
    try {
      const { data, error } = await supabase.functions.invoke("deep-enrich", {
        body: { profileId: selectedAdvisorId },
      });
      if (error) throw error;
      toast.success(`Enriched ${selectedAdvisor.full_name}`);
      queryClient.invalidateQueries({ queryKey: ["client-advisors"] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Enrichment failed");
    } finally {
      setEnriching(false);
    }
  };

  // ─── ADVISOR DETAIL / INVESTOR DRILL-DOWN ───
  if (selectedAdvisorId && selectedAdvisor) {
    const firm = selectedAdvisor.firm_id ? firmMap?.[selectedAdvisor.firm_id] : null;
    const investorAum = advisorInvestors.reduce((sum, i) => sum + i.aum, 0);
    const sendableCount = advisorInvestors.filter((i) => i.email && latestStatements[i.id]).length;
    const sendableTaxCount = advisorInvestors.filter((i) => i.email && latestTaxDocs[i.id]).length;

    return (
      <CRMLayout>
        <div className="max-w-7xl mx-auto space-y-4">
          <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-muted-foreground" onClick={() => setSelectedAdvisorId(null)}>
            <ChevronLeft className="h-3 w-3" /> Back to Client Advisors
          </Button>

          {/* Advisor header */}
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <UserCheck className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-foreground">{selectedAdvisor.full_name}</h2>
              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
                {selectedAdvisor.job_title && <span>{selectedAdvisor.job_title}</span>}
                {firm && <span>· {firm.name}</span>}
                {selectedAdvisor.city && <span>· {selectedAdvisor.city}{selectedAdvisor.state ? `, ${selectedAdvisor.state}` : ""}</span>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                <Users className="h-3 w-3 mr-1" /> {investorCounts?.[selectedAdvisorId] || 0} investor{(investorCounts?.[selectedAdvisorId] || 0) !== 1 ? "s" : ""}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1.5"
                onClick={handleEnrichAdvisor}
                disabled={enriching}
              >
                {enriching ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                Enrich
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1.5"
                onClick={() => setStmtBatchDialogOpen(true)}
                disabled={batchSending || sendingId !== null || sendableCount === 0}
              >
                {batchSending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                Send All ({sendableCount})
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1.5"
                onClick={() => setTaxBatchDialogOpen(true)}
                disabled={batchSendingTax || sendingTaxId !== null || sendableTaxCount === 0}
              >
                {batchSendingTax ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileText className="h-3 w-3" />}
                Send All Tax ({sendableTaxCount})
              </Button>
            </div>
          </div>

          {/* Tax Batch Recipient Dialog */}
          <Dialog open={taxBatchDialogOpen} onOpenChange={setTaxBatchDialogOpen}>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle className="text-sm">Send All Tax Estimates</DialogTitle>
              </DialogHeader>
              <p className="text-xs text-muted-foreground">
                Choose who should receive the {sendableTaxCount} tax estimate{sendableTaxCount !== 1 ? "s" : ""}.
              </p>
              <div className="space-y-3 py-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox checked={taxBatchSendToSean} onCheckedChange={(v) => setTaxBatchSendToSean(!!v)} />
                  <span className="text-xs">sean.westley@gmail.com</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox checked={taxBatchSendToInvestor} onCheckedChange={(v) => setTaxBatchSendToInvestor(!!v)} />
                  <span className="text-xs">Each investor (account owner)</span>
                </label>
                <label className={`flex items-center gap-2 ${selectedAdvisor?.email ? "cursor-pointer" : "opacity-50 cursor-not-allowed"}`}>
                  <Checkbox
                    checked={taxBatchSendToAdvisor}
                    onCheckedChange={(v) => setTaxBatchSendToAdvisor(!!v)}
                    disabled={!selectedAdvisor?.email}
                  />
                  <span className="text-xs">
                    {selectedAdvisor?.full_name || "Advisor"} {selectedAdvisor?.email ? `(${selectedAdvisor.email})` : "(no email)"}
                  </span>
                </label>
                {coveragePerson && (
                  <label className={`flex items-center gap-2 ${coveragePerson.email ? "cursor-pointer" : "opacity-50 cursor-not-allowed"}`}>
                    <Checkbox
                      checked={taxBatchSendToCoverage}
                      onCheckedChange={(v) => setTaxBatchSendToCoverage(!!v)}
                      disabled={!coveragePerson.email}
                    />
                    <span className="text-xs">
                      {coveragePerson.full_name} (coverage) {coveragePerson.email ? `(${coveragePerson.email})` : "(no email)"}
                    </span>
                  </label>
                )}
                <div className="border-t pt-3 mt-1 space-y-3">
                  <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">Bundle — all PDFs in one email</p>
                  <label className={`flex items-center gap-2 ${selectedAdvisor?.email ? "cursor-pointer" : "opacity-50 cursor-not-allowed"}`}>
                    <Checkbox
                      checked={taxBatchBundleToAdvisor}
                      onCheckedChange={(v) => setTaxBatchBundleToAdvisor(!!v)}
                      disabled={!selectedAdvisor?.email}
                    />
                    <span className="text-xs">{selectedAdvisor?.full_name || "Advisor"}</span>
                  </label>
                  {coveragePerson && (
                    <label className={`flex items-center gap-2 ${coveragePerson.email ? "cursor-pointer" : "opacity-50 cursor-not-allowed"}`}>
                      <Checkbox
                        checked={taxBatchBundleToCoverage}
                        onCheckedChange={(v) => setTaxBatchBundleToCoverage(!!v)}
                        disabled={!coveragePerson.email}
                      />
                      <span className="text-xs">{coveragePerson.full_name} (coverage)</span>
                    </label>
                  )}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={taxBatchBundleToSean}
                      onCheckedChange={(v) => setTaxBatchBundleToSean(!!v)}
                    />
                    <span className="text-xs">sean.westley@gmail.com</span>
                  </label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" size="sm" onClick={() => setTaxBatchDialogOpen(false)}>Cancel</Button>
                <Button
                  size="sm"
                  onClick={handleBatchSendTax}
                  disabled={!taxBatchSendToInvestor && !taxBatchSendToSean && !taxBatchSendToAdvisor && !taxBatchBundleToAdvisor && !taxBatchSendToCoverage && !taxBatchBundleToCoverage && !taxBatchBundleToSean}
                  className="gap-1.5"
                >
                  <Send className="h-3 w-3" /> Send
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Statement Batch Recipient Dialog */}
          <Dialog open={stmtBatchDialogOpen} onOpenChange={setStmtBatchDialogOpen}>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle className="text-sm">Send All Statements</DialogTitle>
              </DialogHeader>
              <p className="text-xs text-muted-foreground">
                Choose who should receive the {sendableCount} statement{sendableCount !== 1 ? "s" : ""}.
              </p>
              <div className="space-y-3 py-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox checked={stmtBatchSendToSean} onCheckedChange={(v) => setStmtBatchSendToSean(!!v)} />
                  <span className="text-xs">sean.westley@gmail.com</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox checked={stmtBatchSendToInvestor} onCheckedChange={(v) => setStmtBatchSendToInvestor(!!v)} />
                  <span className="text-xs">Each investor (account owner)</span>
                </label>
                <label className={`flex items-center gap-2 ${selectedAdvisor?.email ? "cursor-pointer" : "opacity-50 cursor-not-allowed"}`}>
                  <Checkbox
                    checked={stmtBatchSendToAdvisor}
                    onCheckedChange={(v) => setStmtBatchSendToAdvisor(!!v)}
                    disabled={!selectedAdvisor?.email}
                  />
                  <span className="text-xs">
                    {selectedAdvisor?.full_name || "Advisor"} {selectedAdvisor?.email ? `(${selectedAdvisor.email})` : "(no email)"}
                  </span>
                </label>
                {coveragePerson && (
                  <label className={`flex items-center gap-2 ${coveragePerson.email ? "cursor-pointer" : "opacity-50 cursor-not-allowed"}`}>
                    <Checkbox
                      checked={stmtBatchSendToCoverage}
                      onCheckedChange={(v) => setStmtBatchSendToCoverage(!!v)}
                      disabled={!coveragePerson.email}
                    />
                    <span className="text-xs">
                      {coveragePerson.full_name} (coverage) {coveragePerson.email ? `(${coveragePerson.email})` : "(no email)"}
                    </span>
                  </label>
                )}
                <div className="border-t pt-3 mt-1 space-y-3">
                  <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">Bundle — all PDFs in one email</p>
                  <label className={`flex items-center gap-2 ${selectedAdvisor?.email ? "cursor-pointer" : "opacity-50 cursor-not-allowed"}`}>
                    <Checkbox
                      checked={stmtBatchBundleToAdvisor}
                      onCheckedChange={(v) => setStmtBatchBundleToAdvisor(!!v)}
                      disabled={!selectedAdvisor?.email}
                    />
                    <span className="text-xs">{selectedAdvisor?.full_name || "Advisor"}</span>
                  </label>
                  {coveragePerson && (
                    <label className={`flex items-center gap-2 ${coveragePerson.email ? "cursor-pointer" : "opacity-50 cursor-not-allowed"}`}>
                      <Checkbox
                        checked={stmtBatchBundleToCoverage}
                        onCheckedChange={(v) => setStmtBatchBundleToCoverage(!!v)}
                        disabled={!coveragePerson.email}
                      />
                      <span className="text-xs">{coveragePerson.full_name} (coverage)</span>
                    </label>
                  )}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={stmtBatchBundleToSean}
                      onCheckedChange={(v) => setStmtBatchBundleToSean(!!v)}
                    />
                    <span className="text-xs">sean.westley@gmail.com</span>
                  </label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" size="sm" onClick={() => setStmtBatchDialogOpen(false)}>Cancel</Button>
                <Button
                  size="sm"
                  onClick={handleBatchSend}
                  disabled={!stmtBatchSendToInvestor && !stmtBatchSendToSean && !stmtBatchSendToAdvisor && !stmtBatchBundleToAdvisor && !stmtBatchSendToCoverage && !stmtBatchBundleToCoverage && !stmtBatchBundleToSean}
                  className="gap-1.5"
                >
                  <Send className="h-3 w-3" /> Send
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: advisor info — inline editable */}
            <Card className="shadow-none border lg:col-span-4">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold">Advisor Details</CardTitle>
                <p className="text-[9px] text-muted-foreground">Click any value to edit</p>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Email</span>
                  <InlineEditField value={selectedAdvisor.email || ""} onSave={(v) => updateAdvisorField("email", v)} placeholder="Add email" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Phone</span>
                  <InlineEditField value={selectedAdvisor.phone || ""} onSave={(v) => updateAdvisorField("phone", v)} placeholder="Add phone" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Title</span>
                  <InlineEditField value={selectedAdvisor.job_title || ""} onSave={(v) => updateAdvisorField("job_title", v)} placeholder="Add title" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Firm</span>
                  <span className="font-medium">{firm?.name || "—"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">CRD</span>
                  <InlineEditField value={selectedAdvisor.crd || ""} onSave={(v) => updateAdvisorField("crd", v)} placeholder="Add CRD" className="font-mono" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">City</span>
                  <InlineEditField value={selectedAdvisor.city || ""} onSave={(v) => updateAdvisorField("city", v)} placeholder="Add city" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">State</span>
                  <InlineEditField value={selectedAdvisor.state || ""} onSave={(v) => updateAdvisorField("state", v)} placeholder="Add state" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">LinkedIn</span>
                  <InlineEditField value={selectedAdvisor.linkedin_url || ""} onSave={(v) => updateAdvisorField("linkedin_url", v)} placeholder="Add URL" />
                </div>
                <div className="flex justify-between"><span className="text-muted-foreground">Investors</span><span className="font-medium">{investorCounts?.[selectedAdvisorId] || 0}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Investor AUM</span><span className="font-medium">{formatAum(investorAum)}</span></div>
                <div className="pt-2 border-t">
                  <span className="text-muted-foreground block mb-1">Notes</span>
                  <InlineEditField value={selectedAdvisor.bio || ""} onSave={(v) => updateAdvisorField("bio", v)} placeholder="Add notes…" />
                </div>
              </CardContent>
            </Card>

            {/* Right: investors table */}
            <Card className="shadow-none border lg:col-span-8">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold">Investors ({advisorInvestors.length})</CardTitle>
                <p className="text-[10px] text-muted-foreground">All investors advised by {selectedAdvisor.full_name} · {formatAum(investorAum)} total AUM</p>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                {investorsLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
                  </div>
                ) : advisorInvestors.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-6 text-center">No investors found</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Name</TableHead>
                        <TableHead className="text-xs">Type</TableHead>
                        <TableHead className="text-xs">AUM</TableHead>
                        <TableHead className="text-xs">Email</TableHead>
                        <TableHead className="text-xs">Statement</TableHead>
                        <TableHead className="text-xs text-right">Send Statement</TableHead>
                        <TableHead className="text-xs text-right">Send Tax Est.</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {advisorInvestors.map((inv) => {
                        const hasPeriod = !!latestStatements[inv.id];
                        const hasTax = !!latestTaxDocs[inv.id];
                        const isSending = sendingId === inv.id;
                        const isSendingTax = sendingTaxId === inv.id;
                        const isExpanded = expandedInvestorId === inv.id;
                        return (
                          <>
                          <TableRow key={inv.id} className="text-xs cursor-pointer hover:bg-muted/40" onClick={() => setExpandedInvestorId(isExpanded ? null : inv.id)}>
                            <TableCell className="font-medium text-foreground">
                              <span className="flex items-center gap-1">
                                {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                                {inv.full_name}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge variant={inv.investor_type === "direct" ? "default" : "secondary"} className="text-[10px]">{inv.investor_type}</Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{inv.aum_display || formatAum(inv.aum)}</TableCell>
                            <TableCell className="text-muted-foreground">{inv.email || "—"}</TableCell>
                            <TableCell>
                              {hasPeriod ? (
                                <Badge variant="outline" className="text-[10px] font-mono">{latestStatements[inv.id]}</Badge>
                              ) : (
                                <span className="text-muted-foreground italic">None</span>
                              )}
                            </TableCell>
                            {/* Send Statement dropdown */}
                            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 text-[10px] gap-1 px-2"
                                    disabled={!hasPeriod || !inv.email || sendingId !== null || batchSending}
                                  >
                                    {isSending ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <Send className="h-3 w-3" />
                                    )}
                                    Send
                                    <ChevronDown className="h-2.5 w-2.5 ml-0.5" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="text-xs min-w-[180px]">
                                  <DropdownMenuItem onClick={() => handleSendStatement(inv.id, inv.full_name)}>
                                    <Mail className="h-3 w-3 mr-2" /> {inv.full_name} (Investor)
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    disabled={!selectedAdvisor?.email}
                                    onClick={() => selectedAdvisor?.email && handleSendStatement(inv.id, inv.full_name, selectedAdvisor.email)}
                                  >
                                    <UserCheck className="h-3 w-3 mr-2" /> {selectedAdvisor?.full_name || "Advisor"} {selectedAdvisor?.email ? "" : "(no email)"}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleSendStatement(inv.id, inv.full_name, "sean.westley@gmail.com")}>
                                    <Mail className="h-3 w-3 mr-2" /> sean.westley@gmail.com
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                            {/* Send Tax Estimate dropdown */}
                            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 text-[10px] gap-1 px-2"
                                    disabled={!hasTax || !inv.email || sendingTaxId !== null || batchSending}
                                  >
                                    {isSendingTax ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <FileText className="h-3 w-3" />
                                    )}
                                    Tax
                                    <ChevronDown className="h-2.5 w-2.5 ml-0.5" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="text-xs min-w-[180px]">
                                  <DropdownMenuItem onClick={() => handleSendTaxEstimate(inv.id, inv.full_name)}>
                                    <Mail className="h-3 w-3 mr-2" /> {inv.full_name} (Investor)
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    disabled={!selectedAdvisor?.email}
                                    onClick={() => selectedAdvisor?.email && handleSendTaxEstimate(inv.id, inv.full_name, selectedAdvisor.email)}
                                  >
                                    <UserCheck className="h-3 w-3 mr-2" /> {selectedAdvisor?.full_name || "Advisor"} {selectedAdvisor?.email ? "" : "(no email)"}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleSendTaxEstimate(inv.id, inv.full_name, "sean.westley@gmail.com")}>
                                    <Mail className="h-3 w-3 mr-2" /> sean.westley@gmail.com
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                          {isExpanded && (
                            <TableRow key={`${inv.id}-stmts`}>
                              <TableCell colSpan={7} className="p-0 bg-muted/20">
                                <InvestorStatements investorId={inv.id} />
                              </TableCell>
                            </TableRow>
                          )}
                          </>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </CRMLayout>
    );
  }

  // ─── CARD COMPONENT ───
  const AdvisorCard = ({ advisor }: { advisor: NonNullable<typeof advisors>[0] }) => {
    const isExpanded = expandedCards.has(advisor.id);
    const firm = advisor.firm_id ? firmMap?.[advisor.firm_id] : null;
    const invCount = investorCounts?.[advisor.id] || 0;
    const toggleCard = () => setExpandedCards(prev => {
      const next = new Set(prev);
      next.has(advisor.id) ? next.delete(advisor.id) : next.add(advisor.id);
      return next;
    });

    const updateField = async (field: string, value: string) => {
      const { error } = await supabase
        .from("profiles")
        .update({ [field]: value || null })
        .eq("id", advisor.id);
      if (error) {
        toast.error(`Failed to update ${field}`);
      } else {
        toast.success("Updated");
        queryClient.invalidateQueries({ queryKey: ["client-advisors"] });
      }
    };

    return (
      <Collapsible open={isExpanded} onOpenChange={toggleCard}>
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-primary/40" />

          <CardHeader className="pb-3 pt-4">
            <div className="flex items-start justify-between">
              <CollapsibleTrigger asChild>
                <button className="flex items-center gap-2 text-left hover:opacity-80 transition-opacity">
                  {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-muted-foreground" />
                      {advisor.full_name}
                      {invCount > 0 && (
                        <Badge variant="secondary" className="text-[10px] bg-success/10 text-success border-success/20">
                          <Users className="h-2.5 w-2.5 mr-0.5" /> {invCount} investor{invCount !== 1 ? "s" : ""}
                        </Badge>
                      )}
                    </CardTitle>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      {advisor.job_title && <span>{advisor.job_title}</span>}
                      {firm && <span>· {firm.name}</span>}
                      {advisor.crd && <span>· <span className="font-mono">CRD {advisor.crd}</span></span>}
                      {advisor.state && <span>· {advisor.state}</span>}
                    </div>
                  </div>
                </button>
              </CollapsibleTrigger>
              <div className="flex items-center gap-1.5">
                {advisor.linkedin_url && (
                  <a href={advisor.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary" onClick={(e) => e.stopPropagation()}>
                    <Linkedin className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </CardHeader>

          <CollapsibleContent>
            <CardContent className="space-y-3 text-sm pt-0">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex justify-between items-center bg-muted/30 rounded px-2 py-1.5">
                  <span className="text-muted-foreground">Email</span>
                  <InlineEditField value={advisor.email || ""} onSave={(v) => updateField("email", v)} placeholder="Add email" className="text-right" />
                </div>
                <div className="flex justify-between items-center bg-muted/30 rounded px-2 py-1.5">
                  <span className="text-muted-foreground">Phone</span>
                  <InlineEditField value={advisor.phone || ""} onSave={(v) => updateField("phone", v)} placeholder="Add phone" />
                </div>
                <div className="flex justify-between items-center bg-muted/30 rounded px-2 py-1.5">
                  <span className="text-muted-foreground">CRD</span>
                  <InlineEditField value={advisor.crd || ""} onSave={(v) => updateField("crd", v)} placeholder="Add CRD" className="font-mono" />
                </div>
                <div className="flex justify-between items-center bg-muted/30 rounded px-2 py-1.5">
                  <span className="text-muted-foreground">City</span>
                  <InlineEditField value={advisor.city || ""} onSave={(v) => updateField("city", v)} placeholder="Add city" />
                </div>
                <div className="flex justify-between items-center bg-muted/30 rounded px-2 py-1.5">
                  <span className="text-muted-foreground">State</span>
                  <InlineEditField value={advisor.state || ""} onSave={(v) => updateField("state", v)} placeholder="Add state" />
                </div>
              </div>

              {/* Firm info */}
              {firm && (
                <div className="bg-primary/5 border border-primary/15 rounded-md p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-primary mb-1">
                    <Building2 className="h-3 w-3" /> FIRM
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span className="font-medium">{firm.name}</span></div>
                    {firm.crd && <div className="flex justify-between"><span className="text-muted-foreground">CRD</span><span className="font-mono font-medium">{firm.crd}</span></div>}
                    {firm.aum_display && <div className="flex justify-between"><span className="text-muted-foreground">AUM</span><span className="font-medium">{firm.aum_display}</span></div>}
                    {firm.custodian && <div className="flex justify-between"><span className="text-muted-foreground">Custodian</span><span className="font-medium">{firm.custodian}</span></div>}
                  </div>
                </div>
              )}

              <div className="text-[10px] text-muted-foreground leading-relaxed italic flex items-start gap-1">
                <span>📋</span>
                <InlineEditField value={advisor.bio || ""} onSave={(v) => updateField("bio", v)} placeholder="Add notes…" />
              </div>

              <Button variant="outline" size="sm" className="w-full h-7 text-xs gap-1.5" onClick={() => setSelectedAdvisorId(advisor.id)}>
                <Users className="h-3 w-3" /> View Investors & Details
              </Button>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    );
  };

  // ─── MAIN LIST VIEW ───
  return (
    <CRMLayout>
      <TooltipProvider>
        <div className="max-w-7xl mx-auto space-y-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-primary" />
                Client Advisors
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isLoading ? "Loading…" : `${filtered.length} advisor${filtered.length !== 1 ? "s" : ""} · ${totalInvestors} investors`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 border rounded-md p-0.5">
                <Button variant={viewMode === "cards" ? "default" : "ghost"} size="sm" className="h-7 w-7 p-0" onClick={() => setViewMode("cards")}>
                  <LayoutGrid className="h-3.5 w-3.5" />
                </Button>
                <Button variant={viewMode === "table" ? "default" : "ghost"} size="sm" className="h-7 w-7 p-0" onClick={() => setViewMode("table")}>
                  <Table2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search name, email, firm…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 w-56 bg-card border h-8 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-24 w-full" /></CardContent></Card>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center text-muted-foreground">
                No client advisors found
              </CardContent>
            </Card>
          ) : viewMode === "cards" ? (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((advisor) => (
                <AdvisorCard key={advisor.id} advisor={advisor} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Firm</TableHead>
                      <TableHead>CRD</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="text-center">Investors</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((advisor) => (
                      <TableRow key={advisor.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedAdvisorId(advisor.id)}>
                        <TableCell className="font-medium">{advisor.full_name}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{advisor.job_title || "—"}</TableCell>
                        <TableCell className="text-sm">{(advisor.firm_id && firmMap?.[advisor.firm_id]?.name) || "—"}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{advisor.crd || "—"}</TableCell>
                        <TableCell className="text-sm">{[advisor.city, advisor.state].filter(Boolean).join(", ") || "—"}</TableCell>
                        <TableCell className="text-sm">{advisor.email || "—"}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary" className="text-xs">{investorCounts?.[advisor.id] || 0}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      </TooltipProvider>
    </CRMLayout>
  );
};

export default ClientAdvisors;
