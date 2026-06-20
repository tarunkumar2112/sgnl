import { useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, MoreHorizontal, Sparkles, Loader2, Linkedin, ChevronLeft, Wrench } from "lucide-react";
import { UnifiedEnrichButton } from "@/components/UnifiedEnrichButton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { deepEnrich } from "@/lib/enrichment";
import { useToast } from "@/hooks/use-toast";

type ServiceProviderRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  job_title: string | null;
  city: string;
  state: string;
  location: string | null;
  enriched_at: string | null;
  avatar_initials: string;
  firm_id: string | null;
  linkedin_url: string | null;
  bio: string | null;
  crd: string | null;
  firms?: { id: string; name: string } | null;
};

const ServiceProviders = () => {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ServiceProviderRow | null>(null);
  const [enrichingId, setEnrichingId] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ["service-providers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, phone, job_title, city, state, location, enriched_at, avatar_initials, firm_id, linkedin_url, bio, crd, firms:firm_id(id, name)")
        .eq("contact_type", "service_provider")
        .order("full_name");
      if (error) throw error;
      return (data || []) as unknown as ServiceProviderRow[];
    },
  });

  const filtered = contacts.filter(
    (c) =>
      !search ||
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.job_title || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleEnrich = async (contact: ServiceProviderRow, e: React.MouseEvent) => {
    e.stopPropagation();
    if (enrichingId) return;
    setEnrichingId(contact.id);
    try {
      await deepEnrich({ profileId: contact.id, email: contact.email });
      await queryClient.invalidateQueries({ queryKey: ["service-providers"] });
      toast({ title: "Enrichment complete", description: `Updated ${contact.full_name}` });
    } catch (err: unknown) {
      toast({ title: "Enrichment failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setEnrichingId(null);
    }
  };

  if (selected) {
    const firmName = selected.firms?.name || "—";
    const loc = selected.location || [selected.city, selected.state].filter(Boolean).join(", ") || "—";
    return (
      <CRMLayout>
        <div className="max-w-4xl mx-auto space-y-4">
          <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-muted-foreground" onClick={() => setSelected(null)}>
            <ChevronLeft className="h-3 w-3" /> Back to Service Providers
          </Button>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center shrink-0">
              <Wrench className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-sm">{selected.full_name}</h2>
                {selected.linkedin_url && (
                  <a href={selected.linkedin_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#0A66C2] text-white hover:bg-[#004182] transition-colors">
                    <Linkedin className="h-3 w-3" /> LinkedIn
                  </a>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground">{selected.job_title || "Service Provider"} · {firmName}</p>
            </div>
          </div>
          <Card className="shadow-none border">
            <CardContent className="p-4 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span className="font-medium">{selected.email}</span></div>
              {selected.phone && <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span className="font-medium">{selected.phone}</span></div>}
              <div className="flex justify-between"><span className="text-muted-foreground">Firm</span><span className="font-medium">{firmName}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Location</span><span className="font-medium">{loc}</span></div>
              {selected.crd && <div className="flex justify-between"><span className="text-muted-foreground">CRD</span><span className="font-medium font-mono">{selected.crd}</span></div>}
              {selected.enriched_at && <div className="flex justify-between"><span className="text-muted-foreground">Enriched</span><Badge variant="secondary" className="text-[10px]">Enriched</Badge></div>}
              {selected.bio && (
                <div className="pt-2 border-t border-border">
                  <span className="text-muted-foreground block mb-1">Notes</span>
                  <p className="text-foreground">{selected.bio}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </CRMLayout>
    );
  }

  return (
    <CRMLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display tracking-tight">Service Providers</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Fund admins, auditors, legal, vendors · {filtered.length} total
            </p>
          </div>
          <div className="flex items-center gap-2">
            <UnifiedEnrichButton contactType="service_provider" />
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search providers…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 w-48 bg-card border h-9 text-sm"
              />
            </div>
            <Button variant="outline" size="sm" className="h-9">
              <Filter className="h-3.5 w-3.5 mr-1.5" /> Filter
            </Button>
          </div>
        </div>

        <Card className="shadow-none border">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-sm">
                No service providers yet. Contacts classified as service providers will appear here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-secondary/50">
                      <th className="text-left py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider">Name</th>
                      <th className="text-left py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Title</th>
                      <th className="text-left py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden lg:table-cell">Location</th>
                      <th className="text-left py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Firm</th>
                      <th className="text-left py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider">Enriched</th>
                      <th className="py-3 px-3 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((c) => (
                      <tr key={c.id} className="border-b last:border-0 hover:bg-secondary/30 transition-colors cursor-pointer" onClick={() => setSelected(c)}>
                        <td className="py-3 px-5">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-medium">{c.full_name}</p>
                              {c.linkedin_url && (
                                <a href={c.linkedin_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-primary hover:text-primary/80 transition-colors" title="Open LinkedIn profile">
                                  <Linkedin className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">{c.email}</p>
                          </div>
                        </td>
                        <td className="py-3 px-5 text-muted-foreground hidden md:table-cell">
                          {c.job_title || "—"}
                        </td>
                        <td className="py-3 px-5 text-muted-foreground hidden lg:table-cell">
                          {c.location || [c.city, c.state].filter(Boolean).join(", ") || "—"}
                        </td>
                        <td className="py-3 px-5 text-muted-foreground hidden md:table-cell">
                          {c.firms?.name || "—"}
                        </td>
                        <td className="py-3 px-5">
                          {c.enriched_at ? (
                            <Badge variant="secondary" className="text-[10px]">Enriched</Badge>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 text-[10px] gap-1"
                              disabled={enrichingId === c.id}
                              onClick={(e) => handleEnrich(c, e)}
                            >
                              {enrichingId === c.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                              Enrich
                            </Button>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <button className="p-1 rounded hover:bg-secondary transition-colors" onClick={(e) => e.stopPropagation()}>
                            <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </CRMLayout>
  );
};

export default ServiceProviders;
