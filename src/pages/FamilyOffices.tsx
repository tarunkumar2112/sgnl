import { useState, useMemo } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useImpersonate } from "@/contexts/ImpersonateContext";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, ChevronLeft, Landmark, Linkedin, Sparkles, Clock, Shield } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { HNWDetailDrawer } from "@/components/HNWDetailDrawer";
import { HistoricalContextTab } from "@/components/HistoricalContextTab";

type FamilyOfficeProfile = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  job_title: string | null;
  city: string;
  state: string;
  linkedin_url: string | null;
  bio: string | null;
  firm_id: string | null;
  created_at: string;
  updated_at: string;
  owner_id: string | null;
  firm?: { name: string } | null;
};

const RECENT_LIMIT = 20;

const FamilyOffices = () => {
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<FamilyOfficeProfile | null>(null);
  const [intelTarget, setIntelTarget] = useState<FamilyOfficeProfile | null>(null);
  const { data: currentProfile } = useCurrentProfile();
  const { impersonating } = useImpersonate();
  const isAdmin = !impersonating && (currentProfile?.role === 'admin' || currentProfile?.role === 'superuser' || currentProfile?.email === 'swestley@kellyparkcapital.com');

  const { data: allContacts = [], isLoading } = useQuery({
    queryKey: ["family-office-profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, phone, job_title, city, state, linkedin_url, bio, firm_id, created_at, updated_at, owner_id, firm:firms!profiles_firm_id_fkey(name)")
        .eq("contact_type", "family_office")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return (data || []) as FamilyOfficeProfile[];
    },
  });

  const effectiveProfileId = impersonating?.id || currentProfile?.id;
  const contacts = isAdmin
    ? allContacts
    : allContacts.filter(c => c.owner_id === effectiveProfileId);

  const searchActive = search.trim().length > 0;

  const matched = useMemo(() => {
    if (!searchActive) return contacts;
    const q = search.toLowerCase();
    return contacts.filter(c =>
      c.full_name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.firm as any)?.name?.toLowerCase().includes(q)
    );
  }, [contacts, search, searchActive]);

  // Search-centric default: only show 20 most recently-updated unless user searches or expands
  const visible = (searchActive || showAll) ? matched : matched.slice(0, RECENT_LIMIT);

  if (selected) {
    const firmName = (selected.firm as any)?.name || "—";
    return (
      <CRMLayout>
        <div className="max-w-4xl mx-auto space-y-4">
          <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-muted-foreground" onClick={() => setSelected(null)}>
            <ChevronLeft className="h-3 w-3" /> Back to Family Offices
          </Button>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center shrink-0">
              <Landmark className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-sm">{selected.full_name}</h2>
              <p className="text-[10px] text-muted-foreground">{selected.job_title || "Family Office"} · {firmName}</p>
            </div>
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={() => setIntelTarget(selected)}
            >
              <Sparkles className="h-3.5 w-3.5" /> Get Details
            </Button>
          </div>

          <Tabs defaultValue="profile" className="space-y-3">
            <TabsList>
              <TabsTrigger value="profile" className="text-xs gap-1.5"><Landmark className="h-3 w-3" /> Profile</TabsTrigger>
              <TabsTrigger value="history" className="text-xs gap-1.5"><Shield className="h-3 w-3" /> Historical Context</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card className="shadow-none border">
                <CardContent className="p-4 space-y-2 text-xs">
                  <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span className="font-medium">{selected.email}</span></div>
                  {selected.phone && <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span className="font-medium">{selected.phone}</span></div>}
                  <div className="flex justify-between"><span className="text-muted-foreground">Firm</span><span className="font-medium">{firmName}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Location</span><span className="font-medium">{selected.city}{selected.state ? `, ${selected.state}` : ""}</span></div>
                  {selected.linkedin_url && (
                    <div className="flex justify-between"><span className="text-muted-foreground">LinkedIn</span><a href={selected.linkedin_url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">View Profile</a></div>
                  )}
                  {selected.bio && (
                    <div className="pt-2 border-t border-border">
                      <span className="text-muted-foreground block mb-1">Notes</span>
                      <p className="text-foreground">{selected.bio}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history">
              <HistoricalContextTab profileId={selected.id} firmId={selected.firm_id} />
            </TabsContent>
          </Tabs>
        </div>
        <HNWDetailDrawer
          person={intelTarget ? {
            id: intelTarget.id,
            full_name: intelTarget.full_name,
            email: intelTarget.email,
            job_title: intelTarget.job_title,
            city: intelTarget.city,
            state: intelTarget.state,
            linkedin_url: intelTarget.linkedin_url,
            firm_name: (intelTarget.firm as any)?.name,
          } : null}
          open={!!intelTarget}
          onOpenChange={(o) => !o && setIntelTarget(null)}
        />
      </CRMLayout>
    );
  }

  return (
    <CRMLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight">Family Offices</h1>
            <p className="text-xs text-muted-foreground">
              {searchActive
                ? `${matched.length} match${matched.length !== 1 ? "es" : ""} of ${contacts.length}`
                : showAll
                  ? `${contacts.length} contact${contacts.length !== 1 ? "s" : ""}`
                  : <><Clock className="inline h-3 w-3 mr-1" /> Showing {Math.min(RECENT_LIMIT, contacts.length)} most-recent of {contacts.length}</>
              }
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              className="pl-8 h-9 text-sm"
              placeholder="Search by name, firm, or email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoFocus
            />
          </div>
          {!searchActive && (
            <Button
              variant="outline"
              size="sm"
              className="h-9 text-xs"
              onClick={() => setShowAll(s => !s)}
            >
              {showAll ? `Show 20 most recent` : `Show all ${contacts.length}`}
            </Button>
          )}
        </div>

        <div className="border rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-secondary/50 border-b">
                <th className="text-left p-3 font-medium text-muted-foreground">NAME</th>
                <th className="text-left p-3 font-medium text-muted-foreground">FIRM</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">TITLE</th>
                <th className="text-left p-3 font-medium text-muted-foreground">LOCATION</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">EMAIL</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className="border-b"><td colSpan={5} className="p-3"><Skeleton className="h-4 w-full" /></td></tr>
              ))}
              {!isLoading && visible.map(c => (
                <tr key={c.id} className="border-b hover:bg-secondary/20 cursor-pointer transition-colors" onClick={() => setSelected(c)}>
                  <td className="p-3 font-medium">
                    <div className="flex items-center gap-1.5">
                      {c.full_name}
                      {c.linkedin_url && (
                        <a
                          href={c.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-primary hover:text-primary/80 transition-colors"
                          title="Open LinkedIn profile"
                        >
                          <Linkedin className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="p-3">{(c.firm as any)?.name || "—"}</td>
                  <td className="p-3 hidden md:table-cell">{c.job_title || "—"}</td>
                  <td className="p-3">{c.city}{c.state ? `, ${c.state}` : ""}{!c.city && !c.state ? "—" : ""}</td>
                  <td className="p-3 hidden md:table-cell">{c.email}</td>
                </tr>
              ))}
              {!isLoading && visible.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">
                  {searchActive ? "No family office contacts match your search." : "No family office contacts found"}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </CRMLayout>
  );
};

export default FamilyOffices;
