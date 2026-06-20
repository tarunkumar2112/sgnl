import { useState, useMemo, useEffect } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Search, Building2, Star, Shield, Phone, Mail, MessageSquare, Calendar, FileText, ChevronLeft, Package, Send, Plus, Loader2, Sparkles, Globe, Users, ArrowUpDown, Filter,
  Zap, Target, AlertTriangle, TrendingUp, RefreshCw, Brain, Settings2, UserCheck, Linkedin, CreditCard, ChevronDown, ChevronRight, LayoutGrid, Table2, Trash2, Clock,
} from "lucide-react";
import { InlineEditField } from "@/components/InlineEditField";
import { products } from "@/data/products";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useActivity } from "@/contexts/ActivityContext";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useImpersonate } from "@/contexts/ImpersonateContext";
import { z } from "zod";
import { DeleteConfirmDialog } from "@/components/DeleteConfirmDialog";
import { HistoricalContextTab } from "@/components/HistoricalContextTab";
import { AgenticOpportunitiesPanel } from "@/components/firms/AgenticOpportunitiesPanel";

const addFirmSchema = z.object({
  name: z.string().trim().min(1, "Firm name is required").max(200),
  crd: z.string().trim().regex(/^\d*$/, "CRD must be numeric").max(20),
  aum: z.number().min(0).default(0),
  custodian: z.string().trim().max(100).default(""),
  tier: z.number().min(1).max(3).default(2),
  city: z.string().trim().max(100).default(""),
  state: z.string().trim().max(2).default(""),
  status: z.enum(["Active", "Prospect", "Inactive"]).default("Prospect"),
});

type FirmIntelRow = {
  id: string;
  firm_id: string;
  stance: string | null;
  uses_alternatives: boolean | null;
  recent_sentiment: string | null;
  kpc_hook: string | null;
  red_flags: string | null;
  blog_posts_analyzed: number;
  analyzed_at: string;
  lead_score: number | null;
  perplexity_summary: string | null;
  mentions_private_credit: boolean | null;
  mentions_passive_only: boolean | null;
  investment_committee: string | null;
  target_urls_scraped: string[] | null;
  sec_registration_status?: string | null;
  sec_crd?: string | null;
  sec_num_accounts?: number | null;
  executives_found?: number | null;
};

type FirmExecutive = {
  id: string;
  firm_id: string;
  full_name: string;
  title: string | null;
  email: string | null;
  linkedin_url: string | null;
  seniority: string | null;
};

type FirmRow = {
  id: string;
  name: string;
  crd: string;
  aum: number;
  aum_display: string;
  custodian: string;
  tier: number;
  city: string;
  state: string;
  advisor_count: number;
  status: string;
  last_contacted: string | null;
  created_at: string;
  updated_at: string;
  allocation_pct: number;
  opportunity_aum: number;
  opportunity_aum_display: string;
  website: string | null;
  industry: string | null;
  description: string | null;
  employee_count: number | null;
  linkedin_url: string | null;
  alts_exposure: string | null;
  num_clients: string | null;
  adv_notes: string | null;
  owner_id: string | null;
  firm_intel: FirmIntelRow[] | null;
};

function firmRowToUI(f: FirmRow) {
  return {
    id: f.id,
    name: f.name,
    crd: f.crd,
    aum: f.aum,
    aumDisplay: f.aum_display || formatAum(f.aum),
    custodian: f.custodian,
    tier: f.tier as 1 | 2 | 3,
    city: f.city,
    state: f.state,
    advisorCount: f.advisor_count,
    status: f.status as "Active" | "Prospect" | "Inactive",
    lastContacted: f.last_contacted || "",
    allocationPct: f.allocation_pct ?? 5,
    opportunityAum: f.opportunity_aum ?? 0,
    opportunityAumDisplay: f.opportunity_aum_display || "",
    website: f.website || null,
    industry: f.industry || null,
    description: f.description || null,
    employeeCount: f.employee_count || null,
    linkedinUrl: f.linkedin_url || null,
    altsExposure: f.alts_exposure || "",
    numClients: f.num_clients || "",
    advNotes: f.adv_notes || "",
    ownerId: f.owner_id || null,
    firmIntel: f.firm_intel && f.firm_intel.length > 0 ? f.firm_intel[0] : null,
    updatedAt: f.updated_at || "",
    createdAt: f.created_at || "",
  };
}

function formatAum(aum: number): string {
  if (aum >= 1_000_000_000) return `$${(aum / 1_000_000_000).toFixed(1)}B`;
  if (aum >= 1_000_000) return `$${(aum / 1_000_000).toFixed(0)}M`;
  if (aum >= 1_000) return `$${(aum / 1_000).toFixed(0)}K`;
  return `$${aum}`;
}

const tierLabel = (tier: number) => tier === 1 ? "T1" : tier === 2 ? "T2" : "T3";
const tierStyle = (tier: number) =>
  tier === 1 ? "bg-primary/15 text-primary border-primary/30" :
  tier === 2 ? "bg-warning/15 text-warning border-warning/30" :
  "bg-secondary text-muted-foreground border-border";

const statusStyle = (status: string) =>
  status === "Active" ? "bg-success/15 text-success border-success/30" :
  status === "Prospect" ? "bg-primary/15 text-primary border-primary/30" :
  "bg-secondary text-muted-foreground border-border";

const scoreColor = (score: number) => {
  if (score >= 70) return "text-green-600 bg-green-500/10 border-green-200";
  if (score >= 40) return "text-yellow-600 bg-yellow-500/10 border-yellow-200";
  return "text-red-600 bg-red-500/10 border-red-200";
};
const scoreBarColor = (score: number) => score >= 70 ? "bg-green-500" : score >= 40 ? "bg-yellow-500" : "bg-red-500";
const scoreLabel = (score: number) => score >= 70 ? "Hot Lead" : score >= 40 ? "Warm" : "Cold";

const timelineIcon = (type: string) => {
  switch (type) {
    case "call": return <Phone className="h-3 w-3" />;
    case "email": return <Mail className="h-3 w-3" />;
    case "meeting": return <Calendar className="h-3 w-3" />;
    case "note": return <MessageSquare className="h-3 w-3" />;
    default: return <FileText className="h-3 w-3" />;
  }
};
const timelineColor = (type: string) => {
  switch (type) {
    case "call": return "bg-success/15 text-success border-success/30";
    case "email": return "bg-primary/15 text-primary border-primary/30";
    case "meeting": return "bg-warning/15 text-warning border-warning/30";
    default: return "bg-secondary text-muted-foreground border-border";
  }
};

const altsOptions = ["Very High", "High", "Moderate-High", "Moderate", "Low-Moderate", "Low"];

const altsStyle = (alts: string) => {
  switch (alts) {
    case "Very High": return "bg-primary/15 text-primary border-primary/30";
    case "High": return "bg-success/15 text-success border-success/30";
    case "Moderate-High": return "bg-warning/15 text-warning border-warning/30";
    case "Low": return "bg-destructive/15 text-destructive border-destructive/30";
    default: return "bg-secondary text-muted-foreground border-border";
  }
};

type FirmUI = ReturnType<typeof firmRowToUI>;

