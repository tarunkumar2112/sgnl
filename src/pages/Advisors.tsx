import { useState } from "react";
import { format } from "date-fns";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Search, Phone, Mail, MessageSquare, Calendar, FileText, ChevronLeft, User, Plus, Star, Shield, Send, Package, Tag, X, Sparkles, MapPin, Briefcase, Loader2, Linkedin, Zap, Upload, RefreshCw, Download, Wrench, ChevronDown, Trash2, ArrowUpRight, LayoutGrid, Table2 } from "lucide-react";
import { CSVImportModal, type ColumnConfig } from "@/components/CSVImportModal";
import { InlineEditField } from "@/components/InlineEditField";
import { type Advisor } from "@/data/mockData";
import { products, productInterestTags } from "@/data/products";
import { useSearchParams } from "react-router-dom";
import { useActivity, type TimelineEntry } from "@/contexts/ActivityContext";
import { useToast } from "@/hooks/use-toast";
import { deepEnrich } from "@/lib/enrichment";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { ApolloSequenceModal } from "@/components/ApolloSequenceModal";

import { UnifiedEnrichButton } from "@/components/UnifiedEnrichButton";

import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useImpersonate } from "@/contexts/ImpersonateContext";
import { DeleteConfirmDialog } from "@/components/DeleteConfirmDialog";

// Map a profiles row to the Advisor shape used by the UI
type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  job_title: string | null;
  photo_url: string | null;
  location: string | null;
  city: string;
  state: string;
  linkedin_url: string | null;
  enriched_at: string | null;
  avatar_initials: string;
  role: string;
  created_at: string;
  updated_at: string;
  firm_id: string | null;
  owner_id: string | null;
  crd: string | null;
  bio: string | null;
  firms?: { id: string; name: string; aum_display?: string; crd?: string; tier?: number } | null;
};

function profileToAdvisor(p: ProfileRow): Advisor {
  return {
    id: p.id,
    firmId: p.firm_id || "",
    firmName: p.firms?.name || "",
    name: p.full_name,
    title: p.job_title || p.role || "",
    email: p.email,
    phone: "",
    aum: "",
    tier: (p.firms?.tier || 2) as 1 | 2 | 3,
    lastContacted: p.updated_at?.split("T")[0] || "",
    allocations: [],
    timeline: [],
  };
}

// Distribution tracking (mock — will be replaced by Supabase distributions table)
type Distribution = { advisorId: string; productId: string; sentAt: string };

const initialDistributions: Distribution[] = [];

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
    case "note": return "bg-secondary text-muted-foreground border-border";
    default: return "bg-secondary text-muted-foreground border-border";
  }
};

