import { useState, useMemo } from "react";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { DollarSign } from "lucide-react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Search, Building2, ChevronLeft, ChevronDown, ChevronRight, Users, UserCheck, User,
  Mail, Phone, Linkedin, Globe, CreditCard, LayoutGrid, Table2, Filter, FileText, Sparkles,
} from "lucide-react";
import { InvestorStatements } from "@/components/InvestorStatements";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { PipelineEmailDialog, PipelineEmailContext } from "@/components/PipelineEmailDialog";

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
  advisor_id: string | null;
  advisor?: { id: string; full_name: string } | null;
};

function formatAum(aum: number): string {
  if (aum >= 1_000_000_000) return `$${(aum / 1_000_000_000).toFixed(1)}B`;
  if (aum >= 1_000_000) return `$${(aum / 1_000_000).toFixed(1)}M`;
  if (aum >= 1_000) return `$${(aum / 1_000).toFixed(0)}K`;
  return `$${aum}`;
}

function formatRelative(iso: string | undefined): string {
  if (!iso) return "—";
  const ms = Date.now() - new Date(iso).getTime();
  const days = Math.floor(ms / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "1d ago";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1mo ago" : `${months}mo ago`;
}

const statusStyle = (status: string) =>
  status === "Client" || status === "Active"
    ? "bg-success/15 text-success border-success/30"
    : status === "Prospect"
    ? "bg-primary/15 text-primary border-primary/30"
    : "bg-secondary text-muted-foreground border-border";

const ClientFirms = () => {
  const [search, setSearch] = useState("");
  const [selectedFirmId, setSelectedFirmId] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [custodianFilter, setCustodianFilter] = useState<string>("all");
  const [kpiFilter, setKpiFilter] = useState<string | null>(null);
  const [expandedInvestorId, setExpandedInvestorId] = useState<string | null>(null);
  const [emailContext, setEmailContext] = useState<PipelineEmailContext | null>(null);

  // Get firm IDs that have at least one investor linked
  const { data: clientFirmIds } = useQuery({
    queryKey: ["client-firm-ids"],
    queryFn: async () => {
      const { data } = await supabase
        .from("investors")
        .select("firm_id")
        .not("firm_id", "is", null);
      const ids = new Set((data || []).map((r) => r.firm_id).filter(Boolean));
      return [...ids] as string[];
    },
  });

  const { data: firms, isLoading } = useQuery({
    queryKey: ["client-firms", clientFirmIds],
    queryFn: async () => {
      if (!clientFirmIds || clientFirmIds.length === 0) return [];
      const { data } = await supabase
        .from("firms")
        .select("id, name, crd, city, state, aum, aum_display, custodian, advisor_count, status, website, linkedin_url, description, alts_exposure, num_clients, adv_notes, owner_id")
        .in("id", clientFirmIds)
        .order("name");
      return data || [];
    },
    enabled: !!clientFirmIds,
  });

  // Get investor counts + AUM per firm and per advisor
  const { data: investorAgg } = useQuery({
    queryKey: ["client-firm-investor-agg", clientFirmIds],
    queryFn: async () => {
      if (!clientFirmIds || clientFirmIds.length === 0) return { byFirm: {}, byAdvisor: {}, allCount: 0, allAum: 0, directCount: 0, directAum: 0 };
      const { data } = await supabase
        .from("investors")
        .select("firm_id, advisor_id, aum, investor_type");
      const byFirm: Record<string, { count: number; aum: number }> = {};
      const byAdvisor: Record<string, { count: number; aum: number }> = {};
      let allCount = 0;
      let allAum = 0;
      let directCount = 0;
      let directAum = 0;
      (data || []).forEach((r) => {
        allCount++;
        allAum += r.aum || 0;
        if (r.investor_type === "direct") {
          directCount++;
          directAum += r.aum || 0;
        }
        if (r.firm_id) {
          if (!byFirm[r.firm_id]) byFirm[r.firm_id] = { count: 0, aum: 0 };
          byFirm[r.firm_id].count++;
          byFirm[r.firm_id].aum += r.aum || 0;
        }
        if (r.advisor_id) {
          if (!byAdvisor[r.advisor_id]) byAdvisor[r.advisor_id] = { count: 0, aum: 0 };
          byAdvisor[r.advisor_id].count++;
          byAdvisor[r.advisor_id].aum += r.aum || 0;
        }
      });
      return { byFirm, byAdvisor, allCount, allAum, directCount, directAum };
    },
    enabled: !!clientFirmIds,
  });

  // Statement metrics per firm
  const { data: stmtMetrics } = useQuery({
    queryKey: ["client-firm-stmt-metrics", clientFirmIds],
    queryFn: async () => {
      if (!clientFirmIds || clientFirmIds.length === 0) return {};
      // Get all investors with their firm_id
      const { data: investors } = await supabase
        .from("investors")
        .select("id, firm_id")
        .not("firm_id", "is", null);
      const investorFirmMap: Record<string, string> = {};
      (investors || []).forEach((inv) => { if (inv.firm_id) investorFirmMap[inv.id] = inv.firm_id; });
      
      // Get all statements
      const { data: stmts } = await supabase
        .from("client_statements")
        .select("investor_id, period, file_path")
        .not("investor_id", "is", null);
      
      const byFirm: Record<string, { investorsWithStmts: Set<string>; totalInvestors: Set<string>; latestPeriod: string; pdfCount: number }> = {};
      
      // Initialize with all investors
      (investors || []).forEach((inv) => {
        if (!inv.firm_id) return;
        if (!byFirm[inv.firm_id]) byFirm[inv.firm_id] = { investorsWithStmts: new Set(), totalInvestors: new Set(), latestPeriod: "", pdfCount: 0 };
        byFirm[inv.firm_id].totalInvestors.add(inv.id);
      });
      
      (stmts || []).forEach((s) => {
        const firmId = s.investor_id ? investorFirmMap[s.investor_id] : null;
        if (!firmId || !byFirm[firmId]) return;
        byFirm[firmId].investorsWithStmts.add(s.investor_id!);
        if (s.period > byFirm[firmId].latestPeriod) byFirm[firmId].latestPeriod = s.period;
        if (s.file_path && !s.file_path.startsWith("pending")) byFirm[firmId].pdfCount++;
      });
      
      const result: Record<string, { coverage: string; latestPeriod: string; pdfCount: number }> = {};
      for (const [fid, v] of Object.entries(byFirm)) {
        result[fid] = {
          coverage: `${v.investorsWithStmts.size}/${v.totalInvestors.size}`,
          latestPeriod: v.latestPeriod,
          pdfCount: v.pdfCount,
        };
      }
      return result;
    },
    enabled: !!clientFirmIds,
  });

  const investorCounts = useMemo(() => {
    const map: Record<string, number> = {};
    if (investorAgg?.byFirm) {
      for (const [fid, v] of Object.entries(investorAgg.byFirm)) map[fid] = v.count;
    }
    return map;
  }, [investorAgg]);

  // Get advisors (profiles) linked to client firms
  const { data: firmAdvisors = [] } = useQuery({
    queryKey: ["client-firm-advisors", clientFirmIds],
    queryFn: async () => {
      if (!clientFirmIds || clientFirmIds.length === 0) return [];
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, email, job_title, phone, linkedin_url, firm_id, avatar_initials")
        .in("firm_id", clientFirmIds)
        .order("full_name");
      return data || [];
    },
    enabled: !!clientFirmIds,
  });

  // Direct investors (no advisor) per firm for card preview
  const { data: directInvestorsByFirm = {} } = useQuery({
    queryKey: ["client-firm-direct-investors", clientFirmIds],
    queryFn: async () => {
      if (!clientFirmIds || clientFirmIds.length === 0) return {};
      const { data } = await supabase
        .from("investors")
        .select("id, full_name, email, aum, aum_display, status, firm_id, investor_type")
        .in("firm_id", clientFirmIds)
        .eq("investor_type", "direct")
        .order("full_name");
      const map: Record<string, typeof data> = {};
      (data || []).forEach((inv) => {
        if (!inv.firm_id) return;
        if (!map[inv.firm_id]) map[inv.firm_id] = [];
        map[inv.firm_id].push(inv);
      });
      return map;
    },
    enabled: !!clientFirmIds,
  });

  // Last contact per firm (most recent investor updated_at)
  const { data: lastContactByFirm = {} } = useQuery({
    queryKey: ["client-firm-last-contact", clientFirmIds],
    queryFn: async () => {
      if (!clientFirmIds || clientFirmIds.length === 0) return {};
      const { data } = await supabase
        .from("investors")
        .select("firm_id, updated_at")
        .in("firm_id", clientFirmIds);
      const map: Record<string, string> = {};
      (data || []).forEach((r) => {
        if (!r.firm_id || !r.updated_at) return;
        if (!map[r.firm_id] || r.updated_at > map[r.firm_id]) map[r.firm_id] = r.updated_at;
      });
      return map;
    },
    enabled: !!clientFirmIds,
  });

  const advisorsByFirm = useMemo(() => {
    const map: Record<string, typeof firmAdvisors> = {};
    for (const a of firmAdvisors) {
      if (!a.firm_id) continue;
      if (!map[a.firm_id]) map[a.firm_id] = [];
      map[a.firm_id].push(a);
    }
    return map;
  }, [firmAdvisors]);

  // Investors for drill-down
  const { data: firmInvestors = [], isLoading: investorsLoading } = useQuery({
    queryKey: ["client-firm-investors", selectedFirmId],
    queryFn: async () => {
      if (!selectedFirmId) return [];
      const { data } = await supabase
        .from("investors")
        .select("*, advisor:advisor_id(id, full_name)")
        .eq("firm_id", selectedFirmId)
        .order("full_name");
      return (data || []) as unknown as InvestorRow[];
    },
    enabled: !!selectedFirmId,
  });

  const custodianOptions = useMemo(() => {
    const set = new Set((firms || []).map((f) => f.custodian).filter(Boolean));
    return [...set].sort();
  }, [firms]);

  // Team members for assignment dropdown
  const { data: teamProfiles = [] } = useQuery({
    queryKey: ["team-profiles-for-assignment"],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, job_title")
        .or("user_id.not.is.null,email.ilike.%@kellyparkcapital.com")
        .order("full_name");
      const seen = new Map<string, typeof data[0]>();
      (data || []).forEach(p => {
        if (!seen.has(p.full_name)) seen.set(p.full_name, p);
      });
      return Array.from(seen.values());
    },
  });

  const queryClient = useQueryClient();

  const handleAssignFirm = async (firmId: string, ownerId: string | null) => {
    const { error } = await supabase
      .from("firms")
      .update({ owner_id: ownerId })
      .eq("id", firmId);
    if (error) {
      toast({ title: "Error", description: "Failed to assign coverage.", variant: "destructive" });
    } else {
      toast({ title: "Coverage updated" });
      queryClient.invalidateQueries({ queryKey: ["client-firms"] });
    }
  };

  const ownerName = (ownerId: string | null) => {
    if (!ownerId) return null;
    return teamProfiles.find((p) => p.id === ownerId)?.full_name || null;
  };

  const filtered = (firms || []).filter((f) => {
    if (custodianFilter !== "all" && f.custodian !== custodianFilter) return false;
    if (kpiFilter === "Advisors" && !(advisorsByFirm[f.id]?.length)) return false;
    if (kpiFilter === "Investors" && !(investorCounts?.[f.id])) return false;
    if (kpiFilter === "Balances" && !(investorAgg?.byFirm[f.id]?.aum)) return false;
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      f.name.toLowerCase().includes(s) ||
      f.crd?.toLowerCase().includes(s) ||
      f.city?.toLowerCase().includes(s) ||
      f.state?.toLowerCase().includes(s) ||
      f.custodian?.toLowerCase().includes(s)
    );
  });

  const totalAum = filtered.reduce((sum, f) => sum + (f.aum || 0), 0);
  // Use global totals for KPI hero (includes investors without a firm link)
  const totalInvestors = investorAgg?.allCount ?? 0;
  const totalInvestorAum = investorAgg?.allAum ?? 0;
  const totalAdvisors = filtered.reduce((sum, f) => sum + (advisorsByFirm[f.id]?.length || 0), 0);

  const selectedFirm = firms?.find((f) => f.id === selectedFirmId);

  // ─── FIRM DETAIL / INVESTOR DRILL-DOWN ───
  if (selectedFirmId && selectedFirm) {
    const advisors = advisorsByFirm[selectedFirmId] || [];
    const investorAum = firmInvestors.reduce((sum, i) => sum + i.aum, 0);

    return (
      <CRMLayout>
        <div className="max-w-7xl mx-auto space-y-4">
          <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-muted-foreground" onClick={() => setSelectedFirmId(null)}>
            <ChevronLeft className="h-3 w-3" /> Back to Client Firms
          </Button>

          {/* Firm header */}
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-foreground">{selectedFirm.name}</h2>
              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
                {selectedFirm.crd && <span className="font-mono">CRD {selectedFirm.crd}</span>}
                {selectedFirm.city && <span>· {selectedFirm.city}, {selectedFirm.state}</span>}
                {selectedFirm.aum_display && <span>· {selectedFirm.aum_display}</span>}
                {selectedFirm.custodian && <span>· {selectedFirm.custodian}</span>}
              </div>
            </div>
            <Badge className={`text-xs font-medium border ${statusStyle(selectedFirm.status)}`}>{selectedFirm.status}</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: firm info */}
            <Card className="shadow-none border lg:col-span-4">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold">Firm Details</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">CRD</span><span className="font-mono font-medium">{selectedFirm.crd || "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">AUM</span><span className="font-medium">{selectedFirm.aum_display || "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Custodian</span><span className="font-medium">{selectedFirm.custodian || "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Location</span><span className="font-medium">{[selectedFirm.city, selectedFirm.state].filter(Boolean).join(", ") || "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Advisors</span><span className="font-medium">{selectedFirm.advisor_count || 0}</span></div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Coverage</span>
                  <Select
                    value={selectedFirm.owner_id || "unassigned"}
                    onValueChange={(val) => handleAssignFirm(selectedFirmId!, val === "unassigned" ? null : val)}
                  >
                    <SelectTrigger className="h-6 text-[10px] w-auto min-w-[110px] border-none bg-transparent p-0 pr-6 font-medium">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned" className="text-[10px]">Unassigned</SelectItem>
                      {teamProfiles.map((p) => (
                        <SelectItem key={p.id} value={p.id} className="text-[10px]">{p.full_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-between"><span className="text-muted-foreground">Investors</span><span className="font-medium">{investorCounts?.[selectedFirmId] || 0}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Investor AUM</span><span className="font-medium">{formatAum(investorAum)}</span></div>
                {selectedFirm.website && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Website</span>
                    <a href={selectedFirm.website.startsWith("http") ? selectedFirm.website : `https://${selectedFirm.website}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium flex items-center gap-1">
                      <Globe className="h-3 w-3" /> Visit
                    </a>
                  </div>
                )}
                {selectedFirm.description && (
                  <div className="pt-2 border-t">
                    <p className="text-muted-foreground leading-relaxed">{selectedFirm.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Right: investors table */}
            <Card className="shadow-none border lg:col-span-8">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold">Investors ({firmInvestors.length})</CardTitle>
                <p className="text-[10px] text-muted-foreground">All investors linked to {selectedFirm.name} · {formatAum(investorAum)} total AUM</p>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                {investorsLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
                  </div>
                ) : firmInvestors.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-6 text-center">No investors found</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Name</TableHead>
                        <TableHead className="text-xs">Type</TableHead>
                        <TableHead className="text-xs">AUM</TableHead>
                        <TableHead className="text-xs">Advisor</TableHead>
                        <TableHead className="text-xs">Email</TableHead>
                        <TableHead className="text-xs">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {firmInvestors.map((inv) => (
                        <>
                          <TableRow
                            key={inv.id}
                            className="text-xs cursor-pointer hover:bg-muted/50"
                            onClick={() => setExpandedInvestorId(expandedInvestorId === inv.id ? null : inv.id)}
                          >
                            <TableCell className="font-medium text-foreground flex items-center gap-1.5">
                              {expandedInvestorId === inv.id ? <ChevronDown className="h-3 w-3 text-muted-foreground" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                              {inv.full_name}
                            </TableCell>
                            <TableCell>
                              <Badge variant={inv.investor_type === "direct" ? "default" : "secondary"} className="text-[10px]">{inv.investor_type}</Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{inv.aum_display || formatAum(inv.aum)}</TableCell>
                            <TableCell className="text-muted-foreground">{inv.advisor?.full_name || "—"}</TableCell>
                            <TableCell className="text-muted-foreground">{inv.email || "—"}</TableCell>
                            <TableCell><Badge variant="outline" className="text-[10px]">{inv.status}</Badge></TableCell>
                          </TableRow>
                          {expandedInvestorId === inv.id && (
                            <TableRow key={`${inv.id}-stmts`}>
                              <TableCell colSpan={6} className="p-0 bg-muted/20">
                                <InvestorStatements investorId={inv.id} />
                              </TableCell>
                            </TableRow>
                          )}
                        </>
                      ))}
                    </TableBody>
                  </Table>
                )}

                {/* Advisors at this firm */}
                {advisors.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                        <UserCheck className="h-3 w-3" /> ADVISORS AT THIS FIRM ({advisors.length})
                      </h4>
                      {advisors.filter((a) => a.email).length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-[10px] gap-1 text-muted-foreground hover:text-primary"
                          onClick={() => {
                            const withEmail = advisors.filter((a) => a.email);
                            setEmailContext({
                              firmName: selectedFirm.name,
                              stage: "Active Client",
                              amount: investorAum > 0 ? formatAum(investorAum) : undefined,
                              allRecipients: withEmail.map((a) => ({ email: a.email!, name: a.full_name })),
                            });
                          }}
                        >
                          <Sparkles className="h-3 w-3" /> Email All
                        </Button>
                      )}
                    </div>
                    <div className="space-y-1">
                      {advisors.map((a) => {
                        const advAgg = investorAgg?.byAdvisor[a.id];
                        return (
                          <div key={a.id} className="flex items-center justify-between text-xs py-1.5 border-b border-border/50 last:border-0">
                            <div className="min-w-0">
                              <span className="font-medium text-foreground">{a.full_name}</span>
                              {a.job_title && <span className="text-muted-foreground ml-1">· {a.job_title}</span>}
                            </div>
                            <div className="flex items-center gap-3 shrink-0 ml-2">
                              {advAgg && (
                                <span className="text-muted-foreground font-medium">
                                  {formatAum(advAgg.aum)} <span className="text-muted-foreground/60">({advAgg.count})</span>
                                </span>
                              )}
                              {a.email && (
                                <button
                                  onClick={() => setEmailContext({
                                    advisorName: a.full_name,
                                    advisorEmail: a.email || undefined,
                                    firmName: selectedFirm.name,
                                    stage: "Active Client",
                                    amount: advAgg && advAgg.aum > 0 ? formatAum(advAgg.aum) : undefined,
                                  })}
                                  className="text-muted-foreground hover:text-primary transition-colors"
                                  title="Draft AI email"
                                >
                                  <Mail className="h-3 w-3" />
                                </button>
                              )}
                              {a.phone && <a href={`tel:${a.phone}`} className="text-muted-foreground hover:text-primary"><Phone className="h-3 w-3" /></a>}
                              {a.linkedin_url && <a href={a.linkedin_url} target="_blank" rel="noopener" className="text-muted-foreground hover:text-primary"><Linkedin className="h-3 w-3" /></a>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </CRMLayout>
    );
  }

  // ─── CARD COMPONENT ───
  const FirmCard = ({ firm }: { firm: NonNullable<typeof firms>[0] }) => {
    const isExpanded = expandedCards.has(firm.id);
    const advisors = advisorsByFirm[firm.id] || [];
    const directInvestors = directInvestorsByFirm[firm.id] || [];
    const invCount = investorCounts?.[firm.id] || 0;
    const firmBalance = investorAgg?.byFirm[firm.id]?.aum || 0;
    const toggleCard = () => setExpandedCards(prev => {
      const next = new Set(prev);
      next.has(firm.id) ? next.delete(firm.id) : next.add(firm.id);
      return next;
    });

    const metrics = stmtMetrics?.[firm.id];
    const lastContact = lastContactByFirm[firm.id];

    // Deterministic palette for avatar stack
    const avatarPalettes = [
      "bg-primary/15 text-primary border-primary/25",
      "bg-success/15 text-success border-success/25",
      "bg-amber-500/15 text-amber-700 border-amber-500/25",
      "bg-violet-500/15 text-violet-700 border-violet-500/25",
      "bg-sky-500/15 text-sky-700 border-sky-500/25",
    ];

    return (
      <Collapsible open={isExpanded} onOpenChange={toggleCard}>
        <Card className="relative overflow-hidden transition-all duration-200 hover:shadow-[var(--shadow-card-hover)] group">
          {/* Gold accent bar */}
          <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: "var(--gradient-gold)" }} />

          <CardHeader className="pb-4 pt-5 px-6">
            <div className="flex items-start justify-between gap-3">
              <CollapsibleTrigger asChild>
                <button className="flex items-start gap-3 text-left hover:opacity-80 transition-opacity flex-1 min-w-0">
                  {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 mt-1" /> : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />}
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-base font-semibold tracking-tight truncate">{firm.name}</CardTitle>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-muted-foreground">
                      {[firm.city, firm.state].filter(Boolean).join(", ") || "—"}
                      {firm.custodian && <><span className="text-muted-foreground/40">·</span><span className="truncate">{firm.custodian}</span></>}
                    </div>
                  </div>
                </button>
              </CollapsibleTrigger>
              <Badge className={`text-[10px] font-medium border shrink-0 ${statusStyle(firm.status)}`}>{firm.status}</Badge>
            </div>

            {/* Pipeline-card style stat strip */}
            <div className="mt-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-[9px] uppercase tracking-widest text-muted-foreground/70 font-medium">Balances</p>
                <p className="text-2xl font-bold tracking-tight text-foreground leading-tight" style={{ fontFamily: "var(--font-display)" }}>
                  {firmBalance > 0 ? formatAum(firmBalance) : "—"}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {invCount} investor{invCount !== 1 ? "s" : ""}
                  {lastContact && <> · last contact <span className="text-foreground/80 font-medium">{formatRelative(lastContact)}</span></>}
                </p>
              </div>

              {/* Advisor avatar stack */}
              {advisors.length > 0 && (
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[9px] uppercase tracking-widest text-muted-foreground/70 font-medium">Advisors</span>
                  <div className="flex -space-x-2">
                    {advisors.slice(0, 3).map((a, idx) => (
                      <Tooltip key={a.id}>
                        <TooltipTrigger asChild>
                          <div className={`w-7 h-7 rounded-full border-2 border-background flex items-center justify-center text-[10px] font-semibold ${avatarPalettes[idx % avatarPalettes.length]}`}>
                            {a.avatar_initials || a.full_name.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase()}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          <div className="font-medium">{a.full_name}</div>
                          {a.job_title && <div className="text-muted-foreground text-[10px]">{a.job_title}</div>}
                        </TooltipContent>
                      </Tooltip>
                    ))}
                    {advisors.length > 3 && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="w-7 h-7 rounded-full border-2 border-background bg-secondary text-muted-foreground flex items-center justify-center text-[10px] font-semibold">
                            +{advisors.length - 3}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs max-w-[200px]">
                          {advisors.slice(3).map(a => a.full_name).join(", ")}
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2 flex-wrap">
              {metrics && metrics.latestPeriod && (
                <Badge variant="secondary" className="text-[10px] bg-amber-500/10 text-amber-700 border-amber-500/20 px-2 py-0.5">
                  <FileText className="h-2.5 w-2.5 mr-1" /> {metrics.coverage} stmts · {metrics.pdfCount} PDFs
                </Badge>
              )}
              {advisors.length > 0 && (
                <div className="flex items-center gap-1.5 ml-auto">
                  {advisors[0].email && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-[11px] gap-1.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        const a = advisors[0];
                        setEmailContext({
                          advisorName: a.full_name,
                          advisorEmail: a.email || undefined,
                          firmName: firm.name,
                          stage: "Active Client",
                          amount: firmBalance > 0 ? formatAum(firmBalance) : undefined,
                        });
                      }}
                    >
                      <Sparkles className="h-3 w-3" /> AI Email
                    </Button>
                  )}
                  {advisors.filter((a) => a.email).length > 1 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-7 text-[11px] gap-1.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        const withEmail = advisors.filter((a) => a.email);
                        setEmailContext({
                          firmName: firm.name,
                          stage: "Active Client",
                          amount: firmBalance > 0 ? formatAum(firmBalance) : undefined,
                          allRecipients: withEmail.map((a) => ({ email: a.email!, name: a.full_name })),
                        });
                      }}
                    >
                      <Mail className="h-3 w-3" /> All
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardHeader>

          <CollapsibleContent>
            <CardContent className="space-y-4 text-sm pt-0 px-6 pb-6">
              {/* Quick info grid */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="flex justify-between bg-secondary/60 rounded-lg px-3 py-2">
                  <span className="text-muted-foreground">CRD</span>
                  <span className="font-mono font-medium">{firm.crd || "—"}</span>
                </div>
                <div className="flex justify-between bg-secondary/60 rounded-lg px-3 py-2">
                  <span className="text-muted-foreground">AUM</span>
                  <span className="font-medium">{firm.aum_display || "—"}</span>
                </div>
                <div className="flex justify-between bg-secondary/60 rounded-lg px-3 py-2">
                  <span className="text-muted-foreground">Custodian</span>
                  <span className="font-medium">{firm.custodian || "—"}</span>
                </div>
                <div className="flex justify-between bg-secondary/60 rounded-lg px-3 py-2">
                  <span className="text-muted-foreground">Location</span>
                  <span className="font-medium">{[firm.city, firm.state].filter(Boolean).join(", ") || "—"}</span>
                </div>
                <div className="col-span-2 flex items-center justify-between bg-secondary/60 rounded-lg px-3 py-2">
                  <span className="text-muted-foreground">Coverage</span>
                  <Select
                    value={firm.owner_id || "unassigned"}
                    onValueChange={(val) => handleAssignFirm(firm.id, val === "unassigned" ? null : val)}
                  >
                    <SelectTrigger className="h-6 text-[10px] w-auto min-w-[120px] border-none bg-transparent p-0 pr-6 font-medium">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned" className="text-[10px]">Unassigned</SelectItem>
                      {teamProfiles.map((p) => (
                        <SelectItem key={p.id} value={p.id} className="text-[10px]">{p.full_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {firm.description && (
                <p className="text-[11px] text-muted-foreground leading-relaxed">{firm.description}</p>
              )}

              {/* Advisors preview */}
              {advisors.length > 0 && (
                <div className="bg-primary/[0.03] border border-primary/10 rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-primary mb-2" style={{ fontFamily: "var(--font-display)" }}>
                    <UserCheck className="h-3.5 w-3.5" /> ADVISORS ({advisors.length})
                  </div>
                  {advisors.slice(0, 3).map((a) => {
                    const advAgg = investorAgg?.byAdvisor[a.id];
                    return (
                      <div key={a.id} className="flex items-center justify-between text-xs py-2 border-b border-primary/[0.06] last:border-0">
                        <div className="min-w-0">
                          <span className="font-medium text-foreground">{a.full_name}</span>
                          {a.job_title && <span className="text-muted-foreground ml-1.5">· {a.job_title}</span>}
                        </div>
                        <div className="flex items-center gap-3 shrink-0 ml-3">
                          {advAgg && <span className="text-muted-foreground font-medium font-mono text-[11px]">{formatAum(advAgg.aum)}</span>}
                          {a.email && (
                            <button
                              onClick={() => setEmailContext({
                                advisorName: a.full_name,
                                advisorEmail: a.email || undefined,
                                firmName: firm.name,
                                stage: "Active Client",
                                amount: firmBalance > 0 ? formatAum(firmBalance) : undefined,
                              })}
                              className="text-muted-foreground hover:text-primary transition-colors"
                              title="Draft AI email"
                            >
                              <Mail className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {a.linkedin_url && <a href={a.linkedin_url} target="_blank" rel="noopener" className="text-muted-foreground hover:text-primary transition-colors"><Linkedin className="h-3.5 w-3.5" /></a>}
                        </div>
                      </div>
                    );
                  })}
                  {advisors.length > 3 && <p className="text-[10px] text-muted-foreground pt-1">+ {advisors.length - 3} more</p>}
                </div>
              )}

              {/* Direct investors preview */}
              {directInvestors.length > 0 && (
                <div className="bg-success/[0.03] border border-success/10 rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-success mb-2" style={{ fontFamily: "var(--font-display)" }}>
                    <User className="h-3.5 w-3.5" /> DIRECT INVESTORS ({directInvestors.length})
                  </div>
                  {directInvestors.slice(0, 3).map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between text-xs py-2 border-b border-success/[0.06] last:border-0">
                      <div className="min-w-0">
                        <span className="font-medium text-foreground">{inv.full_name}</span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-3">
                        <span className="text-muted-foreground font-medium font-mono text-[11px]">{inv.aum_display || formatAum(inv.aum)}</span>
                        {inv.email && <a href={`mailto:${inv.email}`} className="text-muted-foreground hover:text-primary transition-colors"><Mail className="h-3.5 w-3.5" /></a>}
                      </div>
                    </div>
                  ))}
                  {directInvestors.length > 3 && <p className="text-[10px] text-muted-foreground pt-1">+ {directInvestors.length - 3} more</p>}
                </div>
              )}

              <Button variant="outline" size="sm" className="w-full h-8 text-xs gap-1.5 transition-colors" onClick={() => setSelectedFirmId(firm.id)}>
                <Building2 className="h-3 w-3" /> View Investors & Details
              </Button>
            </CardContent>
          </CollapsibleContent>
          {/* Bottom accent bar */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px]" style={{ background: "var(--gradient-gold)" }} />
        </Card>
      </Collapsible>
    );
  };

  // ─── MAIN LIST VIEW ───
  return (
    <CRMLayout>
      <TooltipProvider>
        <div className="max-w-7xl mx-auto space-y-6">

          {/* ── DARK NAVY HERO BANNER ── */}
          <div className="rounded-xl overflow-hidden" style={{ background: "var(--gradient-primary)" }}>
            <div className="px-6 pt-6 pb-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h1 className="text-lg font-semibold text-white/90 flex items-center gap-2 tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                    <Building2 className="h-5 w-5 text-white/60" />
                    CLIENT FIRMS
                  </h1>
                  <p className="text-xs text-white/50 mt-0.5">
                    {isLoading ? "Loading…" : `Portfolio overview · ${filtered.length} firms · ${totalInvestors} investors`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 border border-white/15 rounded-md p-0.5 bg-white/5">
                    <Button variant={viewMode === "cards" ? "default" : "ghost"} size="sm" className={`h-7 w-7 p-0 ${viewMode !== "cards" ? "text-white/60 hover:text-white hover:bg-white/10" : ""}`} onClick={() => setViewMode("cards")}>
                      <LayoutGrid className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant={viewMode === "table" ? "default" : "ghost"} size="sm" className={`h-7 w-7 p-0 ${viewMode !== "table" ? "text-white/60 hover:text-white hover:bg-white/10" : ""}`} onClick={() => setViewMode("table")}>
                      <Table2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/40" />
                    <Input
                      placeholder="Search name, CRD, custodian…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-8 w-56 bg-white/8 border-white/15 h-8 text-xs text-white placeholder:text-white/35 focus:border-white/30"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* KPI Stats Row inside banner */}
            {!isLoading && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.06] mt-4">
                {[
                  { icon: Building2, label: "Firms", value: filtered.length, filterKey: null as string | null },
                  { icon: UserCheck, label: "Advisors", value: totalAdvisors, filterKey: "Advisors" },
                  { icon: Users, label: "Investors", value: totalInvestors, filterKey: "Investors" },
                  { icon: DollarSign, label: "Total Balances", value: totalInvestorAum, abbreviate: true, prefix: "$", filterKey: "Balances" },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    className={`group relative px-6 py-5 text-left transition-all hover:bg-white/[0.06] ${
                      kpiFilter === kpi.filterKey && kpi.filterKey ? "bg-white/[0.08]" : "bg-white/[0.03]"
                    }`}
                    onClick={() => kpi.filterKey ? setKpiFilter(kpiFilter === kpi.filterKey ? null : kpi.filterKey) : undefined}
                  >
                    {kpiFilter === kpi.filterKey && kpi.filterKey && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: "var(--gradient-gold)" }} />
                    )}
                    <div className="flex items-center gap-2 mb-1">
                      <kpi.icon className="h-3.5 w-3.5 text-white/40" />
                      <span className="text-[10px] uppercase tracking-wider text-white/40 font-medium">{kpi.label}</span>
                    </div>
                    <p className="text-2xl font-bold text-white tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                      <AnimatedCounter
                        end={kpi.value}
                        prefix={kpi.prefix}
                        abbreviate={kpi.abbreviate}
                      />
                    </p>
                    {kpi.filterKey && (
                      <span className={`text-[9px] uppercase tracking-wider mt-1 inline-block ${kpiFilter === kpi.filterKey ? "text-amber-400/80" : "text-white/20 group-hover:text-white/40"}`}>
                        {kpiFilter === kpi.filterKey ? "✓ Filtered" : "Click to filter"}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter bar */}
          <div className="flex flex-wrap items-center gap-2">
             <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <Select value={custodianFilter} onValueChange={setCustodianFilter}>
              <SelectTrigger className="h-7 text-[10px] w-auto min-w-[140px] max-w-[220px]">
                <SelectValue placeholder="All Custodians" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Custodians</SelectItem>
                {custodianOptions.map((c) => (
                  <SelectItem key={c} value={c} className="text-[10px]">{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="grid gap-5 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}><CardContent className="p-8"><Skeleton className="h-28 w-full" /></CardContent></Card>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card>
              <CardContent className="p-16 text-center text-muted-foreground">
                No client firms found
              </CardContent>
            </Card>
          ) : viewMode === "cards" ? (
            <div className="space-y-6">
              {/* RIA Firm Cards */}
              <div className="grid gap-5 md:grid-cols-2">
                {filtered.map((firm) => (
                  <FirmCard key={firm.id} firm={firm} />
                ))}
              </div>

              {/* Divider */}
              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-border" />
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium" style={{ fontFamily: "var(--font-display)" }}>Direct Investors</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Direct Investors Card */}
              <div className="grid gap-5 md:grid-cols-2">
                <Card className="relative overflow-hidden transition-all duration-200 hover:shadow-[var(--shadow-card-hover)]">
                  <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: "var(--gradient-success)" }} />
                  <CardHeader className="pb-4 pt-5 px-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg font-semibold tracking-tight flex items-center gap-2.5">
                          Direct Investors
                        </CardTitle>
                        <div className="flex items-center gap-3 mt-2">
                          <Badge variant="secondary" className="text-[10px] bg-success/10 text-success border-success/20 px-2 py-0.5">
                            <Users className="h-2.5 w-2.5 mr-1" /> {investorAgg?.directCount ?? 0} investor{(investorAgg?.directCount ?? 0) !== 1 ? "s" : ""}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground" style={{ fontFamily: "var(--font-display)" }}>{formatAum(investorAgg?.directAum ?? 0)}</span>
                          <span className="text-muted-foreground/60">·</span>
                          <span>No RIA / advisor intermediary</span>
                        </div>
                      </div>
                      <Badge className="text-[10px] font-medium border bg-success/15 text-success border-success/30">Active</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 px-6 pb-6">
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="flex justify-between bg-secondary/60 rounded-lg px-3 py-2">
                        <span className="text-muted-foreground">Investors</span>
                        <span className="font-mono font-medium">{investorAgg?.directCount ?? 0}</span>
                      </div>
                      <div className="flex justify-between bg-secondary/60 rounded-lg px-3 py-2">
                        <span className="text-muted-foreground">Total Balance</span>
                        <span className="font-mono font-medium">{formatAum(investorAgg?.directAum ?? 0)}</span>
                      </div>
                      <div className="flex justify-between bg-secondary/60 rounded-lg px-3 py-2">
                        <span className="text-muted-foreground">Type</span>
                        <span className="font-medium">Direct</span>
                      </div>
                      <div className="flex justify-between bg-secondary/60 rounded-lg px-3 py-2">
                        <span className="text-muted-foreground">Avg Balance</span>
                        <span className="font-mono font-medium">{(investorAgg?.directCount ?? 0) > 0 ? formatAum(Math.round((investorAgg?.directAum ?? 0) / (investorAgg?.directCount ?? 1))) : "—"}</span>
                      </div>
                    </div>
                  </CardContent>
                  <div className="absolute bottom-0 left-0 right-0 h-[2px]" style={{ background: "var(--gradient-success)" }} />
                </Card>
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Firm Name</TableHead>
                      <TableHead>CRD</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Firm AUM</TableHead>
                      <TableHead>Investor Balance</TableHead>
                      <TableHead className="text-center">Investors</TableHead>
                      <TableHead className="text-center">Advisors</TableHead>
                      <TableHead>Coverage</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((firm) => (
                      <TableRow key={firm.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedFirmId(firm.id)}>
                        <TableCell className="font-medium">{firm.name}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{firm.crd || "—"}</TableCell>
                        <TableCell className="text-sm">{[firm.city, firm.state].filter(Boolean).join(", ") || "—"}</TableCell>
                        <TableCell className="text-sm">{firm.aum_display || "—"}</TableCell>
                        <TableCell className="text-sm font-medium">{formatAum(investorAgg?.byFirm[firm.id]?.aum || 0)}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary" className="text-xs">{investorCounts?.[firm.id] || 0}</Badge>
                        </TableCell>
                        <TableCell className="text-center text-sm">{firm.advisor_count || 0}</TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <Select
                            value={firm.owner_id || "unassigned"}
                            onValueChange={(val) => handleAssignFirm(firm.id, val === "unassigned" ? null : val)}
                          >
                            <SelectTrigger className="h-7 text-xs w-auto min-w-[120px]">
                              <SelectValue placeholder="Unassigned" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="unassigned" className="text-xs">Unassigned</SelectItem>
                              {teamProfiles.map((p) => (
                                <SelectItem key={p.id} value={p.id} className="text-xs">{p.full_name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Badge variant={firm.status === "Client" ? "default" : "outline"} className="text-xs">{firm.status}</Badge>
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
      <PipelineEmailDialog
        open={!!emailContext}
        onOpenChange={(o) => { if (!o) setEmailContext(null); }}
        context={emailContext}
      />
    </CRMLayout>
  );
};

export default ClientFirms;