const Firms = () => {
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<number | null>(null);
  const [custodianFilter, setCustodianFilter] = useState<string>("all");
  const [altsFilter, setAltsFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<string>("score");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 50;
  const [selectedFirm, setSelectedFirm] = useState<FirmUI | null>(null);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { getByFirm, primaryContacts } = useActivity();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: currentProfile } = useCurrentProfile();
  const { impersonating } = useImpersonate();
  const isAdmin = !impersonating && (currentProfile?.role === 'admin' || currentProfile?.role === 'superuser' || currentProfile?.email === 'swestley@kellyparkcapital.com');
  const effectiveProfileId = impersonating?.id || currentProfile?.id;

  // Fetch firm IDs owned by effective user (via their contacts)
  const { data: ownedFirmIds } = useQuery({
    queryKey: ["owned-firm-ids", effectiveProfileId],
    queryFn: async () => {
      if (!effectiveProfileId) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("firm_id")
        .eq("owner_id", effectiveProfileId)
        .not("firm_id", "is", null);
      if (error) throw error;
      return [...new Set((data || []).map(p => p.firm_id).filter(Boolean))] as string[];
    },
    enabled: !!effectiveProfileId && !isAdmin,
  });

  // Add Firm modal state
  const [addOpen, setAddOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formCrd, setFormCrd] = useState("");
  const [formAum, setFormAum] = useState("");
  const [formCustodian, setFormCustodian] = useState("");
  const [formTier, setFormTier] = useState("2");
  const [formCity, setFormCity] = useState("");
  const [formState, setFormState] = useState("");
  const [formStatus, setFormStatus] = useState("Prospect");
  const [formAllocPct, setFormAllocPct] = useState("5");
  const [formOppAum, setFormOppAum] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Firm enrichment state
  const [enrichingFirm, setEnrichingFirm] = useState(false);
  // Distribution modal state
  const [distOpen, setDistOpen] = useState(false);
  const [distProductSearch, setDistProductSearch] = useState("");
  const [selectedDistProducts, setSelectedDistProducts] = useState<Set<string>>(new Set());
  const [selectedDistAdvisors, setSelectedDistAdvisors] = useState<Set<string>>(new Set());

  // Intel card state
  const [buildingCardId, setBuildingCardId] = useState<string | null>(null);
  const [bulkAnalyzing, setBulkAnalyzing] = useState(false);
  const [expandedExecs, setExpandedExecs] = useState<Set<string>>(new Set());
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [editingLimit, setEditingLimit] = useState(false);
  const [limitInput, setLimitInput] = useState("");
  const [researchingContacts, setResearchingContacts] = useState(false);
  const [selectedFirmIds, setSelectedFirmIds] = useState<Set<string>>(new Set());
  const [emailGroupOpen, setEmailGroupOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FirmUI | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const handleDeleteFirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from("firms").delete().eq("id", deleteTarget.id);
    setDeleting(false);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }
    setDeleteTarget(null);
    if (selectedFirm?.id === deleteTarget.id) setSelectedFirm(null);
    await queryClient.invalidateQueries({ queryKey: ["firms"] });
    toast({ title: "Deleted", description: `${deleteTarget.name} removed.` });
  };

  const handleBulkDeleteFirms = async () => {
    if (selectedFirmIds.size === 0) return;
    setBulkDeleting(true);
    const ids = [...selectedFirmIds];
    const { error } = await supabase.from("firms").delete().in("id", ids);
    setBulkDeleting(false);
    if (error) {
      toast({ title: "Bulk delete failed", description: error.message, variant: "destructive" });
      return;
    }
    setBulkDeleteOpen(false);
    clearSelection();
    if (selectedFirm && ids.includes(selectedFirm.id)) setSelectedFirm(null);
    await queryClient.invalidateQueries({ queryKey: ["firms"] });
    toast({ title: "Deleted", description: `${ids.length} firm${ids.length !== 1 ? "s" : ""} removed.` });
  };

  // LinkedIn connections from localStorage
  const linkedInConnections = useMemo(() => {
    try {
      const raw = localStorage.getItem("linkedin_connections");
      if (!raw) return [] as { fullName: string; company: string }[];
      return JSON.parse(raw) as { fullName: string; company: string }[];
    } catch { return [] as { fullName: string; company: string }[]; }
  }, []);

  // Fetch firms with intel
  const { data: firmsList = [], isLoading } = useQuery({
    queryKey: ["firms"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("firms")
        .select("*, firm_intel(*)")
        .order("name");
      if (error) throw error;
      return ((data || []) as unknown as FirmRow[]).map(f => ({
        ...f,
        firm_intel: f.firm_intel ? (Array.isArray(f.firm_intel) ? f.firm_intel : [f.firm_intel]) : null,
      })).map(firmRowToUI);
    },
  });

  // Auto-select firm from ?firm=<name> URL param (e.g. from Pipeline card link)
  useEffect(() => {
    const target = searchParams.get("firm");
    if (!target || !firmsList.length || selectedFirm) return;
    const norm = (s: string) => s.toLowerCase().trim();
    const match = firmsList.find(f => norm(f.name) === norm(target))
      ?? firmsList.find(f => norm(f.name).includes(norm(target)));
    if (match) {
      setSelectedFirm(match);
      const next = new URLSearchParams(searchParams);
      next.delete("firm");
      setSearchParams(next, { replace: true });
    }
  }, [firmsList, searchParams, selectedFirm, setSearchParams]);



  // Team members for coverage assignment
  const { data: teamProfiles = [] } = useQuery({
    queryKey: ["team-profiles-for-firm-assignment"],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, job_title")
        .or("user_id.not.is.null,email.ilike.%@kellyparkcapital.com")
        .order("full_name");
      // Deduplicate by full_name, prefer entries with user_id
      const seen = new Map<string, typeof data[0]>();
      (data || []).forEach(p => {
        if (!seen.has(p.full_name)) seen.set(p.full_name, p);
      });
      return Array.from(seen.values());
    },
  });

  const handleAssignFirm = async (firmId: string, ownerId: string | null) => {
    const { error } = await supabase
      .from("firms")
      .update({ owner_id: ownerId })
      .eq("id", firmId);
    if (error) {
      toast({ title: "Error", description: "Failed to assign coverage.", variant: "destructive" });
    } else {
      toast({ title: "Coverage updated" });
      queryClient.invalidateQueries({ queryKey: ["firms"] });
    }
  };

  // Executives for expanded firms
  const { data: executives = [] } = useQuery({
    queryKey: ["firm-executives", [...expandedExecs]],
    queryFn: async () => {
      if (expandedExecs.size === 0) return [];
      const { data, error } = await supabase
        .from("firm_executives")
        .select("id, firm_id, full_name, title, email, linkedin_url, seniority")
        .in("firm_id", [...expandedExecs])
        .order("seniority", { ascending: true });
      if (error) throw error;
      return (data || []) as FirmExecutive[];
    },
    enabled: expandedExecs.size > 0,
  });

  // Contacts from profiles linked to firms (from Deep Contact Research)
  const { data: firmContacts = [] } = useQuery({
    queryKey: ["firm-profile-contacts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, job_title, phone, linkedin_url, photo_url, firm_id")
        .not("firm_id", "is", null)
        .order("full_name");
      if (error) throw error;
      return data || [];
    },
  });

  // Group contacts by firm_id for quick lookup
  const contactsByFirm = useMemo(() => {
    const map: Record<string, typeof firmContacts> = {};
    for (const c of firmContacts) {
      if (!c.firm_id) continue;
      if (!map[c.firm_id]) map[c.firm_id] = [];
      map[c.firm_id].push(c);
    }
    return map;
  }, [firmContacts]);

  // Selected firms' contacts for group email
  const selectedContacts = useMemo(() => {
    const contacts: typeof firmContacts = [];
    for (const firmId of selectedFirmIds) {
      const fc = contactsByFirm[firmId] || [];
      contacts.push(...fc.filter(c => c.email));
    }
    return contacts;
  }, [selectedFirmIds, contactsByFirm]);

  const toggleFirmSelection = (firmId: string) => {
    setSelectedFirmIds(prev => {
      const next = new Set(prev);
      next.has(firmId) ? next.delete(firmId) : next.add(firmId);
      return next;
    });
  };

  const selectAllVisible = () => {
    const allIds = new Set(paginatedFirms.map(f => f.id));
    setSelectedFirmIds(allIds);
  };

  const clearSelection = () => setSelectedFirmIds(new Set());

  // Budget info
  const { data: budgetInfo } = useQuery({
    queryKey: ["daily-budget"],
    queryFn: async () => {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const [{ count }, { data: setting }] = await Promise.all([
        supabase.from("api_logs").select("id", { count: "exact", head: true }).eq("action", "build-firm-card").gte("created_at", todayStart.toISOString()),
        supabase.from("app_settings").select("value").eq("key", "daily_analysis_limit").single(),
      ]);
      return { used: count || 0, limit: parseInt(setting?.value || "200", 10) };
    },
    refetchInterval: 30000,
  });
  const budgetExhausted = budgetInfo ? budgetInfo.used >= budgetInfo.limit : false;

  // Add firm mutation
  const addFirmMutation = useMutation({
    mutationFn: async () => {
      const aumNum = formAum ? parseFloat(formAum.replace(/[^0-9.]/g, "")) * (formAum.toLowerCase().includes("b") ? 1_000_000_000 : formAum.toLowerCase().includes("m") ? 1_000_000 : 1) : 0;
      const parsed = addFirmSchema.parse({
        name: formName, crd: formCrd, aum: aumNum,
        custodian: formCustodian, tier: parseInt(formTier),
        city: formCity, state: formState.toUpperCase(), status: formStatus,
      });
      const pct = parseFloat(formAllocPct) || 5;
      const oppAum = formOppAum ? parseFloat(formOppAum.replace(/[^0-9.]/g, "")) * (formOppAum.toLowerCase().includes("b") ? 1_000_000_000 : formOppAum.toLowerCase().includes("m") ? 1_000_000 : 1) : Math.round(parsed.aum * (pct / 100));
      const oppDisplay = formOppAum || formatAum(oppAum);
      const { error } = await supabase.from("firms").insert({
        name: parsed.name, crd: parsed.crd, aum: parsed.aum, aum_display: formatAum(parsed.aum),
        custodian: parsed.custodian, tier: parsed.tier, city: parsed.city, state: parsed.state,
        status: parsed.status, allocation_pct: pct, opportunity_aum: oppAum, opportunity_aum_display: oppDisplay,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["firms"] });
      toast({ title: "Firm added", description: `${formName} added as ${formStatus}.` });
      resetForm(); setAddOpen(false);
    },
    onError: (err: unknown) => {
      const msg = err instanceof z.ZodError ? err.errors.map(e => e.message).join(", ") : err instanceof Error ? err.message : "Unknown error";
      toast({ title: "Failed to add firm", description: msg, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormName(""); setFormCrd(""); setFormAum(""); setFormCustodian("");
    setFormTier("2"); setFormCity(""); setFormState(""); setFormStatus("Prospect");
    setFormAllocPct("5"); setFormOppAum(""); setFormErrors({});
  };

  const handleAddFirm = () => {
    try {
      const aumNum = formAum ? parseFloat(formAum.replace(/[^0-9.]/g, "")) * (formAum.toLowerCase().includes("b") ? 1_000_000_000 : formAum.toLowerCase().includes("m") ? 1_000_000 : 1) : 0;
      addFirmSchema.parse({ name: formName, crd: formCrd, aum: aumNum, custodian: formCustodian, tier: parseInt(formTier), city: formCity, state: formState.toUpperCase(), status: formStatus });
      setFormErrors({}); addFirmMutation.mutate();
    } catch (err) {
      if (err instanceof z.ZodError) {
        const errs: Record<string, string> = {};
        err.errors.forEach(e => { errs[e.path[0] as string] = e.message; });
        setFormErrors(errs);
      }
    }
  };

  // Mutual connections map
  const mutualMap = useMemo(() => {
    const map: Record<string, { count: number; names: string[] }> = {};
    if (linkedInConnections.length === 0 || firmsList.length === 0) return map;
    const normFn = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
    for (const firm of firmsList) {
      const normFirm = normFn(firm.name);
      if (!normFirm) continue;
      const matches = linkedInConnections.filter(c => {
        if (!c.company) return false;
        const normComp = normFn(c.company);
        return normComp.includes(normFirm) || normFirm.includes(normComp);
      });
      if (matches.length > 0) map[firm.id] = { count: matches.length, names: matches.slice(0, 5).map(m => m.fullName) };
    }
    return map;
  }, [firmsList, linkedInConnections]);

  const custodianOptions = useMemo(() => {
    const set = new Set<string>();
    firmsList.forEach(f => { if (f.custodian && f.custodian !== "N/A") set.add(f.custodian); });
    return Array.from(set).sort();
  }, [firmsList]);

  const filtered = useMemo(() => {
    // Ownership filter: non-admin sees only firms linked to their contacts
    const ownershipFiltered = isAdmin
      ? firmsList
      : ownedFirmIds
        ? firmsList.filter(f => ownedFirmIds.includes(f.id))
        : []; // Still loading ownership data — show nothing until ready

    let result = ownershipFiltered.filter(f => {
      const matchesSearch = !search || f.name.toLowerCase().includes(search.toLowerCase()) || f.crd.includes(search) || f.custodian.toLowerCase().includes(search.toLowerCase());
      const matchesTier = !tierFilter || f.tier === tierFilter;
      const matchesCustodian = custodianFilter === "all" || f.custodian === custodianFilter;
      const matchesAlts = altsFilter === "all" || f.altsExposure === altsFilter;
      return matchesSearch && matchesTier && matchesCustodian && matchesAlts;
    });
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "name": cmp = a.name.localeCompare(b.name); break;
        case "aum": cmp = a.aum - b.aum; break;
        case "tier": cmp = a.tier - b.tier; break;
        case "score": cmp = (a.firmIntel?.lead_score || 0) - (b.firmIntel?.lead_score || 0); break;
        case "custodian": cmp = a.custodian.localeCompare(b.custodian); break;
        case "alts": cmp = (altsOptions.indexOf(a.altsExposure) === -1 ? 99 : altsOptions.indexOf(a.altsExposure)) - (altsOptions.indexOf(b.altsExposure) === -1 ? 99 : altsOptions.indexOf(b.altsExposure)); break;
        default: cmp = a.name.localeCompare(b.name);
      }
      return sortDir === "desc" ? -cmp : cmp;
    });
    return result;
  }, [search, tierFilter, custodianFilter, altsFilter, sortField, sortDir, firmsList]);

  const analyzedFirms = filtered.filter(f => f.firmIntel !== null);
  const unanalyzedFirms = filtered.filter(f => f.firmIntel === null);
  const hotLeads = analyzedFirms.filter(f => (f.firmIntel?.lead_score || 0) >= 70);
  const eligibleForBulk = unanalyzedFirms.filter(f => f.tier !== 3);

  // Search-centric "Recent Prospects" — 20 most-recently-updated Prospect firms,
  // hidden behind the search box. Becomes the default tab.
  const recentProspects = useMemo(() => {
    const prospects = filtered.filter(f => f.status === "Prospect");
    const sorted = [...prospects].sort((a, b) => {
      const aHot = (a.firmIntel?.lead_score || 0) >= 70 ? 1 : 0;
      const bHot = (b.firmIntel?.lead_score || 0) >= 70 ? 1 : 0;
      if (aHot !== bHot) return bHot - aHot;
      const at = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const bt = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return bt - at;
    });
    // If user is searching, show all matches; otherwise cap to 20
    return search.trim().length > 0 ? sorted : sorted.slice(0, 20);
  }, [filtered, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(page, totalPages);
  const paginatedFirms = filtered.slice((safeCurrentPage - 1) * PAGE_SIZE, safeCurrentPage * PAGE_SIZE);

  const resetPage = () => setPage(1);

  // Intel actions
  const handleBuildCard = async (firmId: string) => {
    setBuildingCardId(firmId);
    try {
      const { data, error } = await supabase.functions.invoke("build-firm-card", { body: { firmId } });
      if (error) throw error;
      if (data?.tierGated) { toast({ title: "Tier 3 restricted", description: data.error, variant: "destructive" }); return; }
      if (data?.budgetExceeded) { toast({ title: "Daily limit reached", description: data.error, variant: "destructive" }); return; }
      if (!data?.success) throw new Error(data?.error || "Card build failed");
      const sources = data.sources || {};
      toast({ title: "🃏 Firm Card Complete", description: `Score: ${data.leadScore}/100 · ${data.executivesFound} execs · Apollo: ${sources.apollo ? "✓" : "✗"} · Firecrawl: ${sources.firecrawl ? "✓" : "✗"} · SEC: ${sources.perplexity ? "✓" : "✗"}` });
      setExpandedExecs(prev => new Set([...prev, firmId]));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["firms"] }),
        queryClient.invalidateQueries({ queryKey: ["daily-budget"] }),
        queryClient.invalidateQueries({ queryKey: ["firm-executives"] }),
      ]);
    } catch (err: unknown) {
      toast({ title: "Card build failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally { setBuildingCardId(null); }
  };

  const [bulkProgress, setBulkProgress] = useState({ done: 0, total: 0 });

  const handleBulkAnalyze = async () => {
    const batch = eligibleForBulk.slice(0, 50);
    setBulkAnalyzing(true);
    setBulkProgress({ done: 0, total: batch.length });
    let done = 0;
    for (const firm of batch) {
      if (budgetInfo && (budgetInfo.used + done) >= budgetInfo.limit) {
        toast({ title: "Budget limit reached", description: "Stopping bulk analysis.", variant: "destructive" }); break;
      }
      try {
        const { data } = await supabase.functions.invoke("build-firm-card", { body: { firmId: firm.id } });
        if (data?.success) done++;
        if (data?.budgetExceeded) break;
      } catch { /* continue */ }
      setBulkProgress({ done, total: batch.length });
      await new Promise(r => setTimeout(r, 1000));
    }
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["firms"] }),
      queryClient.invalidateQueries({ queryKey: ["firm-intel"] }),
      queryClient.invalidateQueries({ queryKey: ["firm-executives"] }),
      queryClient.invalidateQueries({ queryKey: ["daily-budget"] }),
    ]);
    toast({ title: "Bulk analysis complete", description: `Built ${done} of ${batch.length} firm cards.` });
    setBulkAnalyzing(false);
    setBulkProgress({ done: 0, total: 0 });
  };

  const handleDeepContactResearch = async () => {
    const wesnetFirms = filtered.filter(f => f.description?.includes("growth") || f.description?.includes("Fastest") || f.description?.includes("FA Mag") || f.description?.includes("Grower") || f.description?.includes("Fee-Only") || f.description?.includes("M&A") || f.description?.includes("New AUM") || f.description?.includes("Study") || f.description?.includes("Accts"));
    const targetFirms = wesnetFirms.length > 0 ? wesnetFirms : filtered;
    if (targetFirms.length === 0) {
      toast({ title: "No firms to research", variant: "destructive" });
      return;
    }
    setResearchingContacts(true);
    try {
      let totalSaved = 0;
      let totalFound = 0;
      let totalUnverified = 0;
      const batchSize = 10;
      for (let i = 0; i < targetFirms.length; i += batchSize) {
        const batch = targetFirms.slice(i, i + batchSize);
        const { data, error } = await supabase.functions.invoke("research-firm-contacts", {
          body: { firmIds: batch.map(f => f.id) },
        });
        if (error) throw error;
        if (data) {
          totalSaved += data.total_contacts_saved || 0;
          totalFound += data.total_contacts_found || 0;
          totalUnverified += data.total_skipped_unverified || 0;
        }
        toast({
          title: `Batch ${Math.floor(i / batchSize) + 1} complete`,
          description: `Processed ${Math.min(i + batchSize, targetFirms.length)}/${targetFirms.length} firms…`,
        });
      }
      toast({
        title: "Deep Contact Research Complete",
        description: `Found ${totalFound} contacts · Saved ${totalSaved} verified · Skipped ${totalUnverified} unverified`,
      });
      await queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Research failed";
      toast({ title: "Research failed", description: msg, variant: "destructive" });
    } finally {
      setResearchingContacts(false);
    }
  };

  const handleUpdateLimit = async () => {
    const newLimit = parseInt(limitInput, 10);
    if (isNaN(newLimit) || newLimit < 1) return;
    await supabase.from("app_settings").upsert({ key: "daily_analysis_limit", value: String(newLimit) });
    await queryClient.invalidateQueries({ queryKey: ["daily-budget"] });
    setEditingLimit(false);
    toast({ title: "Limit updated", description: `Daily analysis limit set to ${newLimit}` });
  };

  const toggleExecs = (firmId: string) => {
    setExpandedExecs(prev => { const next = new Set(prev); next.has(firmId) ? next.delete(firmId) : next.add(firmId); return next; });
  };

  // Distribution helpers
  const openDistModal = () => {
    if (!selectedFirm) return;
    setSelectedDistAdvisors(new Set()); setSelectedDistProducts(new Set()); setDistProductSearch(""); setDistOpen(true);
  };
  const handleSendToGroup = () => {
    if (!selectedFirm || selectedDistProducts.size === 0) return;
    toast({ title: "Package sent", description: `${selectedDistProducts.size} product${selectedDistProducts.size !== 1 ? "s" : ""} prepared for ${selectedFirm.name}.` });
    setDistOpen(false);
  };
  const filteredDistProducts = products.filter(p => !distProductSearch || p.name.toLowerCase().includes(distProductSearch.toLowerCase()) || p.strategy.toLowerCase().includes(distProductSearch.toLowerCase()));

  // ─── DETAIL VIEW ───
  if (selectedFirm) {
    const firmTimeline = getByFirm(selectedFirm.id);
    return (
      <>
      <CRMLayout>
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-muted-foreground" onClick={() => setSelectedFirm(null)}>
              <ChevronLeft className="h-3 w-3" /> Back to Firms
            </Button>
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setDeleteTarget(selectedFirm)}>
              <Trash2 className="h-3 w-3" /> Delete Firm
            </Button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <Card className="shadow-none border lg:col-span-4">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-semibold text-sm">{selectedFirm.name}</h2>
                      {selectedFirm.linkedinUrl && (
                        <a href={selectedFirm.linkedinUrl} target="_blank" rel="noopener noreferrer" title="LinkedIn">
                          <svg className="h-3.5 w-3.5 text-[#0A66C2] hover:opacity-80" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                        </a>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground">{selectedFirm.city}, {selectedFirm.state}</p>
                  </div>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between"><span className="text-muted-foreground">CRD#</span><span className="font-display font-medium">{selectedFirm.crd}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Custodian</span><span className="font-medium">{selectedFirm.custodian}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Total AUM</span><span className="font-display font-medium">{selectedFirm.aumDisplay}</span></div>
                  {selectedFirm.website && (
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">Website</span>
                      <a href={selectedFirm.website.startsWith("http") ? selectedFirm.website : `https://${selectedFirm.website}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 text-xs">
                        <Globe className="h-3 w-3" />{selectedFirm.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                      </a>
                    </div>
                  )}
                  {selectedFirm.industry && <div className="flex justify-between"><span className="text-muted-foreground">Industry</span><span className="font-medium">{selectedFirm.industry}</span></div>}
                  {selectedFirm.employeeCount && <div className="flex justify-between"><span className="text-muted-foreground">Employees</span><span className="font-medium flex items-center gap-1"><Users className="h-3 w-3" />{selectedFirm.employeeCount.toLocaleString()}</span></div>}
                  {selectedFirm.altsExposure && selectedFirm.altsExposure !== "N/A" && (
                    <div className="flex justify-between"><span className="text-muted-foreground">Alts Exposure</span><Badge variant="outline" className="text-[10px]">{selectedFirm.altsExposure}</Badge></div>
                  )}
                  {selectedFirm.numClients && selectedFirm.numClients !== "N/A" && <div className="flex justify-between"><span className="text-muted-foreground"># Clients</span><span className="font-medium">{selectedFirm.numClients}</span></div>}
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Coverage</span>
                    <Select
                      value={selectedFirm.ownerId || "unassigned"}
                      onValueChange={(val) => {
                        handleAssignFirm(selectedFirm.id, val === "unassigned" ? null : val);
                        setSelectedFirm({ ...selectedFirm, ownerId: val === "unassigned" ? null : val });
                      }}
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
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Allocation %</span>
                    <InlineEditField value={String(selectedFirm.allocationPct)} suffix="%" onSave={async (val) => {
                      const pct = parseFloat(val) || 5;
                      const oppAum = Math.round(selectedFirm.aum * (pct / 100));
                      const oppDisplay = formatAum(oppAum);
                      await supabase.from("firms").update({ allocation_pct: pct, opportunity_aum: oppAum, opportunity_aum_display: oppDisplay }).eq("id", selectedFirm.id);
                      setSelectedFirm({ ...selectedFirm, allocationPct: pct, opportunityAum: oppAum, opportunityAumDisplay: oppDisplay });
                      queryClient.invalidateQueries({ queryKey: ["firms"] });
                    }} />
                  </div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Opportunity AUM</span>
                    <InlineEditField value={selectedFirm.opportunityAumDisplay || formatAum(selectedFirm.opportunityAum)} onSave={async (val) => {
                      await supabase.from("firms").update({ opportunity_aum_display: val }).eq("id", selectedFirm.id);
                      setSelectedFirm({ ...selectedFirm, opportunityAumDisplay: val });
                      queryClient.invalidateQueries({ queryKey: ["firms"] });
                    }} />
                  </div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Tier</span>
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-display font-medium border ${tierStyle(selectedFirm.tier)}`}>{tierLabel(selectedFirm.tier)}</span>
                  </div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Status</span>
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${statusStyle(selectedFirm.status)}`}>{selectedFirm.status}</span>
                  </div>
                </div>
                {selectedFirm.description && <div className="mt-3 pt-3 border-t"><p className="text-[10px] text-muted-foreground leading-relaxed">{selectedFirm.description}</p></div>}
                {selectedFirm.advNotes && selectedFirm.advNotes !== "N/A" && <div className={`${selectedFirm.description ? 'mt-2' : 'mt-3 pt-3 border-t'}`}><p className="text-[10px] text-muted-foreground leading-relaxed italic">📋 {selectedFirm.advNotes}</p></div>}
                <div className="mt-4 pt-3 border-t space-y-2">
                  <Button size="sm" variant="outline" className="w-full h-8 gap-2 text-xs" disabled={enrichingFirm} onClick={async () => {
                    setEnrichingFirm(true);
                    try {
                      const domain = selectedFirm.website?.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '') || null;
                      const { data, error } = await supabase.functions.invoke("enrich-firm", { body: { firmId: selectedFirm.id, firmName: selectedFirm.name, firmDomain: domain, firmCrd: selectedFirm.crd || null } });
                      if (error) throw error;
                      if (!data?.success) throw new Error(data?.error || "Enrichment failed");
                      const d = data.data;
                      setSelectedFirm({ ...selectedFirm, website: d.website || selectedFirm.website, industry: d.industry || selectedFirm.industry, description: d.description || selectedFirm.description, employeeCount: d.employeeCount || selectedFirm.employeeCount, linkedinUrl: d.linkedinUrl || selectedFirm.linkedinUrl, city: d.city || selectedFirm.city, state: d.state || selectedFirm.state, aum: d.aum || selectedFirm.aum, aumDisplay: d.aumDisplay || selectedFirm.aumDisplay, custodian: d.custodian || selectedFirm.custodian });
                      queryClient.invalidateQueries({ queryKey: ["firms"] });
                      toast({ title: "Firm enriched", description: `Updated ${selectedFirm.name} from ${(data.sources || []).join(", ") || "all sources"}.` });
                    } catch (err: any) { toast({ title: "Enrichment failed", description: err.message, variant: "destructive" }); }
                    finally { setEnrichingFirm(false); }
                  }}>
                    {enrichingFirm ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    {enrichingFirm ? "Enriching…" : "Enrich Firm"}
                  </Button>
                  <Button size="sm" className="w-full h-9 gap-2 text-xs" onClick={openDistModal}>
                    <Package className="h-3.5 w-3.5" /> Firm-wide Distribution
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-none border lg:col-span-8">
              <CardContent className="p-4">
                <Tabs defaultValue="activity" className="space-y-3">
                  <TabsList>
                    <TabsTrigger value="activity" className="text-xs gap-1.5"><MessageSquare className="h-3 w-3" /> Firm Activity</TabsTrigger>
                    <TabsTrigger value="history" className="text-xs gap-1.5"><Shield className="h-3 w-3" /> Historical Context</TabsTrigger>
                  </TabsList>
                  <TabsContent value="activity">
                    <div className="mb-2">
                      <h3 className="text-sm font-semibold">Firm Activity Feed</h3>
                      <p className="text-[10px] text-muted-foreground">All activity across advisors at {selectedFirm.name}</p>
                    </div>
                    {firmTimeline.length === 0 ? (
                      <p className="text-xs text-muted-foreground py-8 text-center">No activity logged yet</p>
                    ) : (
                      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                        {firmTimeline.map((event, i) => (
                          <div key={i} className="flex gap-2.5">
                            <div className={`w-6 h-6 rounded flex items-center justify-center shrink-0 border ${timelineColor(event.type)}`}>{timelineIcon(event.type)}</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5"><span className="text-[10px] font-medium text-primary">{event.advisorName}</span></div>
                              <p className="text-xs leading-relaxed">{event.content}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[10px] text-muted-foreground">{event.date}</span>
                                <span className="text-[10px] text-muted-foreground">· {event.user}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>
                  <TabsContent value="history">
                    <HistoricalContextTab firmId={selectedFirm.id} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
            {selectedFirm.status === "Active" && (
              <AgenticOpportunitiesPanel
                firmName={selectedFirm.name}
                totalAum={selectedFirm.aum}
              />
            )}
          </div>
        </div>
        {/* Distribution Modal */}
        <Dialog open={distOpen} onOpenChange={setDistOpen}>
          <DialogContent className="sm:max-w-lg max-h-[85vh] flex flex-col">
            <DialogHeader><DialogTitle className="text-sm font-semibold flex items-center gap-2"><Package className="h-4 w-4 text-primary" /> Firm-wide Distribution — {selectedFirm.name}</DialogTitle></DialogHeader>
            <div className="flex-1 overflow-hidden space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium">Products</span>
                  <div className="relative"><Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" /><Input placeholder="Search products..." value={distProductSearch} onChange={e => setDistProductSearch(e.target.value)} className="pl-7 w-40 h-7 text-[10px]" /></div>
                </div>
                <ScrollArea className="h-[200px] border rounded p-2">
                  <div className="space-y-1">
                    {filteredDistProducts.map(product => (
                      <label key={product.id} className={`flex items-center gap-2.5 p-2 rounded cursor-pointer transition-colors border ${selectedDistProducts.has(product.id) ? "bg-primary/5 border-primary/20" : "bg-transparent border-transparent hover:bg-secondary/30"}`}>
                        <Checkbox checked={selectedDistProducts.has(product.id)} onCheckedChange={() => { setSelectedDistProducts(prev => { const next = new Set(prev); next.has(product.id) ? next.delete(product.id) : next.add(product.id); return next; }); }} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2"><span className="text-xs font-medium">{product.name}</span><Badge variant="secondary" className="text-[9px] px-1.5 py-0 h-4 font-normal shrink-0">{product.category}</Badge></div>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{product.strategy} · {product.riskProfile}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
            <DialogFooter className="pt-2">
              <div className="flex items-center justify-between w-full">
                <span className="text-[10px] text-muted-foreground">{selectedDistProducts.size} product{selectedDistProducts.size !== 1 ? "s" : ""} selected</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => setDistOpen(false)}>Cancel</Button>
                  <Button size="sm" className="text-xs h-8 gap-1.5" onClick={handleSendToGroup} disabled={selectedDistProducts.size === 0}><Send className="h-3.5 w-3.5" /> Send</Button>
                </div>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CRMLayout>
      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name || "firm"}?`}
        description="This will permanently remove this firm and all associated intel data."
        onConfirm={handleDeleteFirm}
        loading={deleting}
      />
      </>
    );
  }

  // ─── SORT HEADER for Table View ───
  const toggleSort = (field: string) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };
  const SortHeader = ({ field, children, className = "" }: { field: string; children: React.ReactNode; className?: string }) => (
    <th className={`py-2.5 px-4 font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground select-none ${className}`} onClick={() => toggleSort(field)}>
      <span className="inline-flex items-center gap-1">{children}<ArrowUpDown className={`h-3 w-3 ${sortField === field ? "text-primary" : "opacity-30"}`} /></span>
    </th>
  );

  // ─── CARD COMPONENT ───
  const FirmCard = ({ firm }: { firm: FirmUI }) => {
    const intel = firm.firmIntel;
    const score = intel?.lead_score || 0;
    const hasIntel = intel !== null;
    const redFlagText = intel?.red_flags || "";
    const isNonFlag = /^none|no (website|information|specific|sec)|not (available|applicable)/i.test(redFlagText.trim());
    const hasRedFlags = redFlagText.length > 0 && !isNonFlag && redFlagText !== "None identified" && redFlagText !== "None identified." && redFlagText !== "None";
    const firmExecs = executives.filter(e => e.firm_id === firm.id);
    const firmProfileContacts = contactsByFirm[firm.id] || [];
    const isExecsExpanded = expandedExecs.has(firm.id);
    const isExpanded = expandedCards.has(firm.id);
    const isSelected = selectedFirmIds.has(firm.id);
    const toggleCard = () => setExpandedCards(prev => { const next = new Set(prev); next.has(firm.id) ? next.delete(firm.id) : next.add(firm.id); return next; });

    return (
      <Collapsible open={isExpanded} onOpenChange={toggleCard}>
        <Card className="relative overflow-hidden">
          {/* Score bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-muted">
            {hasIntel && <div className={`h-full transition-all ${scoreBarColor(score)}`} style={{ width: `${score}%` }} />}
          </div>

          <CardHeader className="pb-3 pt-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-2">
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => toggleFirmSelection(firm.id)}
                  className="mt-1.5"
                  onClick={(e) => e.stopPropagation()}
                />
                <CollapsibleTrigger asChild>
                  <button className="flex items-center gap-2 text-left hover:opacity-80 transition-opacity">
                    {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        {firm.name}
                        {firm.tier === 1 && <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary">Tier 1</Badge>}
                        {firmProfileContacts.length > 0 && (
                          <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary border-primary/20">
                            <Users className="h-2.5 w-2.5 mr-0.5" /> {firmProfileContacts.length} advisor{firmProfileContacts.length !== 1 ? "s" : ""}
                          </Badge>
                        )}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        {firm.aumDisplay && <span>{firm.aumDisplay}</span>}
                        {firm.state && <span>· {firm.state}</span>}
                        {firm.custodian && <span>· {firm.custodian}</span>}
                        {firm.altsExposure && firm.altsExposure !== "N/A" && <span>· <span className={`inline-flex items-center px-1 py-0 rounded text-[9px] font-medium border ${altsStyle(firm.altsExposure)}`}>{firm.altsExposure}</span></span>}
                      </div>
                    </div>
                  </button>
                </CollapsibleTrigger>
              </div>
              <div className="flex items-center gap-1.5">
                {hasIntel ? (
                  <Badge className={`text-xs font-bold border ${scoreColor(score)}`}>{score} · {scoreLabel(score)}</Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px] text-muted-foreground">Not Scored</Badge>
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleBuildCard(firm.id)} disabled={buildingCardId === firm.id || budgetExhausted}>
                      {buildingCardId === firm.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : hasIntel ? <RefreshCw className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{hasIntel ? "Rebuild firm card" : "Build firm card (Apollo + Firecrawl + SEC)"}</TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* Quick badges */}
            <div className="flex flex-wrap gap-1 mt-2">
              {intel?.uses_alternatives && <Badge variant="secondary" className="text-[10px] bg-green-500/10 text-green-700 border-green-200">Uses Alts</Badge>}
              {intel?.mentions_private_credit && <Badge variant="secondary" className="text-[10px] bg-blue-500/10 text-blue-700 border-blue-200">Mentions PC</Badge>}
              {intel?.mentions_passive_only && <Badge variant="destructive" className="text-[10px]">Passive Only</Badge>}
              {hasRedFlags && <Badge variant="destructive" className="text-[10px]">⚠ Flag</Badge>}
              {intel?.sec_registration_status && intel.sec_registration_status !== "Unknown" && (
                <Badge variant="secondary" className="text-[10px] bg-purple-500/10 text-purple-700 border-purple-200"><CreditCard className="h-2.5 w-2.5 mr-0.5" /> {intel.sec_registration_status}</Badge>
              )}
              {(intel?.executives_found || 0) > 0 && (
                <Badge variant="secondary" className="text-[10px] bg-indigo-500/10 text-indigo-700 border-indigo-200 cursor-pointer" onClick={() => toggleExecs(firm.id)}>
                  <UserCheck className="h-2.5 w-2.5 mr-0.5" /> {intel!.executives_found} Execs
                </Badge>
              )}
              {mutualMap[firm.id] && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge variant="secondary" className="text-[10px] bg-sky-500/10 text-sky-700 border-sky-200 cursor-default">
                      <Linkedin className="h-2.5 w-2.5 mr-0.5" /> {mutualMap[firm.id].count} Mutual
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-xs">
                    <p className="text-xs font-medium mb-1">Your LinkedIn connections at {firm.name}:</p>
                    <ul className="text-xs space-y-0.5">
                      {mutualMap[firm.id].names.map((n, i) => <li key={i}>• {n}</li>)}
                      {mutualMap[firm.id].count > 5 && <li className="text-muted-foreground">+ {mutualMap[firm.id].count - 5} more</li>}
                    </ul>
                  </TooltipContent>
                </Tooltip>
              )}
              {/* Coverage assignment */}
              <div onClick={(e) => e.stopPropagation()}>
                <Select
                  value={firm.ownerId || "unassigned"}
                  onValueChange={(val) => handleAssignFirm(firm.id, val === "unassigned" ? null : val)}
                >
                  <SelectTrigger className="h-5 text-[10px] w-auto min-w-[100px] border-dashed gap-1">
                    <UserCheck className="h-2.5 w-2.5 shrink-0" />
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
          </CardHeader>

          <CollapsibleContent>
            <CardContent className="space-y-3 text-sm pt-0">
              {intel?.perplexity_summary && (
                <div className="bg-accent/50 border rounded-md p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-accent-foreground mb-1"><Brain className="h-3 w-3" /> VIBE CHECK</div>
                  <p className="text-foreground text-xs leading-relaxed">{intel.perplexity_summary}</p>
                </div>
              )}
              {intel?.stance && (
                <div><div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1"><Target className="h-3 w-3" /> STANCE</div><p className="text-foreground">{intel.stance}</p></div>
              )}
              {intel?.recent_sentiment && (
                <div><div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1"><TrendingUp className="h-3 w-3" /> RECENT SENTIMENT</div><p className="text-foreground">{intel.recent_sentiment}</p></div>
              )}
              {intel?.investment_committee && intel.investment_committee !== "Not found" && (
                <div><div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1"><Users className="h-3 w-3" /> KEY PEOPLE</div><p className="text-foreground text-xs">{intel.investment_committee}</p></div>
              )}
              {isExecsExpanded && firmExecs.length > 0 && (
                <div className="bg-indigo-500/5 border border-indigo-200/50 rounded-md p-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-700 mb-1"><UserCheck className="h-3 w-3" /> EXECUTIVES ({firmExecs.length})</div>
                  {firmExecs.map(exec => (
                    <div key={exec.id} className="flex items-center justify-between text-xs py-1 border-b border-indigo-100 last:border-0">
                      <div><span className="font-medium text-foreground">{exec.full_name}</span>{exec.title && <span className="text-muted-foreground ml-1">· {exec.title}</span>}</div>
                      <div className="flex items-center gap-1.5">
                        {exec.email && <a href={`mailto:${exec.email}`} className="text-muted-foreground hover:text-primary" title={exec.email}><Mail className="h-3 w-3" /></a>}
                        {exec.linkedin_url && <a href={exec.linkedin_url} target="_blank" rel="noopener" className="text-muted-foreground hover:text-primary"><Linkedin className="h-3 w-3" /></a>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {/* Verified Contacts from Deep Research */}
              {firmProfileContacts.length > 0 && (
                <div className="bg-primary/5 border border-primary/15 rounded-md p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-primary mb-1"><Mail className="h-3 w-3" /> VERIFIED CONTACTS ({firmProfileContacts.length})</div>
                  {firmProfileContacts.map(contact => (
                    <div key={contact.id} className="flex items-center justify-between text-xs py-1.5 border-b border-primary/10 last:border-0">
                      <div className="min-w-0">
                        <span className="font-medium text-foreground">{contact.full_name}</span>
                        {contact.job_title && <span className="text-muted-foreground ml-1">· {contact.job_title}</span>}
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        <span className="text-muted-foreground text-[10px] hidden sm:inline">{contact.email}</span>
                        {contact.email && <a href={`mailto:${contact.email}`} className="text-muted-foreground hover:text-primary" title={contact.email}><Mail className="h-3 w-3" /></a>}
                        {contact.phone && <a href={`tel:${contact.phone}`} className="text-muted-foreground hover:text-primary" title={contact.phone}><Phone className="h-3 w-3" /></a>}
                        {contact.linkedin_url && <a href={contact.linkedin_url} target="_blank" rel="noopener" className="text-muted-foreground hover:text-primary"><Linkedin className="h-3 w-3" /></a>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {intel?.kpc_hook && (
                <div className="bg-primary/5 border border-primary/10 rounded-md p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-primary mb-1"><Phone className="h-3 w-3" /> SIGNL HOOK</div>
                  <p className="text-foreground italic">"{intel.kpc_hook}"</p>
                </div>
              )}
              {hasRedFlags && (
                <div className="bg-destructive/5 border border-destructive/10 rounded-md p-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-destructive mb-1"><AlertTriangle className="h-3 w-3" /> RED FLAGS</div>
                  <p className="text-foreground text-xs">{intel!.red_flags}</p>
                </div>
              )}
              {intel && (
                <div className="text-xs text-muted-foreground pt-1 border-t flex items-center justify-between">
                  <span>{intel.executives_found || 0} execs · {(intel.target_urls_scraped || []).length} pages{intel.sec_crd ? ` · CRD ${intel.sec_crd}` : ""}</span>
                  <span>{new Date(intel.analyzed_at).toLocaleDateString()}</span>
                </div>
              )}
              {!hasIntel && (
                <div className="text-center py-4">
                  <p className="text-xs text-muted-foreground mb-2">No intelligence generated yet</p>
                  <Button size="sm" className="gap-1.5" onClick={() => handleBuildCard(firm.id)} disabled={buildingCardId === firm.id || budgetExhausted || firm.tier === 3}>
                    {buildingCardId === firm.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    Build Firm Card 🃏
                  </Button>
                </div>
              )}
              {/* Click to view detail */}
              <div className="flex gap-1.5">
                <Button variant="outline" size="sm" className="flex-1 h-7 text-xs gap-1.5" onClick={() => setSelectedFirm(firm)}>
                  <Building2 className="h-3 w-3" /> View Full Detail
                </Button>
                <Button variant="outline" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={(e) => { e.stopPropagation(); setDeleteTarget(firm); }}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    );
  };

  // ─── MAIN LIST VIEW ───
  return (
    <>
    <CRMLayout>
      <TooltipProvider>
        <div className="max-w-7xl mx-auto space-y-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold">Firms</h1>
              <p className="text-muted-foreground text-xs mt-0.5">
                {isLoading ? "Loading…" : `${filtered.length} firms · ${analyzedFirms.length} analyzed · ${hotLeads.length} hot leads`}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              {viewMode === "cards" && (
                <Button onClick={handleBulkAnalyze} disabled={bulkAnalyzing || eligibleForBulk.length === 0 || budgetExhausted} size="sm" className="h-8 text-xs gap-1.5">
                  {bulkAnalyzing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  {bulkAnalyzing ? `Building ${bulkProgress.done}/${bulkProgress.total}…` : `Build All (${eligibleForBulk.length})`}
                </Button>
              )}
              <Button onClick={handleDeepContactResearch} disabled={researchingContacts} size="sm" variant="outline" className="h-8 text-xs gap-1.5">
                {researchingContacts ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserCheck className="h-3.5 w-3.5" />}
                {researchingContacts ? "Researching…" : "Deep Contact Research"}
              </Button>
              <Button size="sm" className="h-8 text-xs gap-1.5" onClick={() => { resetForm(); setAddOpen(true); }}>
                <Plus className="h-3.5 w-3.5" /> Add Firm
              </Button>
              <div className="flex items-center gap-1 border rounded-md p-0.5">
                <Button variant={viewMode === "cards" ? "default" : "ghost"} size="sm" className="h-7 w-7 p-0" onClick={() => setViewMode("cards")}><LayoutGrid className="h-3.5 w-3.5" /></Button>
                <Button variant={viewMode === "table" ? "default" : "ghost"} size="sm" className="h-7 w-7 p-0" onClick={() => setViewMode("table")}><Table2 className="h-3.5 w-3.5" /></Button>
              </div>
              <div className="relative w-full sm:w-auto">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input placeholder="Search name, CRD, custodian..." value={search} onChange={e => { setSearch(e.target.value); resetPage(); }} className="pl-8 w-full sm:w-56 bg-card border h-8 text-xs" />
              </div>
            </div>
          </div>

          {/* Selection Action Bar */}
          {selectedFirmIds.size > 0 && (
            <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-lg px-4 py-2.5">
              <Checkbox checked={selectedFirmIds.size === paginatedFirms.length && paginatedFirms.length > 0} onCheckedChange={(checked) => checked ? selectAllVisible() : clearSelection()} />
              <span className="text-xs font-medium">{selectedFirmIds.size} firm{selectedFirmIds.size !== 1 ? "s" : ""} selected</span>
              <span className="text-xs text-muted-foreground">· {selectedContacts.length} contacts with verified emails</span>
              <div className="flex-1" />
              <Button size="sm" className="h-7 text-xs gap-1.5" disabled={selectedContacts.length === 0} onClick={() => setEmailGroupOpen(true)}>
                <Send className="h-3 w-3" /> Email Group ({selectedContacts.length})
              </Button>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30" onClick={() => setBulkDeleteOpen(true)}>
                <Trash2 className="h-3 w-3" /> Delete ({selectedFirmIds.size})
              </Button>
              <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={clearSelection}>Clear</Button>
            </div>
          )}

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <div className="flex gap-1">
              {[null, 1, 2, 3].map(t => (
                <Button key={t ?? "all"} variant={tierFilter === t ? "default" : "outline"} size="sm" className="h-7 text-[10px] px-2.5 shrink-0" onClick={() => { setTierFilter(t); resetPage(); }}>
                  {t ? `Tier ${t}` : "All Tiers"}
                </Button>
              ))}
            </div>
            <Select value={custodianFilter} onValueChange={v => { setCustodianFilter(v); resetPage(); }}>
              <SelectTrigger className="h-7 text-[10px] w-auto min-w-[140px] max-w-[220px]"><SelectValue placeholder="All Custodians" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Custodians</SelectItem>
                {custodianOptions.map(c => <SelectItem key={c} value={c} className="text-[10px]">{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={altsFilter} onValueChange={v => { setAltsFilter(v); resetPage(); }}>
              <SelectTrigger className="h-7 text-[10px] w-auto min-w-[120px]"><SelectValue placeholder="All Alts" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Alts Exposure</SelectItem>
                {altsOptions.map(a => <SelectItem key={a} value={a} className="text-[10px]">{a}</SelectItem>)}
              </SelectContent>
            </Select>
            {viewMode === "cards" && (
              <Button variant="outline" size="sm" className="h-7 text-[10px] gap-1" onClick={() => { setSortField(sortField === "score" ? "name" : "score"); setSortDir("desc"); }}>
                <ArrowUpDown className="h-3 w-3" /> {sortField === "score" ? "By Score" : "A-Z"}
              </Button>
            )}
            {(custodianFilter !== "all" || altsFilter !== "all" || tierFilter !== null) && (
              <Button variant="ghost" size="sm" className="h-7 text-[10px] text-muted-foreground" onClick={() => { setCustodianFilter("all"); setAltsFilter("all"); setTierFilter(null); resetPage(); }}>Clear filters</Button>
            )}
          </div>

          {/* Budget Meter + Score Legend (Card view) */}
          {viewMode === "cards" && (
            <>
              {budgetInfo && (
                <div className="flex items-center gap-3 bg-card border rounded-lg px-4 py-2.5">
                  <Zap className="h-4 w-4 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium">Daily Budget: {budgetInfo.used} / {budgetInfo.limit} analyses</span>
                      {budgetExhausted && <Badge variant="destructive" className="text-[10px]">Exhausted</Badge>}
                    </div>
                    <Progress value={(budgetInfo.used / budgetInfo.limit) * 100} className="h-1.5" />
                  </div>
                  {editingLimit ? (
                    <div className="flex items-center gap-1">
                      <Input type="number" value={limitInput} onChange={e => setLimitInput(e.target.value)} className="w-16 h-7 text-xs" min={1} />
                      <Button size="sm" className="h-7 text-xs px-2" onClick={handleUpdateLimit}>Save</Button>
                      <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => setEditingLimit(false)}>✕</Button>
                    </div>
                  ) : (
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => { setLimitInput(String(budgetInfo.limit)); setEditingLimit(true); }}>
                      <Settings2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              )}
              <div className="flex items-center gap-4 text-xs flex-wrap">
                <span className="text-muted-foreground font-medium">LEAD SCORE:</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> 70-100 Hot</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500" /> 40-69 Warm</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> 0-39 Cold</span>
                <span className="text-muted-foreground ml-2">+20 PC · +30 AUM&gt;$1B · +10 Alts · +15 Content · +10 Execs · -50 Passive</span>
              </div>
            </>
          )}

          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-48 rounded-lg" />)}
            </div>
          ) : viewMode === "cards" ? (
            /* ─── CARD VIEW ─── */
            <Tabs defaultValue="recent" className="space-y-4">
              <TabsList>
                <TabsTrigger value="recent" className="gap-1.5"><Clock className="h-3.5 w-3.5" /> Recent Prospects ({recentProspects.length})</TabsTrigger>
                <TabsTrigger value="analyzed" className="gap-1.5"><Target className="h-3.5 w-3.5" /> Analyzed ({analyzedFirms.length})</TabsTrigger>
                <TabsTrigger value="pending" className="gap-1.5"><Building2 className="h-3.5 w-3.5" /> Pending ({unanalyzedFirms.length})</TabsTrigger>
                <TabsTrigger value="all" className="gap-1.5">All ({filtered.length})</TabsTrigger>
              </TabsList>
              <TabsContent value="recent">
                {!search.trim() && (
                  <div className="flex items-center gap-2 px-3 py-2 mb-3 bg-muted/40 border rounded-md text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> Showing 20 most-recently-updated <strong className="text-foreground">Prospect</strong> firms. Type in the search box above to find any firm.
                  </div>
                )}
                <div className="grid gap-4 md:grid-cols-2">{recentProspects.map(f => <FirmCard key={f.id} firm={f} />)}</div>
                {recentProspects.length === 0 && <Card><CardContent className="p-8 text-center text-muted-foreground">No prospect firms match your search.</CardContent></Card>}
              </TabsContent>
              <TabsContent value="analyzed">
                <div className="grid gap-4 md:grid-cols-2">{analyzedFirms.map(f => <FirmCard key={f.id} firm={f} />)}</div>
                {analyzedFirms.length === 0 && <Card><CardContent className="p-8 text-center text-muted-foreground">No analyzed firms match your filters.</CardContent></Card>}
              </TabsContent>
              <TabsContent value="pending">
                <div className="grid gap-4 md:grid-cols-2">{unanalyzedFirms.map(f => <FirmCard key={f.id} firm={f} />)}</div>
                {unanalyzedFirms.length === 0 && <Card><CardContent className="p-8 text-center text-muted-foreground">All firms have been analyzed!</CardContent></Card>}
              </TabsContent>
              <TabsContent value="all">
                <div className="grid gap-4 md:grid-cols-2">{filtered.map(f => <FirmCard key={f.id} firm={f} />)}</div>
              </TabsContent>
            </Tabs>
          ) : (
            /* ─── TABLE VIEW ─── */
            <>
              <Card className="shadow-none border">
                <CardContent className="p-0 overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b bg-secondary/30">
                        <SortHeader field="name" className="text-left">Firm</SortHeader>
                        <th className="text-left py-2.5 px-4 font-medium text-muted-foreground uppercase tracking-wider hidden md:table-cell">CRD#</th>
                        <SortHeader field="custodian" className="text-left hidden lg:table-cell">Custodian</SortHeader>
                        <SortHeader field="alts" className="text-center hidden lg:table-cell">Alts</SortHeader>
                        <SortHeader field="score" className="text-center">Score</SortHeader>
                        <SortHeader field="tier" className="text-center">Tier</SortHeader>
                        <th className="text-center py-2.5 px-4 font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                        <th className="text-left py-2.5 px-4 font-medium text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Coverage</th>
                        <SortHeader field="aum" className="text-right">Total AUM</SortHeader>
                        <th className="text-right py-2.5 px-4 font-medium text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Opportunity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedFirms.map(firm => (
                        <tr key={firm.id} className="border-b last:border-0 hover:bg-secondary/20 transition-colors cursor-pointer" onClick={() => setSelectedFirm(firm)}>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                              <span className="font-medium">{firm.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-muted-foreground font-display hidden md:table-cell">{firm.crd}</td>
                          <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell truncate max-w-[180px]">{firm.custodian}</td>
                          <td className="py-3 px-4 text-center hidden lg:table-cell">
                            {firm.altsExposure && firm.altsExposure !== "N/A" ? (
                              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${altsStyle(firm.altsExposure)}`}>{firm.altsExposure}</span>
                            ) : <span className="text-muted-foreground">—</span>}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {firm.firmIntel ? (
                              <Badge className={`text-[10px] font-bold border ${scoreColor(firm.firmIntel.lead_score || 0)}`}>{firm.firmIntel.lead_score || 0}</Badge>
                            ) : <span className="text-muted-foreground text-[10px]">—</span>}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-display font-medium border ${tierStyle(firm.tier)}`}>{tierLabel(firm.tier)}</span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${statusStyle(firm.status)}`}>{firm.status}</span>
                          </td>
                          <td className="py-3 px-4 hidden lg:table-cell" onClick={(e) => e.stopPropagation()}>
                            <Select
                              value={firm.ownerId || "unassigned"}
                              onValueChange={(val) => handleAssignFirm(firm.id, val === "unassigned" ? null : val)}
                            >
                              <SelectTrigger className="h-7 text-[10px] w-auto min-w-[110px]">
                                <SelectValue placeholder="Unassigned" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="unassigned" className="text-[10px]">Unassigned</SelectItem>
                                {teamProfiles.map((p) => (
                                  <SelectItem key={p.id} value={p.id} className="text-[10px]">{p.full_name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="py-3 px-4 text-right font-medium font-display">{firm.aumDisplay}</td>
                          <td className="py-3 px-4 text-right font-medium font-display text-primary hidden lg:table-cell">{firm.opportunityAumDisplay || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
              {totalPages > 1 && (
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">Showing {((safeCurrentPage - 1) * PAGE_SIZE) + 1}–{Math.min(safeCurrentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="sm" className="h-7 text-[10px] px-2" disabled={safeCurrentPage <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                      <Button key={p} variant={p === safeCurrentPage ? "default" : "outline"} size="sm" className="h-7 text-[10px] w-7 px-0" onClick={() => setPage(p)}>{p}</Button>
                    ))}
                    <Button variant="outline" size="sm" className="h-7 text-[10px] px-2" disabled={safeCurrentPage >= totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Email Group Modal */}
        <Dialog open={emailGroupOpen} onOpenChange={setEmailGroupOpen}>
          <DialogContent className="sm:max-w-lg max-h-[85vh] flex flex-col">
            <DialogHeader>
              <DialogTitle className="text-sm font-semibold flex items-center gap-2">
                <Send className="h-4 w-4 text-primary" /> Email Group — {selectedFirmIds.size} Firms
              </DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs text-muted-foreground mb-3">
                {selectedContacts.length} verified contacts across {selectedFirmIds.size} selected firm{selectedFirmIds.size !== 1 ? "s" : ""}:
              </p>
              <ScrollArea className="h-[400px] border rounded-md p-3">
                {[...selectedFirmIds].map(firmId => {
                  const firm = firmsList.find(f => f.id === firmId);
                  const contacts = (contactsByFirm[firmId] || []).filter(c => c.email);
                  if (!firm || contacts.length === 0) return null;
                  return (
                    <div key={firmId} className="mb-4 last:mb-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs font-semibold">{firm.name}</span>
                        <Badge variant="secondary" className="text-[10px]">{contacts.length}</Badge>
                      </div>
                      <div className="space-y-1 pl-5">
                        {contacts.map(c => (
                          <div key={c.id} className="flex items-center justify-between text-xs py-1 border-b border-border/50 last:border-0">
                            <div className="min-w-0">
                              <span className="font-medium">{c.full_name}</span>
                              {c.job_title && <span className="text-muted-foreground ml-1">· {c.job_title}</span>}
                            </div>
                            <span className="text-muted-foreground text-[10px] shrink-0 ml-2">{c.email}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </ScrollArea>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => {
                const emails = selectedContacts.map(c => c.email).join(", ");
                navigator.clipboard.writeText(emails);
                toast({ title: "Copied!", description: `${selectedContacts.length} email addresses copied to clipboard.` });
              }}>
                Copy All Emails
              </Button>
              <Button size="sm" className="text-xs h-8 gap-1.5" onClick={() => {
                const emails = selectedContacts.map(c => c.email).join(",");
                window.open(`mailto:?bcc=${encodeURIComponent(emails)}`, "_blank");
                setEmailGroupOpen(false);
              }}>
                <Send className="h-3 w-3" /> Open in Email Client
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Firm Dialog */}
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle className="text-sm font-semibold flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" /> Add New Firm</DialogTitle></DialogHeader>
            <div className="space-y-3 py-2">
              <div><Label className="text-xs">Firm Name *</Label><Input value={formName} onChange={e => setFormName(e.target.value)} placeholder="e.g. Acme Wealth Partners" className="h-8 text-xs mt-1" />{formErrors.name && <p className="text-[10px] text-destructive mt-0.5">{formErrors.name}</p>}</div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">CRD#</Label><Input value={formCrd} onChange={e => setFormCrd(e.target.value)} placeholder="e.g. 123456" className="h-8 text-xs mt-1" />{formErrors.crd && <p className="text-[10px] text-destructive mt-0.5">{formErrors.crd}</p>}</div>
                <div><Label className="text-xs">AUM</Label><Input value={formAum} onChange={e => setFormAum(e.target.value)} placeholder="e.g. 500M or 1.2B" className="h-8 text-xs mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Custodian</Label><Input value={formCustodian} onChange={e => setFormCustodian(e.target.value)} placeholder="e.g. Schwab" className="h-8 text-xs mt-1" /></div>
                <div><Label className="text-xs">Tier</Label><Select value={formTier} onValueChange={setFormTier}><SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="1">Tier 1</SelectItem><SelectItem value="2">Tier 2</SelectItem><SelectItem value="3">Tier 3</SelectItem></SelectContent></Select></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">City</Label><Input value={formCity} onChange={e => setFormCity(e.target.value)} placeholder="e.g. New York" className="h-8 text-xs mt-1" /></div>
                <div><Label className="text-xs">State</Label><Input value={formState} onChange={e => setFormState(e.target.value)} placeholder="e.g. NY" maxLength={2} className="h-8 text-xs mt-1 uppercase" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Allocation %</Label><Input value={formAllocPct} onChange={e => setFormAllocPct(e.target.value)} placeholder="5" className="h-8 text-xs mt-1" /></div>
                <div><Label className="text-xs">Opportunity AUM</Label><Input value={formOppAum} onChange={e => setFormOppAum(e.target.value)} placeholder="Auto-calc" className="h-8 text-xs mt-1" /></div>
              </div>
              <div><Label className="text-xs">Status</Label><Select value={formStatus} onValueChange={setFormStatus}><SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Prospect">Prospect</SelectItem><SelectItem value="Active">Active</SelectItem><SelectItem value="Inactive">Inactive</SelectItem></SelectContent></Select></div>
            </div>
            <DialogFooter>
              <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button size="sm" className="text-xs h-8 gap-1.5" onClick={handleAddFirm} disabled={!formName.trim() || addFirmMutation.isPending}>
                {addFirmMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />} Add Firm
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </TooltipProvider>
    </CRMLayout>
    <DeleteConfirmDialog
      open={!!deleteTarget}
      onOpenChange={(open) => !open && setDeleteTarget(null)}
      title={`Delete ${deleteTarget?.name || "firm"}?`}
      description="This will permanently remove this firm and all associated intel data."
      onConfirm={handleDeleteFirm}
      loading={deleting}
    />
    <DeleteConfirmDialog
      open={bulkDeleteOpen}
      onOpenChange={setBulkDeleteOpen}
      title={`Delete ${selectedFirmIds.size} firm${selectedFirmIds.size !== 1 ? "s" : ""}?`}
      description={`This will permanently remove ${selectedFirmIds.size} selected firm${selectedFirmIds.size !== 1 ? "s" : ""} and all associated intel data. This cannot be undone.`}
      onConfirm={handleBulkDeleteFirms}
      loading={bulkDeleting}
    />
    </>
  );
};

export default Firms;
