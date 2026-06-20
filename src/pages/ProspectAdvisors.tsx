import { useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, ChevronLeft, UserPlus, Linkedin, LayoutGrid, List } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useImpersonate } from "@/contexts/ImpersonateContext";
import { LeadCard, type InvestorTier } from "@/components/LeadCard";
import { HNWDetailDrawer } from "@/components/HNWDetailDrawer";
import { Sparkles } from "lucide-react";

type ProspectAdvisor = {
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
  owner_id: string | null;
  net_worth: number | null;
  source_metadata: { source?: string; url?: string; verified_at?: string; notes?: string } | null;
  firm?: { name: string } | null;
};

function tierFromNetWorth(nw: number | null | undefined): InvestorTier {
  if (!nw) return null;
  if (nw > 2_700_000) return "QC";
  if (nw >= 1_000_000) return "HNW";
  return null;
}

const ProspectAdvisors = () => {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ProspectAdvisor | null>(null);
  const [intelTarget, setIntelTarget] = useState<ProspectAdvisor | null>(null);
  const [view, setView] = useState<"cards" | "table">("cards");
  const { data: currentProfile } = useCurrentProfile();
  const { impersonating } = useImpersonate();
  const isAdmin = !impersonating && (currentProfile?.role === 'admin' || currentProfile?.role === 'superuser' || currentProfile?.email === 'swestley@kellyparkcapital.com');
  const effectiveProfileId = impersonating?.id || currentProfile?.id;

  const { data: allContacts = [], isLoading } = useQuery({
    queryKey: ["prospect-advisors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, phone, job_title, city, state, linkedin_url, bio, firm_id, created_at, owner_id, net_worth, source_metadata, firm:firms!profiles_firm_id_fkey(name)")
        .eq("contact_type", "prospect_advisor")
        .order("full_name");
      if (error) throw error;
      return (data || []) as ProspectAdvisor[];
    },
  });

  const contacts = isAdmin
    ? allContacts
    : allContacts.filter(c => c.owner_id === effectiveProfileId);

  const filtered = contacts.filter(c =>
    !search ||
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    (c.firm as any)?.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (selected) {
    const firmName = (selected.firm as any)?.name || "—";
    return (
      <CRMLayout>
        <div className="max-w-4xl mx-auto space-y-4">
          <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-muted-foreground" onClick={() => setSelected(null)}>
            <ChevronLeft className="h-3 w-3" /> Back to Prospect Advisors
          </Button>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center shrink-0">
              <UserPlus className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-sm">{selected.full_name}</h2>
              <p className="text-[10px] text-muted-foreground">{selected.job_title || "Prospect Advisor"} · {firmName}</p>
            </div>
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={() => setIntelTarget(selected)}
            >
              <Sparkles className="h-3.5 w-3.5" /> Get Details
            </Button>
          </div>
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
            net_worth: intelTarget.net_worth,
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
            <h1 className="text-lg font-bold tracking-tight">Prospect Advisors</h1>
            <p className="text-xs text-muted-foreground">{contacts.length} contact{contacts.length !== 1 ? "s" : ""}</p>
          </div>
          <div className="flex items-center gap-1 border rounded-md p-0.5">
            <Button variant={view === "cards" ? "secondary" : "ghost"} size="sm" className="h-7 px-2" onClick={() => setView("cards")}>
              <LayoutGrid className="h-3.5 w-3.5" />
            </Button>
            <Button variant={view === "table" ? "secondary" : "ghost"} size="sm" className="h-7 px-2" onClick={() => setView("table")}>
              <List className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input className="pl-8 h-8 text-xs" placeholder="Search prospect advisors..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {view === "cards" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {isLoading && Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-md" />
            ))}
            {!isLoading && filtered.map(c => {
              const meta = c.source_metadata || {};
              return (
                <LeadCard
                  key={c.id}
                  onClick={() => setSelected(c)}
                  lead={{
                    full_name: c.full_name,
                    job_title: c.job_title,
                    firm_name: (c.firm as any)?.name,
                    email: c.email,
                    city: c.city,
                    state: c.state,
                    investor_tier: tierFromNetWorth(c.net_worth),
                    source_link: meta.url || null,
                    source_label: meta.source || null,
                  }}
                />
              );
            })}
            {!isLoading && filtered.length === 0 && (
              <div className="col-span-full p-8 text-center text-xs text-muted-foreground border rounded-md">No prospect advisors found</div>
            )}
          </div>
        ) : (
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
              {isLoading && Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b"><td colSpan={5} className="p-3"><Skeleton className="h-4 w-full" /></td></tr>
              ))}
              {!isLoading && filtered.map(c => (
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
              {!isLoading && filtered.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No prospect advisors found</td></tr>
              )}
            </tbody>
          </table>
        </div>
        )}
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
          net_worth: intelTarget.net_worth,
        } : null}
        open={!!intelTarget}
        onOpenChange={(o) => !o && setIntelTarget(null)}
      />
    </CRMLayout>
  );
};

export default ProspectAdvisors;
