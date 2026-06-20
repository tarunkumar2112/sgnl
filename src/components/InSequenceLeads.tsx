import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, Users, ArrowLeft, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { CategoryFilterChips, type CategoryValue } from "@/components/CategoryFilterChips";

type Lead = {
  id: string;
  full_name: string;
  company: string | null;
  category: string;
  signal_status: string;
  signal_reason: string | null;
  source_link: string | null;
  source_name: string | null;
  investor_tier: string | null;
  sequence_started_at: string | null;
  approved_at: string | null;
};

export function InSequenceLeads() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [category, setCategory] = useState<CategoryValue>("all");

  const { data: allLeads = [], isLoading } = useQuery({
    queryKey: ["leads", "in_sequence"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .eq("signal_status", "in_sequence")
        .order("sequence_started_at", { ascending: false });
      if (error) throw error;
      return (data || []) as Lead[];
    },
  });

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: allLeads.length };
    for (const l of allLeads) c[l.category] = (c[l.category] || 0) + 1;
    return c;
  }, [allLeads]);

  const leads = useMemo(
    () => (category === "all" ? allLeads : allLeads.filter((l) => l.category === category)),
    [allLeads, category]
  );

  const revert = useMutation({
    mutationFn: async (id: string) => {
      // State machine: in_sequence → pulsating (back to Intel)
      const { error } = await supabase
        .from("leads")
        .update({ signal_status: "pulsating", sequence_started_at: null, approved_at: null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      toast({ title: "Returned to Intel", description: "Lead is back in the pulsating queue." });
    },
  });

  return (
    <Card className="shadow-none border">
      <CardContent className="p-0">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">In-Sequence Leads</h2>
            <Badge variant="outline" className="text-[9px] h-5">
              {leads.length}
            </Badge>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Approved from Intel · enrolled in active outreach
          </p>
        </div>
        <CategoryFilterChips value={category} onChange={setCategory} counts={counts} />

        {isLoading ? (
          <div className="p-6 text-center text-xs text-muted-foreground">Loading…</div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center">
            <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No leads in sequence yet</p>
            <p className="text-[10px] text-muted-foreground mt-1">
              Approve signals from Daily Signals to enroll them here.
            </p>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b bg-secondary/30">
                <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">
                  Lead
                </th>
                <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">
                  Signal
                </th>
                <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">
                  Started
                </th>
                <th className="text-right py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="border-b last:border-0 hover:bg-secondary/20">
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="font-medium">{l.full_name}</p>
                        <p className="text-[10px] text-muted-foreground">{l.company || "—"}</p>
                      </div>
                      {l.source_link && (
                        <a
                          href={l.source_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-4">
                    <Badge variant="outline" className="text-[9px] h-5">
                      {l.signal_reason || "—"}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4 text-muted-foreground">
                    {l.sequence_started_at
                      ? format(new Date(l.sequence_started_at), "MMM d, h:mm a")
                      : "—"}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-[10px] gap-1"
                      onClick={() => revert.mutate(l.id)}
                      disabled={revert.isPending}
                    >
                      <ArrowLeft className="h-3 w-3" /> Return to Intel
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
}
