import { useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, MoreHorizontal, Sparkles, Loader2, Linkedin, Plus } from "lucide-react";
import { UnifiedEnrichButton } from "@/components/UnifiedEnrichButton";
import { AddContactModal } from "@/components/AddContactModal";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { deepEnrich } from "@/lib/enrichment";
import { useToast } from "@/hooks/use-toast";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useImpersonate } from "@/contexts/ImpersonateContext";

type FundContactRow = {
  id: string;
  full_name: string;
  email: string;
  job_title: string | null;
  city: string;
  state: string;
  location: string | null;
  enriched_at: string | null;
  avatar_initials: string;
  firm_id: string | null;
  linkedin_url: string | null;
  owner_id: string | null;
  firms?: { id: string; name: string } | null;
};

const FundContacts = () => {
  const [search, setSearch] = useState("");
  const [enrichingId, setEnrichingId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: currentProfile } = useCurrentProfile();
  const { impersonating } = useImpersonate();
  const isAdmin = !impersonating && (currentProfile?.role === 'admin' || currentProfile?.role === 'superuser' || currentProfile?.email === 'swestley@kellyparkcapital.com');
  const effectiveProfileId = impersonating?.id || currentProfile?.id;

  const { data: allContacts = [], isLoading } = useQuery({
    queryKey: ["fund-contacts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, job_title, city, state, location, enriched_at, avatar_initials, firm_id, linkedin_url, owner_id, firms:firm_id(id, name)")
        .eq("contact_type", "friend_of_firm")
        .order("full_name");
      if (error) throw error;
      return (data || []) as unknown as FundContactRow[];
    },
  });

  const contacts = isAdmin
    ? allContacts
    : allContacts.filter(c => c.owner_id === effectiveProfileId);

  const filtered = contacts.filter(
    (c) =>
      !search ||
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.job_title || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleEnrich = async (contact: FundContactRow, e: React.MouseEvent) => {
    e.stopPropagation();
    if (enrichingId) return;
    setEnrichingId(contact.id);
    try {
      await deepEnrich({ profileId: contact.id, email: contact.email });
      await queryClient.invalidateQueries({ queryKey: ["fund-contacts"] });
      toast({ title: "Enrichment complete", description: `Updated ${contact.full_name}` });
    } catch (err: unknown) {
      toast({ title: "Enrichment failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setEnrichingId(null);
    }
  };

  return (
    <CRMLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display tracking-tight">Fund Contacts</h1>
            <p className="text-muted-foreground text-sm mt-1">
              PE / hedge fund contacts · {filtered.length} total
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="h-9" onClick={() => setAddOpen(true)}>
              <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Contact
            </Button>
            <UnifiedEnrichButton contactType="friend_of_firm" />
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search contacts…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 w-48 bg-card border h-9 text-sm"
              />
            </div>
            <Button variant="outline" size="sm" className="h-9">
              <Filter className="h-3.5 w-3.5 mr-1.5" /> Filter
            </Button>
          </div>

          <AddContactModal
            open={addOpen}
            onOpenChange={setAddOpen}
            defaultCategory="friend_of_firm"
            invalidateKeys={[["fund-contacts"]]}
          />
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
                No fund contacts yet. Contacts classified as PE/hedge fund will appear here.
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
                      <tr key={c.id} className="border-b last:border-0 hover:bg-secondary/30 transition-colors cursor-pointer">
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
                          <button className="p-1 rounded hover:bg-secondary transition-colors">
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

export default FundContacts;
