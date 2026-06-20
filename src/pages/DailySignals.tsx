import { useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ComplianceFooter } from "@/components/ComplianceFooter";
import { Sparkles, TrendingUp, Building2, Users, Briefcase, Send, Activity, ExternalLink, CheckCircle2 } from "lucide-react";
import signlIcon from "@/assets/signl-icon.svg";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type Lead = {
  id: string;
  full_name: string;
  company: string | null;
  signal_status: string;
  signal_reason: string | null;
  source_link: string | null;
  source_name: string | null;
  investor_tier: string | null;
  estimated_net_worth: number | null;
};

const reasonIcon = (reason: string | null) => {
  switch (reason) {
    case "Liquidity Event": return <TrendingUp className="h-3 w-3" />;
    case "Form ADV Update": return <Building2 className="h-3 w-3" />;
    case "Team Expansion": return <Users className="h-3 w-3" />;
    case "New Mandate Win": return <Briefcase className="h-3 w-3" />;
    default: return <Activity className="h-3 w-3" />;
  }
};

const draftFor = (lead: Lead) => ({
  subject: `${lead.company || lead.full_name} — evergreen private credit allocation`,
  body: `Hi ${lead.full_name.split(" ")[0]},\n\nNoticed a recent signal (${lead.signal_reason || "allocation activity"}). Many advisors in similar positions are evaluating evergreen private credit to redeploy capital with monthly liquidity windows and a single K-1.\n\nWorth a 15-minute intro to walk through how SGNL pairs with our flagship strategy?\n\nBest,`,
});

export default function DailySignals() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [active, setActive] = useState<Lead | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  // State machine: Intel view ALWAYS shows only top-5 most recent 'pulsating' leads
  const { data: signals = [], isLoading } = useQuery({
    queryKey: ["leads", "pulsating"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .eq("signal_status", "pulsating")
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return (data || []) as Lead[];
    },
  });

  const approve = useMutation({
    mutationFn: async (lead: Lead) => {
      const now = new Date().toISOString();
      // State transition: pulsating → in_sequence (atomic; CHECK constraint prevents invalid states)
      const { error } = await supabase
        .from("leads")
        .update({
          signal_status: "in_sequence",
          approved_at: now,
          sequence_started_at: now,
        })
        .eq("id", lead.id)
        .eq("signal_status", "pulsating"); // optimistic concurrency: only transition from pulsating
      if (error) throw error;
    },
    onSuccess: (_, lead) => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      toast({
        title: "Approved & enrolled",
        description: `${lead.full_name} moved to In-Sequence Leads. KPC (re)Intro sequence started.`,
      });
      setActive(null);
    },
    onError: (e: any) =>
      toast({ title: "Failed to approve", description: e.message, variant: "destructive" }),
  });

  const open = (s: Lead) => {
    setActive(s);
    const d = draftFor(s);
    setSubject(d.subject);
    setBody(d.body);
  };

  return (
    <CRMLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-8">
        {/* Pulsating SGNL Header */}
        <div className="flex flex-col items-center gap-3 py-6">
          <div className="relative">
            <div
              className="absolute inset-0 rounded-full border-2 animate-ping"
              style={{ borderColor: "hsl(45 75% 52%)", animationDuration: "2.2s" }}
            />
            <div
              className="relative h-20 w-20 rounded-full border-2 flex items-center justify-center bg-background"
              style={{ borderColor: "hsl(45 75% 52%)" }}
            >
              <img src={signlIcon} alt="SGNL" className="h-10 w-10" />
            </div>
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-semibold tracking-tight">Daily Signals</h1>
            <p className="text-xs text-muted-foreground mt-1">
              Detect. Connect. Convert. — Top {signals.length} pulsating signal{signals.length === 1 ? "" : "s"} ready for review
            </p>
          </div>
        </div>

        {/* Signal Cards */}
        {isLoading ? (
          <div className="text-center text-xs text-muted-foreground py-8">Loading signals…</div>
        ) : signals.length === 0 ? (
          <Card className="p-12 text-center">
            <CheckCircle2 className="h-10 w-10 text-success mx-auto mb-3" />
            <p className="text-sm font-medium">All signals reviewed</p>
            <p className="text-[10px] text-muted-foreground mt-1">
              New pulsating signals will appear here as the SGNL engine detects them.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {signals.map((s) => (
              <Card
                key={s.id}
                className="p-4 flex flex-col gap-3 hover:shadow-md transition-shadow border"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{s.full_name}</div>
                    <div className="text-[10px] text-muted-foreground truncate">{s.company || "—"}</div>
                    {s.source_link && (
                      <a
                        href={s.source_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary mt-0.5"
                      >
                        <ExternalLink className="h-2.5 w-2.5" /> {s.source_name || "Source"}
                      </a>
                    )}
                  </div>
                  <Badge
                    className="text-[9px] font-semibold border h-5 shrink-0"
                    style={{
                      backgroundColor: "hsl(45 75% 52% / 0.1)",
                      color: "hsl(45 75% 35%)",
                      borderColor: "hsl(45 75% 52% / 0.4)",
                    }}
                  >
                    SGNL: {s.investor_tier || "QC"}
                  </Badge>
                </div>

                <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-secondary/50 border">
                  <span className="text-primary">{reasonIcon(s.signal_reason)}</span>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Signal
                  </span>
                  <span className="text-[10px] font-semibold ml-auto truncate">{s.signal_reason || "—"}</span>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  className="w-full h-7 text-[10px] gap-1.5 mt-auto"
                  onClick={() => open(s)}
                >
                  <Sparkles className="h-3 w-3" /> Review Draft
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Drawer with AI draft */}
      <Sheet open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <SheetContent className="sm:max-w-lg flex flex-col">
          <SheetHeader>
            <SheetTitle className="text-sm font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              AI Draft — {active?.full_name}
            </SheetTitle>
            <SheetDescription className="text-[10px]">
              Signal: {active?.signal_reason} · {active?.company}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto space-y-3 py-4">
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                Subject
              </label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                Body
              </label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="text-xs min-h-[260px] leading-relaxed"
              />
              <ComplianceFooter />
            </div>
          </div>

          <SheetFooter className="gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setActive(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5"
              disabled={approve.isPending}
              onClick={() => active && approve.mutate(active)}
            >
              <Send className="h-3 w-3" /> Approve & Start Sequence
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </CRMLayout>
  );
}
