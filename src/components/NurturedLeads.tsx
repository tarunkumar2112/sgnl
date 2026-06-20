import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Leaf, ExternalLink, RefreshCw, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { CategoryFilterChips, type CategoryValue } from "@/components/CategoryFilterChips";

type Lead = {
  id: string;
  full_name: string;
  company: string | null;
  category: string;
  signal_reason: string | null;
  source_link: string | null;
  nurtured_at: string | null;
  sequence_started_at: string | null;
};

export function NurturedLeads() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [category, setCategory] = useState<CategoryValue>("all");

  const { data: allLeads = [], isLoading } = useQuery({
    queryKey: ["leads", "nurtured"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .eq("signal_status", "nurtured")
        .order("nurtured_at", { ascending: false });
      if (error) throw error;
      return (data || []) as Lead[];
    },
  });

  const { data: lastSweptAt } = useQuery({
    queryKey: ["app_settings", "nurture_last_swept_at"],
    queryFn: async () => {
      const { data } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "nurture_last_swept_at")
        .maybeSingle();
      return data?.value || null;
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

  const runNurture = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("nurture-completed-leads");
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      qc.invalidateQueries({ queryKey: ["app_settings", "nurture_last_swept_at"] });
      toast({
        title: "Nurture sweep complete",
        description: `Scanned ${data?.scanned ?? 0} · Nurtured ${data?.nurtured ?? 0} · Skipped ${data?.skipped ?? 0}`,
      });
    },
    onError: (err: any) => {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    },
  });

  const reactivate = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("leads")
        .update({ signal_status: "pulsating", nurtured_at: null, sequence_started_at: null, approved_at: null } as any)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      toast({ title: "Reactivated", description: "Lead returned to Daily Signals queue." });
    },
  });

  return (
    <Card className="shadow-none border">
      <CardContent className="p-0">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 text-success" />
            <h2 className="text-sm font-semibold">Nurtured Leads</h2>
            <Badge variant="outline" className="text-[9px] h-5">{leads.length}</Badge>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-[10px] text-muted-foreground">
              {lastSweptAt
                ? `Last swept ${format(new Date(lastSweptAt), "MMM d, h:mm a")}`
                : "Sweep has not run yet"}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-[10px] gap-1"
              onClick={() => runNurture.mutate()}
              disabled={runNurture.isPending}
            >
              <RefreshCw className={`h-3 w-3 ${runNurture.isPending ? "animate-spin" : ""}`} />
              Run sweep
            </Button>
          </div>
        </div>
        <CategoryFilterChips value={category} onChange={setCategory} counts={counts} />

        {isLoading ? (
          <div className="p-6 text-center text-xs text-muted-foreground">Loading…</div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center">
            <Leaf className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No nurtured leads yet</p>
            <p className="text-[10px] text-muted-foreground mt-1">
              Leads land here when their sequence finishes without a reply.
            </p>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b bg-secondary/30">
                <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Lead</th>
                <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Category</th>
                <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Signal</th>
                <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Nurtured</th>
                <th className="text-right py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Action</th>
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
                    <Badge variant="outline" className="text-[9px] h-5 capitalize">
                      {l.category?.replace("_", " ") || "—"}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4">
                    <Badge variant="outline" className="text-[9px] h-5">{l.signal_reason || "—"}</Badge>
                  </td>
                  <td className="py-2.5 px-4 text-muted-foreground">
                    {l.nurtured_at ? format(new Date(l.nurtured_at), "MMM d, h:mm a") : "—"}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-[10px] gap-1"
                      onClick={() => reactivate.mutate(l.id)}
                      disabled={reactivate.isPending}
                    >
                      <RotateCcw className="h-3 w-3" /> Reactivate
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