const Advisors = () => {
  const [searchParams] = useSearchParams();
  const firmFilter = searchParams.get("firm");
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState<string>("all");
  const [ownerFilter, setOwnerFilter] = useState<string>("all");
  const [citySearch, setCitySearch] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [selectedAdvisor, setSelectedAdvisor] = useState<Advisor | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteType, setNoteType] = useState<"note" | "email" | "call" | "meeting">("note");
  const [noteContent, setNoteContent] = useState("");
  const { addEntry, getByAdvisor, isPrimary, setPrimaryContact } = useActivity();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<Advisor | null>(null);
  const [deletingAdvisor, setDeletingAdvisor] = useState(false);

  const handleDeleteAdvisor = async () => {
    if (!deleteTarget) return;
    setDeletingAdvisor(true);
    const { error } = await supabase.from("profiles").delete().eq("id", deleteTarget.id);
    setDeletingAdvisor(false);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }
    if (selectedAdvisor?.id === deleteTarget.id) setSelectedAdvisor(null);
    setDeleteTarget(null);
    await queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
    toast({ title: "Deleted", description: `${deleteTarget.name} removed.` });
  };
  const { data: currentProfile } = useCurrentProfile();
  const { impersonating } = useImpersonate();
  const isAdmin = !impersonating && (currentProfile?.role === 'admin' || currentProfile?.role === 'superuser' || currentProfile?.email === 'swestley@kellyparkcapital.com');
  const effectiveProfileId = impersonating?.id || currentProfile?.id;

  // Fetch advisors from profiles table (paginated to avoid 1000-row limit)
  const { data: profilesData = [], isLoading } = useQuery({
    queryKey: ["profiles-advisors"],
    queryFn: async () => {
      const all: any[] = [];
      let from = 0;
      const PAGE = 1000;
      while (true) {
        const { data, error } = await supabase
          .from("profiles")
          .select("*, firms:firm_id(id, name, aum_display, crd, tier)")
          .eq("contact_type", "wealth_advisor")
          .order("full_name")
          .range(from, from + PAGE - 1);
        if (error) throw error;
        if (!data?.length) break;
        all.push(...data);
        if (data.length < PAGE) break;
        from += PAGE;
      }
      return all as unknown as ProfileRow[];
    },
  });

  // Fetch Apollo enrollments
  const { data: apolloEnrollments = [] } = useQuery({
    queryKey: ["apollo-enrollments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("apollo_enrollments")
        .select("id, profile_id, sequence_id, sequence_name, enrolled_at, status, emails_sent, emails_opened, emails_replied, last_synced_at, apollo_contact_id") as any;
      if (error) throw error;
      return (data || []) as {
        id: string; profile_id: string; sequence_id: string; sequence_name: string;
        enrolled_at: string; status: string; emails_sent: number; emails_opened: number;
        emails_replied: number; last_synced_at: string | null; apollo_contact_id: string | null;
      }[];
    },
  });

  const getEnrollment = (profileId: string) => apolloEnrollments.find((e: any) => e.profile_id === profileId);

  // Apollo sync state
  const [syncing, setSyncing] = useState(false);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [pushingApollo, setPushingApollo] = useState(false);

  const toggleChecked = (id: string) => {
    setCheckedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAllChecked = () => {
    if (checkedIds.size === filtered.length) {
      setCheckedIds(new Set());
    } else {
      setCheckedIds(new Set(filtered.map(a => a.id)));
    }
  };

  const handlePushToApollo = async () => {
    if (checkedIds.size === 0) {
      toast({ title: "No contacts selected", description: "Select contacts using the checkboxes first." });
      return;
    }
    setPushingApollo(true);
    try {
      const contacts = [...checkedIds].map(id => {
        const adv = filtered.find(a => a.id === id);
        const profile = profilesData.find(p => p.id === id);
        return {
          email: adv?.email || "",
          name: adv?.name || "",
          title: adv?.title || "",
          firm_name: adv?.firmName || "",
          linkedin_url: profile?.linkedin_url || "",
        };
      }).filter(c => c.email);

      const { data, error } = await supabase.functions.invoke("apollo-sequences", {
        body: { action: "push_contacts", contacts },
      });
      if (error) throw error;
      toast({
        title: "Push to Apollo complete",
        description: `${data?.created || 0} created, ${data?.existing || 0} already existed out of ${contacts.length} contacts.`,
      });
      setCheckedIds(new Set());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast({ title: "Apollo push failed", description: msg, variant: "destructive" });
    } finally {
      setPushingApollo(false);
    }
  };

  const handleSyncApolloStatus = async () => {
    const syncable = apolloEnrollments.filter(e => e.apollo_contact_id);
    if (syncable.length === 0) {
      toast({ title: "Nothing to sync", description: "No enrollments with Apollo contact IDs found." });
      return;
    }
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("apollo-sequences", {
        body: {
          action: "sync_status",
          enrollments: syncable.map(e => ({
            id: e.id,
            sequence_id: e.sequence_id,
            apollo_contact_id: e.apollo_contact_id,
          })),
        },
      });
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ["apollo-enrollments"] });
      toast({ title: "Apollo sync complete", description: `Updated ${data?.results?.length || 0} enrollments.` });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast({ title: "Sync failed", description: msg, variant: "destructive" });
    } finally {
      setSyncing(false);
    }
  };

  // Fetch firms list for dropdown when associating
  const { data: firmsList = [] } = useQuery({
    queryKey: ["firms-list"],
    queryFn: async () => {
      const { data, error } = await supabase.from("firms").select("id, name, crd").order("name");
      if (error) throw error;
      return data || [];
    },
  });

  // Export advisors with no CRD
  const handleExportNoCrd = () => {
    const firmsWithNoCrd = new Set(
      firmsList.filter(f => !f.crd || f.crd.trim() === "").map(f => f.id)
    );
    const noCrdAdvisors = profilesData.filter(
      p => !p.firm_id || firmsWithNoCrd.has(p.firm_id)
    );
    if (noCrdAdvisors.length === 0) {
      toast({ title: "No results", description: "All advisors have a CRD-associated firm." });
      return;
    }
    const headers = ["Name", "Email", "Job Title", "Firm", "City", "State", "LinkedIn"];
    const rows = noCrdAdvisors.map(p => [
      p.full_name,
      p.email,
      p.job_title || "",
      p.firms?.name || "No firm",
      p.city || "",
      p.state || "",
      p.linkedin_url || "",
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `advisors-no-crd-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: `${noCrdAdvisors.length} advisors with no CRD exported.` });
  };

  // Import CRD data from WesNet CSV
  const [importingCrd, setImportingCrd] = useState(false);
  const handleImportCrdData = async () => {
    setImportingCrd(true);
    try {
      const resp = await fetch("/wesnet-enriched.csv");
      const text = await resp.text();
      const lines = text.split("\n").filter(l => l.trim());
      const headers = lines[0].split(",").map(h => h.trim());
      const nameIdx = headers.indexOf("Name");
      const emailIdx = headers.indexOf("Email");
      const crdIdx = headers.indexOf("CRD Number");
      const titleIdx = headers.indexOf("Job Title");
      const cityIdx = headers.indexOf("City");
      const stateIdx = headers.indexOf("State");
      const firmIdx = headers.indexOf("Firm");

      const parseRow = (line: string) => {
        const result: string[] = [];
        let current = "";
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (ch === '"') { inQuotes = !inQuotes; continue; }
          if (ch === ',' && !inQuotes) { result.push(current.trim()); current = ""; continue; }
          current += ch;
        }
        result.push(current.trim());
        return result;
      };

      let crdUpdated = 0;
      let movedToClients = 0;

      for (let i = 1; i < lines.length; i++) {
        const cols = parseRow(lines[i]);
        const email = cols[emailIdx]?.toLowerCase();
        const crdVal = cols[crdIdx]?.trim();
        const name = cols[nameIdx]?.trim();
        if (!email) continue;

        const hasValidCrd = crdVal && crdVal !== "N/A" && crdVal !== "";
        const profile = profilesData.find(p => p.email.toLowerCase() === email);

        if (profile) {
          if (hasValidCrd) {
            await supabase.from("profiles").update({ crd: crdVal } as any).eq("id", profile.id);
            crdUpdated++;
          } else {
            await supabase.from("clients").insert({
              full_name: profile.full_name,
              email: profile.email,
              phone: "",
              company: profile.firms?.name || cols[firmIdx] || "",
              city: profile.city || cols[cityIdx] || "",
              state: profile.state || cols[stateIdx] || "",
              status: "Active",
            } as any);
            await supabase.from("profiles").update({ contact_type: "wealth_advisor" } as any).eq("id", profile.id);
            movedToClients++;
          }
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
      toast({
        title: "CRD Import Complete",
        description: `${crdUpdated} advisors updated with CRD. ${movedToClients} moved to Direct Clients.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast({ title: "Import failed", description: msg, variant: "destructive" });
    } finally {
      setImportingCrd(false);
    }
  };

  // Lookup CRDs via SEC/FINRA using Perplexity
  const [lookingUpCrd, setLookingUpCrd] = useState(false);
  const handleLookupCrd = async () => {
    setLookingUpCrd(true);
    try {
      const { data, error } = await supabase.functions.invoke("lookup-crd", {
        body: { batchSize: 15 },
      });
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
      toast({
        title: "CRD Lookup Complete",
        description: `${data.updated} CRDs found, ${data.skipped} skipped. ${data.remaining} still missing.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast({ title: "CRD Lookup failed", description: msg, variant: "destructive" });
    } finally {
      setLookingUpCrd(false);
    }
  };

  // Filter by ownership: admin sees all, impersonating sees that user's contacts
  const ownedProfiles = isAdmin
    ? profilesData
    : profilesData.filter(p => p.owner_id === effectiveProfileId);
  const advisorList = ownedProfiles.map(profileToAdvisor);
  // Build enrichment lookup from raw profile data
  const enrichmentData: Record<string, { jobTitle?: string | null; location?: string | null; enrichedAt?: string | null; linkedinUrl?: string | null; photoUrl?: string | null; bio?: string | null }> = {};
  for (const p of profilesData) {
    if (p.enriched_at) {
      enrichmentData[p.id] = { jobTitle: p.job_title, location: p.location, enrichedAt: p.enriched_at, linkedinUrl: p.linkedin_url, photoUrl: p.photo_url, bio: p.bio };
    }
  }

  // Enrichment state
  const [enrichingId, setEnrichingId] = useState<string | null>(null);

  const handleEnrich = async (advisor: Advisor, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (enrichingId) return;
    setEnrichingId(advisor.id);
    try {
      await deepEnrich({
        profileId: advisor.id,
        email: advisor.email,
      });
      await queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
      toast({ title: "Enrichment complete", description: `Updated ${advisor.name} from all sources.` });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast({ title: "Enrichment failed", description: msg, variant: "destructive" });
    } finally {
      setEnrichingId(null);
    }
  };

  // Collateral state
  const [collateralSearch, setCollateralSearch] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [distributions, setDistributions] = useState<Distribution[]>(initialDistributions);
  const [complianceConfirmed, setComplianceConfirmed] = useState(false);

  // Product interest tags per advisor (keyed by advisor id)
  const [advisorInterests, setAdvisorInterests] = useState<Record<string, string[]>>({});
  const [sequenceModal, setSequenceModal] = useState<{ open: boolean; name: string; email: string; profileId?: string }>({ open: false, name: "", email: "" });
  const [importOpen, setImportOpen] = useState(false);

  const resolveFirmField = async (key: string, value: string): Promise<string | null> => {
    if (key !== "firm_id") return null;
    const match = firmsList.find(f => f.name.toLowerCase() === value.toLowerCase());
    return match ? match.id : null;
  };

  // Unique states for dropdown
  const uniqueStates = Array.from(new Set(profilesData.map(p => p.state).filter(Boolean))).sort();

  // Unique owners for dropdown
  const ownerMap = new Map<string, string>();
  for (const p of profilesData) {
    if (p.owner_id) {
      const ownerProfile = profilesData.find(o => o.id === p.owner_id);
      if (ownerProfile && !ownerMap.has(p.owner_id)) {
        ownerMap.set(p.owner_id, ownerProfile.full_name);
      }
    }
  }
  const uniqueOwners = Array.from(ownerMap.entries()).sort((a, b) => a[1].localeCompare(b[1]));

  const filtered = advisorList.filter((a) => {
    const profile = profilesData.find(p => p.id === a.id);
    const matchesFirm = !firmFilter || a.firmId === firmFilter;
    const matchesSearch = !search || a.name.toLowerCase().includes(search.toLowerCase()) || a.firmName.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase());
    const matchesState = stateFilter === "all" || profile?.state === stateFilter;
    const matchesCity = !citySearch || (profile?.city || "").toLowerCase().includes(citySearch.toLowerCase());
    const matchesOwner = ownerFilter === "all" || profile?.owner_id === ownerFilter;
    return matchesFirm && matchesSearch && matchesState && matchesCity && matchesOwner;
  });

  const handleAddNote = () => {
    if (!selectedAdvisor || !noteContent.trim()) return;
    const entry: TimelineEntry = {
      type: noteType,
      content: noteContent.trim(),
      date: new Date().toISOString().split("T")[0],
      user: "You",
      advisorId: selectedAdvisor.id,
      advisorName: selectedAdvisor.name,
      firmId: selectedAdvisor.firmId,
    };
    addEntry(entry);
    setNoteContent("");
    setNoteType("note");
    setNoteOpen(false);
  };

  const toggleProduct = (id: string) => {
    setSelectedProducts(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSendMaterials = () => {
    if (!selectedAdvisor || selectedProducts.size === 0) return;
    const now = new Date().toISOString().split("T")[0];
    const newDistributions: Distribution[] = Array.from(selectedProducts).map(pid => ({
      advisorId: selectedAdvisor.id,
      productId: pid,
      sentAt: now,
    }));
    setDistributions(prev => [...prev, ...newDistributions]);
    toast({
      title: "Package prepared",
      description: `Package prepared for ${selectedAdvisor.name} with ${selectedProducts.size} product${selectedProducts.size > 1 ? "s" : ""}.`,
    });
    setSelectedProducts(new Set());
    setComplianceConfirmed(false);
  };

  const toggleInterest = (advisorId: string, tag: string) => {
    setAdvisorInterests(prev => {
      const current = prev[advisorId] || [];
      const updated = current.includes(tag) ? current.filter(t => t !== tag) : [...current, tag];
      return { ...prev, [advisorId]: updated };
    });
  };

  if (selectedAdvisor) {
    const timeline = getByAdvisor(selectedAdvisor.id);
    const primary = isPrimary(selectedAdvisor.firmId, selectedAdvisor.id);
    const interests = advisorInterests[selectedAdvisor.id] || [];

    const filteredProducts = products.filter(p =>
      !collateralSearch || p.name.toLowerCase().includes(collateralSearch.toLowerCase()) || p.strategy.toLowerCase().includes(collateralSearch.toLowerCase())
    );

    const getLastSent = (productId: string): string | null => {
      const matches = distributions
        .filter(d => d.advisorId === selectedAdvisor.id && d.productId === productId)
        .sort((a, b) => b.sentAt.localeCompare(a.sentAt));
      return matches.length > 0 ? matches[0].sentAt : null;
    };

    return (
      <>
      <CRMLayout>
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-muted-foreground" onClick={() => { setSelectedAdvisor(null); setSelectedProducts(new Set()); setCollateralSearch(""); }}>
              <ChevronLeft className="h-3 w-3" /> Back to Advisors
            </Button>
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setDeleteTarget(selectedAdvisor)}>
              <Trash2 className="h-3 w-3" /> Delete
            </Button>
          </div>

          {/* LinkedIn-style Profile Card */}
          <Card className="shadow-sm border overflow-hidden">
            {/* Banner */}
            <div className="h-20 bg-gradient-to-r from-primary/20 via-primary/10 to-accent/10 relative" />
            <CardContent className="p-4 pt-0 -mt-10">
              <div className="flex items-end gap-4 mb-3">
                {/* Avatar */}
                <div className="w-20 h-20 rounded-full border-4 border-background bg-muted flex items-center justify-center overflow-hidden shrink-0 shadow-sm relative">
                  {enrichmentData[selectedAdvisor.id]?.photoUrl ? (
                    <img
                      src={enrichmentData[selectedAdvisor.id].photoUrl!}
                      alt={selectedAdvisor.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden'); }}
                    />
                  ) : null}
                  <div className={`flex items-center justify-center w-full h-full absolute inset-0 ${enrichmentData[selectedAdvisor.id]?.photoUrl ? 'hidden' : ''}`}>
                    <span className="text-lg font-semibold text-muted-foreground">
                      {selectedAdvisor.name.split(" ").map(w => w[0]?.toUpperCase()).join("").slice(0, 2)}
                    </span>
                  </div>
                  {primary && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-warning flex items-center justify-center border-2 border-background">
                      <Star className="h-2.5 w-2.5 text-warning-foreground" />
                    </div>
                  )}
                </div>
                {/* Actions */}
                <div className="flex items-center gap-2 ml-auto pb-1">
                  {enrichmentData[selectedAdvisor.id]?.linkedinUrl && (
                    <a
                      href={enrichmentData[selectedAdvisor.id].linkedinUrl!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#0A66C2] text-white hover:bg-[#004182] transition-colors"
                    >
                      <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                    </a>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-[10px] gap-1 shrink-0"
                    onClick={() => setSequenceModal({ open: true, name: selectedAdvisor.name, email: selectedAdvisor.email, profileId: selectedAdvisor.id })}
                  >
                    <Zap className="h-3 w-3" /> Apollo Sequence
                  </Button>
                  <Button
                    data-tour="enrich-button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-[10px] gap-1 shrink-0"
                    disabled={enrichingId === selectedAdvisor.id}
                    onClick={() => handleEnrich(selectedAdvisor)}
                  >
                    {enrichingId === selectedAdvisor.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    {enrichingId === selectedAdvisor.id ? "Enriching…" : enrichmentData[selectedAdvisor.id] ? "Re-enrich" : "Enrich"}
                  </Button>
                </div>
              </div>

              {/* Name & Title */}
              <h2 className="font-semibold text-base leading-tight">
                <InlineEditField
                  value={selectedAdvisor.name}
                  placeholder="Full name"
                  className="w-48"
                  onSave={async (val) => {
                    const trimmed = val.trim();
                    if (!trimmed) return;
                    const initials = trimmed.split(" ").map(w => w[0]?.toUpperCase()).join("").slice(0, 2);
                    const { error } = await supabase.from("profiles").update({ full_name: trimmed, avatar_initials: initials } as any).eq("id", selectedAdvisor.id);
                    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
                    await queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
                    setSelectedAdvisor({ ...selectedAdvisor, name: trimmed });
                    toast({ title: "Name updated" });
                  }}
                />
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                <InlineEditField
                  value={selectedAdvisor.title}
                  placeholder="Job title"
                  className="w-40"
                  onSave={async (val) => {
                    const { error } = await supabase.from("profiles").update({ job_title: val.trim() || null } as any).eq("id", selectedAdvisor.id);
                    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
                    await queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
                    setSelectedAdvisor({ ...selectedAdvisor, title: val.trim() });
                    toast({ title: "Title updated" });
                  }}
                />
                {selectedAdvisor.firmName ? ` · ${selectedAdvisor.firmName}` : (
                  <span className="text-warning ml-1">· No firm assigned</span>
                )}
              </p>

              {/* Location & Meta */}
              {enrichmentData[selectedAdvisor.id] && (
                <div className="flex items-center gap-3 mt-1.5">
                  {enrichmentData[selectedAdvisor.id].location && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {enrichmentData[selectedAdvisor.id].location}
                    </span>
                  )}
                  {enrichmentData[selectedAdvisor.id].enrichedAt && (
                    <span className="text-[10px] text-muted-foreground/60">
                      Enriched {format(new Date(enrichmentData[selectedAdvisor.id].enrichedAt!), "MMM d, yyyy")}
                    </span>
                  )}
                </div>
              )}

              {/* Bio */}
              {enrichmentData[selectedAdvisor.id]?.bio && (
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed border-t border-border pt-2 line-clamp-3">
                  {enrichmentData[selectedAdvisor.id].bio}
                </p>
              )}

              {/* Interest Tags */}
              <div className="flex items-center gap-1.5 flex-wrap mt-3">
                {interests.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-[10px] px-2 py-0.5 gap-1 cursor-pointer hover:bg-destructive/15 hover:text-destructive transition-colors" onClick={() => toggleInterest(selectedAdvisor.id, tag)}>
                    {tag}
                    <X className="h-2.5 w-2.5" />
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Interest Tag Selector */}
          <div className="flex items-center gap-2 flex-wrap">
            <Tag className="h-3 w-3 text-muted-foreground shrink-0" />
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Interests:</span>
            {productInterestTags.filter(t => !interests.includes(t)).map(tag => (
              <button
                key={tag}
                onClick={() => toggleInterest(selectedAdvisor.id, tag)}
                className="text-[10px] px-2 py-0.5 rounded border border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors"
              >
                + {tag}
              </button>
            ))}
          </div>

          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="bg-secondary/50 h-8">
              <TabsTrigger value="profile" className="text-xs h-6 px-3">Profile</TabsTrigger>
              <TabsTrigger value="collateral" className="text-xs h-6 px-3" data-tour="collateral-tab">Collateral</TabsTrigger>
              
            </TabsList>

            <TabsContent value="profile">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Profile Card */}
                <Card className="shadow-none border lg:col-span-3">
                  <CardContent className="p-4">
                    <button
                      onClick={() => setPrimaryContact(selectedAdvisor.firmId, selectedAdvisor.id)}
                      className={`w-full mb-4 flex items-center gap-2 px-3 py-2 rounded text-xs font-medium transition-colors border ${
                        primary
                          ? "bg-warning/15 text-warning border-warning/30"
                          : "bg-secondary/50 text-muted-foreground border-border hover:bg-secondary"
                      }`}
                    >
                      <Shield className="h-3.5 w-3.5" />
                      {primary ? "Primary Gatekeeper" : "Set as Primary Contact"}
                    </button>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Firm</span>
                        <Select
                          value={selectedAdvisor.firmId || "none"}
                          onValueChange={async (val) => {
                            const firmId = val === "none" ? null : val;
                            const { error } = await supabase.from("profiles").update({ firm_id: firmId } as any).eq("id", selectedAdvisor.id);
                            if (error) {
                              toast({ title: "Error", description: error.message, variant: "destructive" });
                              return;
                            }
                            await queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
                            const firm = firmsList.find(f => f.id === firmId);
                            setSelectedAdvisor({ ...selectedAdvisor, firmId: firmId || "", firmName: firm?.name || "" });
                            toast({ title: "Firm updated", description: firm ? `Linked to ${firm.name}` : "Firm removed" });
                          }}
                        >
                          <SelectTrigger className="h-6 w-36 text-[10px]">
                            <SelectValue placeholder="Select firm" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No firm</SelectItem>
                            {firmsList.map(f => (
                              <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex justify-between items-center"><span className="text-muted-foreground">Email</span>
                        <InlineEditField
                          value={selectedAdvisor.email}
                          placeholder="Email"
                          className="w-44"
                          onSave={async (val) => {
                            const trimmed = val.trim();
                            if (!trimmed) return;
                            const { error } = await supabase.from("profiles").update({ email: trimmed } as any).eq("id", selectedAdvisor.id);
                            if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
                            await queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
                            setSelectedAdvisor({ ...selectedAdvisor, email: trimmed });
                            toast({ title: "Email updated" });
                          }}
                        />
                      </div>
                      <div className="flex justify-between items-center"><span className="text-muted-foreground">Phone</span>
                        <InlineEditField
                          value={selectedAdvisor.phone || ""}
                          placeholder="Add phone"
                          className="w-32"
                          onSave={async (val) => {
                            const { error } = await supabase.from("profiles").update({ phone: val.trim() || null } as any).eq("id", selectedAdvisor.id);
                            if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
                            await queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
                            setSelectedAdvisor({ ...selectedAdvisor, phone: val.trim() });
                            toast({ title: "Phone updated" });
                          }}
                        />
                      </div>
                      <div className="flex justify-between"><span className="text-muted-foreground">AUM</span><span className="font-display font-medium">{(() => { const p = profilesData.find(pr => pr.id === selectedAdvisor.id); return p?.firms?.aum_display || "—"; })()}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Tier</span>
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-display font-medium border ${
                          selectedAdvisor.tier === 1 ? "bg-primary/15 text-primary border-primary/30" : "bg-warning/15 text-warning border-warning/30"
                        }`}>T{selectedAdvisor.tier}</span>
                      </div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Last Contact</span><span>{selectedAdvisor.lastContacted}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">CRD</span><span className="font-mono">{(() => { const p = profilesData.find(pr => pr.id === selectedAdvisor.id); const crd = p?.crd && p.crd !== "N/A" ? p.crd : p?.firms?.crd; return crd || "—"; })()}</span></div>
                    </div>
                    {(() => {
                      const p = profilesData.find(pr => pr.id === selectedAdvisor.id);
                      const bio = p?.bio ?? "";
                      return (
                        <div className="mt-3 pt-3 border-t">
                          <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Notes</span>
                          <Textarea
                            defaultValue={bio}
                            key={selectedAdvisor.id}
                            placeholder="Add notes…"
                            className="mt-1 text-xs min-h-[60px] resize-y"
                            onBlur={async (e) => {
                              const newVal = e.target.value.trim();
                              if (newVal === (bio ?? "").trim()) return;
                              const { error } = await supabase.from("profiles").update({ bio: newVal || null }).eq("id", selectedAdvisor.id);
                              if (error) { toast({ title: "Failed to save notes", variant: "destructive" }); }
                              else { toast({ title: "Notes saved" }); queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] }); }
                            }}
                          />
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>

                {/* Current Allocations */}
                <Card className="shadow-none border lg:col-span-4">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Current Allocations</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {selectedAdvisor.allocations.length === 0 ? (
                      <p className="text-xs text-muted-foreground py-4 text-center">No current allocations</p>
                    ) : (
                      <div className="space-y-2">
                        {selectedAdvisor.allocations.map((alloc, i) => (
                          <div key={i} className="p-2.5 rounded bg-secondary/30 border border-border/50">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs font-medium">{alloc.fund}</span>
                              <span className="text-xs font-display font-semibold text-funded">{alloc.amount}</span>
                            </div>
                            <span className="text-[10px] text-muted-foreground">Committed {alloc.date}</span>
                          </div>
                        ))}
                        <div className="pt-2 border-t mt-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Total Committed</span>
                            <span className="font-display font-semibold">
                              ${selectedAdvisor.allocations.reduce((sum, a) => sum + parseFloat(a.amount.replace(/[$M,]/g, '')), 0).toFixed(1)}M
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Activity Timeline */}
                <Card className="shadow-none border lg:col-span-5">
                  <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-semibold">Activity Timeline</CardTitle>
                    <Button size="sm" className="h-7 text-[10px] gap-1" onClick={() => setNoteOpen(true)}>
                      <Plus className="h-3 w-3" /> Log Activity
                    </Button>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                      {timeline.map((event, i) => (
                        <div key={i} className="flex gap-2.5">
                          <div className={`w-6 h-6 rounded flex items-center justify-center shrink-0 border ${timelineColor(event.type)}`}>
                            {timelineIcon(event.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs leading-relaxed">{event.content}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-muted-foreground">{event.date}</span>
                              <span className="text-[10px] text-muted-foreground">· {event.user}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="collateral">
              <Card className="shadow-none border">
                <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Package className="h-4 w-4 text-primary" /> Product Collateral
                  </CardTitle>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      placeholder="Search products..."
                      value={collateralSearch}
                      onChange={e => setCollateralSearch(e.target.value)}
                      className="pl-8 w-48 bg-card border h-8 text-xs"
                    />
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="space-y-1 max-h-[450px] overflow-y-auto">
                    {filteredProducts.map(product => (
                      <label
                        key={product.id}
                        className={`flex items-center gap-3 p-3 rounded cursor-pointer transition-colors border ${
                          selectedProducts.has(product.id)
                            ? "bg-primary/5 border-primary/20"
                            : "bg-transparent border-transparent hover:bg-secondary/30"
                        }`}
                      >
                        <Checkbox
                          checked={selectedProducts.has(product.id)}
                          onCheckedChange={() => toggleProduct(product.id)}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-medium">{product.name}</span>
                            <Badge variant="secondary" className="text-[9px] px-1.5 py-0 h-4 font-normal shrink-0">
                              {product.category}
                            </Badge>
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium border shrink-0 ${
                              product.status === "Open" ? "bg-success/15 text-success border-success/30" :
                              product.status === "Limited" ? "bg-warning/15 text-warning border-warning/30" :
                              "bg-destructive/15 text-destructive border-destructive/30"
                            }`}>{product.status}</span>
                            {(() => {
                              const sentDate = getLastSent(product.id);
                              return sentDate ? (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium bg-muted text-muted-foreground border border-border shrink-0">
                                  Sent {format(new Date(sentDate + "T00:00:00"), "MMM d")}
                                </span>
                              ) : null;
                            })()}
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{product.strategy} · Min. {product.minimumInvestment}</p>
                        </div>
                      </label>
                    ))}
                  </div>

                  {/* Compliance Confirmation + Send */}
                  <div className="mt-4 pt-3 border-t space-y-3">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <Checkbox
                        checked={complianceConfirmed}
                        onCheckedChange={(v) => setComplianceConfirmed(!!v)}
                        className="mt-0.5"
                      />
                      <span className="text-[10px] text-muted-foreground leading-relaxed">
                        I confirm that the selected materials are approved for this Advisor's jurisdiction and investor type.
                      </span>
                    </label>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground">
                        {selectedProducts.size} product{selectedProducts.size !== 1 ? "s" : ""} selected
                      </span>
                      <Button
                        size="sm"
                        className="h-9 gap-2 px-4"
                        disabled={selectedProducts.size === 0 || !complianceConfirmed}
                        onClick={handleSendMaterials}
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send Materials
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

          </Tabs>
        </div>

        {/* Add Activity Dialog */}
        <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-sm font-semibold">Log Activity — {selectedAdvisor.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Type</label>
                <Select value={noteType} onValueChange={(v) => setNoteType(v as any)}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="note">Note</SelectItem>
                    <SelectItem value="call">Call</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="meeting">Meeting</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Details</label>
                <Textarea
                  value={noteContent}
                  onChange={e => setNoteContent(e.target.value)}
                  placeholder="What happened?"
                  className="text-xs min-h-[80px] resize-none"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => setNoteOpen(false)}>Cancel</Button>
              <Button size="sm" className="text-xs h-8" onClick={handleAddNote} disabled={!noteContent.trim()}>
                Save Activity
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <ApolloSequenceModal
          open={sequenceModal.open}
          onOpenChange={(open) => setSequenceModal(prev => ({ ...prev, open }))}
          advisorName={sequenceModal.name}
          advisorEmail={sequenceModal.email}
          advisorProfileId={sequenceModal.profileId}
        />
      </CRMLayout>
      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name || "advisor"}?`}
        description="This will permanently remove this advisor profile."
        onConfirm={handleDeleteAdvisor}
        loading={deletingAdvisor}
      />
      </>
    );
  }

  return (
    <>
    <CRMLayout>
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-semibold">Advisors</h1>
              <p className="text-muted-foreground text-xs mt-0.5">{isLoading ? "Loading…" : `${filtered.length} advisor contacts`}</p>
            </div>
            <div className="flex items-center gap-1 border rounded-md p-0.5 ml-2">
              <Button variant={viewMode === "table" ? "default" : "ghost"} size="sm" className="h-7 w-7 p-0" onClick={() => setViewMode("table")}><Table2 className="h-3.5 w-3.5" /></Button>
              <Button variant={viewMode === "cards" ? "default" : "ghost"} size="sm" className="h-7 w-7 p-0" onClick={() => setViewMode("cards")}><LayoutGrid className="h-3.5 w-3.5" /></Button>
            </div>
          </div>
            <div className="flex items-center gap-2 flex-wrap">
              {checkedIds.size > 0 && (
                <Button
                  variant="default"
                  size="sm"
                  className="h-8 text-xs gap-1"
                  disabled={pushingApollo}
                  onClick={handlePushToApollo}
                >
                  <ArrowUpRight className={`h-3 w-3 ${pushingApollo ? "animate-pulse" : ""}`} />
                  {pushingApollo ? "Pushing…" : `Push ${checkedIds.size} to Apollo`}
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
                    <Wrench className="h-3 w-3" /> Tools <ChevronDown className="h-3 w-3 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                   <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase tracking-wider">Enrichment</DropdownMenuLabel>
                  <DropdownMenuItem className="text-xs gap-2" onSelect={(e) => { e.preventDefault(); document.getElementById("unified-enrich-trigger")?.click(); }}>
                    <Sparkles className="h-3 w-3" /> Enrich All
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase tracking-wider">Outreach</DropdownMenuLabel>
                  <DropdownMenuItem className="text-xs gap-2" disabled={syncing} onSelect={() => handleSyncApolloStatus()}>
                    <RefreshCw className={`h-3 w-3 ${syncing ? "animate-spin" : ""}`} />
                    {syncing ? "Syncing…" : "Sync Outreach Metrics"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {/* Hidden trigger for unified enrich */}
              <UnifiedEnrichButton contactType="wealth_advisor" buttonId="unified-enrich-trigger" hidden />
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search advisors..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 w-48 bg-card border h-8 text-xs" />
            </div>
            <Select value={stateFilter} onValueChange={setStateFilter}>
              <SelectTrigger className="h-8 w-36 text-xs">
                <SelectValue placeholder="All States" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All States</SelectItem>
                {uniqueStates.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={ownerFilter} onValueChange={setOwnerFilter}>
              <SelectTrigger className="h-8 w-40 text-xs">
                <SelectValue placeholder="All Owners" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Owners</SelectItem>
                {uniqueOwners.map(([id, name]) => (
                  <SelectItem key={id} value={id}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="relative">
              <MapPin className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="City..." value={citySearch} onChange={e => setCitySearch(e.target.value)} className="pl-8 w-36 bg-card border h-8 text-xs" />
            </div>
          </div>
        </div>

        {viewMode === "table" ? (
        <Card className="shadow-none border">
          <CardContent className="p-0">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="border-b bg-secondary/30">
                   <th className="py-2 px-2 w-7"><Checkbox checked={filtered.length > 0 && checkedIds.size === filtered.length} onCheckedChange={toggleAllChecked} /></th>
                   <th className="text-left py-2 px-3 font-medium text-muted-foreground uppercase tracking-wider text-[10px]">Advisor</th>
                   <th className="text-left py-2 px-3 font-medium text-muted-foreground uppercase tracking-wider text-[10px] hidden md:table-cell">Firm</th>
                   <th className="text-left py-2 px-3 font-medium text-muted-foreground uppercase tracking-wider text-[10px] hidden lg:table-cell">Location</th>
                   <th className="text-left py-2 px-2 font-medium text-muted-foreground uppercase tracking-wider text-[10px] hidden lg:table-cell w-20">CRD</th>
                   <th className="text-center py-2 px-2 font-medium text-muted-foreground uppercase tracking-wider text-[10px] w-12">Tier</th>
                   <th className="text-right py-2 px-3 font-medium text-muted-foreground uppercase tracking-wider text-[10px] hidden md:table-cell">AUM</th>
                   <th className="text-center py-2 px-2 font-medium text-muted-foreground uppercase tracking-wider text-[10px] hidden sm:table-cell w-16">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((adv) => {
                  const profile = profilesData.find(p => p.id === adv.id);
                  const primary = isPrimary(adv.firmId, adv.id);
                  const enrollment = getEnrollment(adv.id);
                  const isEnriched = !!enrichmentData[adv.id] || !!profile?.enriched_at;
                  const location = [profile?.city, profile?.state].filter(Boolean).join(", ");
                  const aum = profile?.firms?.aum_display;
                  return (
                    <tr key={adv.id} className="border-b last:border-0 hover:bg-secondary/20 transition-colors cursor-pointer h-10" onClick={() => setSelectedAdvisor(adv)}>
                      <td className="py-1.5 px-2 w-7" onClick={(e) => e.stopPropagation()}>
                        <Checkbox checked={checkedIds.has(adv.id)} onCheckedChange={() => toggleChecked(adv.id)} />
                      </td>
                      <td className="py-1.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-semibold shrink-0">
                            {profile?.avatar_initials || adv.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              {primary && <Star className="h-2.5 w-2.5 text-warning shrink-0" />}
                              <span className="font-medium truncate">{adv.name}</span>
                              {enrichmentData[adv.id]?.linkedinUrl && (
                                <a href={enrichmentData[adv.id].linkedinUrl!} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-primary hover:text-primary/80">
                                  <Linkedin className="h-2.5 w-2.5" />
                                </a>
                              )}
                            </div>
                            <p className="text-[9px] text-muted-foreground truncate">{profile?.job_title || adv.title || adv.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-1.5 px-3 text-muted-foreground hidden md:table-cell truncate max-w-[160px]">{adv.firmName || <span className="text-muted-foreground/40">—</span>}</td>
                      <td className="py-1.5 px-3 text-muted-foreground hidden lg:table-cell truncate max-w-[120px]">{location || <span className="text-muted-foreground/40">—</span>}</td>
                      <td className="py-1.5 px-2 text-muted-foreground hidden lg:table-cell font-mono text-[10px]">{(() => { const crd = profile?.crd && profile.crd !== "N/A" ? profile.crd : profile?.firms?.crd; return crd || <span className="text-muted-foreground/40">—</span>; })()}</td>
                      <td className="py-1.5 px-2 text-center">
                        <span className={`inline-block w-5 h-5 rounded-full text-[9px] font-bold leading-5 ${
                          adv.tier === 1 ? "bg-primary/15 text-primary" : "bg-warning/10 text-warning"
                        }`}>{adv.tier}</span>
                      </td>
                      <td className="py-1.5 px-3 text-right font-medium font-display hidden md:table-cell">
                        {aum && aum !== "" ? aum : <span className="text-muted-foreground/40">—</span>}
                      </td>
                      <td className="py-1.5 px-2 text-center hidden sm:table-cell">
                        <div className="flex items-center justify-center gap-1">
                          {isEnriched && <span className="h-2 w-2 rounded-full bg-success" title="Enriched" />}
                          {enrollment && <span className="h-2 w-2 rounded-full bg-primary animate-pulse" title={`Sequence: ${enrollment.sequence_name}`} />}
                          {!isEnriched && !enrollment && <span className="h-2 w-2 rounded-full bg-muted-foreground/20" title="New" />}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
        ) : (
        /* ─── CARD GRID VIEW ─── */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((adv) => {
            const profile = profilesData.find(p => p.id === adv.id);
            const primary = isPrimary(adv.firmId, adv.id);
            const enrollment = getEnrollment(adv.id);
            const isEnriched = !!enrichmentData[adv.id] || !!profile?.enriched_at;
            const location = [profile?.city, profile?.state].filter(Boolean).join(", ");
            const aum = profile?.firms?.aum_display;
            return (
              <Card key={adv.id} className="shadow-none border hover:border-primary/30 transition-colors cursor-pointer group" onClick={() => setSelectedAdvisor(adv)}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                        {profile?.avatar_initials || adv.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          {primary && <Star className="h-3 w-3 text-warning shrink-0" />}
                          <span className="font-medium text-sm truncate">{adv.name}</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground truncate">{profile?.job_title || adv.title}</p>
                      </div>
                    </div>
                    <span className={`inline-block w-6 h-6 rounded-full text-[10px] font-bold leading-6 text-center ${
                      adv.tier === 1 ? "bg-primary/15 text-primary" : "bg-warning/10 text-warning"
                    }`}>{adv.tier}</span>
                  </div>
                  <div className="space-y-1.5 text-[10px]">
                    {adv.firmName && (
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Briefcase className="h-3 w-3 shrink-0" /> <span className="truncate">{adv.firmName}</span>
                      </div>
                    )}
                    {location && (
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <MapPin className="h-3 w-3 shrink-0" /> {location}
                      </div>
                    )}
                    {aum && aum !== "" && (
                      <div className="flex items-center gap-1.5 text-muted-foreground font-display font-medium">
                        <span className="w-3 text-center text-[9px]">$</span> {aum}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t">
                    {isEnriched && <Badge variant="secondary" className="text-[8px] h-4 gap-0.5 bg-success/10 text-success border-success/20"><Sparkles className="h-2 w-2" /> Enriched</Badge>}
                    {enrollment && <Badge variant="secondary" className="text-[8px] h-4 gap-0.5 bg-primary/10 text-primary border-primary/20"><Zap className="h-2 w-2" /> {enrollment.sequence_name}</Badge>}
                    {enrichmentData[adv.id]?.linkedinUrl && (
                      <a href={enrichmentData[adv.id].linkedinUrl!} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="ml-auto text-primary hover:text-primary/80">
                        <Linkedin className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        )}
        <ApolloSequenceModal
          open={sequenceModal.open}
          onOpenChange={(open) => { setSequenceModal(prev => ({ ...prev, open })); if (!open) queryClient.invalidateQueries({ queryKey: ["apollo-enrollments"] }); }}
          advisorName={sequenceModal.name}
          advisorEmail={sequenceModal.email}
          advisorProfileId={sequenceModal.profileId}
        />
        <CSVImportModal
          open={importOpen}
          onOpenChange={setImportOpen}
          tableName="profiles"
          title="Import Advisors"
          columns={[
            { key: "full_name", label: "Full Name", aliases: ["full_name", "name", "full name", "advisor name", "advisor"], required: true },
            { key: "email", label: "Email", aliases: ["email", "e-mail", "email address"], required: true },
            { key: "job_title", label: "Job Title", aliases: ["job_title", "job title", "title", "role", "position"] },
            { key: "city", label: "City", aliases: ["city"] },
            { key: "state", label: "State", aliases: ["state", "st"] },
            { key: "firm_id", label: "Firm", aliases: ["firm", "firm_name", "firm name", "company"] },
          ]}
          onSuccess={() => queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] })}
          resolveField={resolveFirmField}
        />
      </div>
    </CRMLayout>
    <DeleteConfirmDialog
      open={!!deleteTarget}
      onOpenChange={(open) => !open && setDeleteTarget(null)}
      title={`Delete ${deleteTarget?.name || "advisor"}?`}
      description="This will permanently remove this advisor profile."
      onConfirm={handleDeleteAdvisor}
      loading={deletingAdvisor}
    />
    </>
  );
};

export default Advisors;
