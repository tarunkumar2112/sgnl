import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, Brain, Sparkles, ChevronRight, Layers } from "lucide-react";
import { PipelineEmailDialog, PipelineEmailContext } from "@/components/PipelineEmailDialog";

interface Props {
  firmName: string;
  totalAum: number;
  primaryAdvisorName?: string | null;
  primaryAdvisorEmail?: string | null;
}

const moduleColor = "text-primary";

export function AgenticOpportunitiesPanel({ firmName, totalAum, primaryAdvisorName, primaryAdvisorEmail }: Props) {
  const [open, setOpen] = useState(false);
  const [ctx, setCtx] = useState<PipelineEmailContext | null>(null);

  // Rough expansion estimates anchored to firm AUM. Treated as illustrative ranges.
  const compBase = Math.max(25_000, Math.round((totalAum * 0.00005) / 1000) * 1000);
  const fmt = (n: number) =>
    n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `$${Math.round(n / 1_000)}K` : `$${n}`;

  const modules = [
    {
      Icon: Shield,
      label: "Compliance Agent",
      body: "SEC/FINRA-aware drafts, oversight logs, attestations.",
      estimate: fmt(compBase),
      cadence: "/ yr",
    },
    {
      Icon: Users,
      label: "Client Service Agent",
      body: "Review cadence, RMD nudges, life-event detection.",
      estimate: fmt(Math.round(compBase * 1.4)),
      cadence: "/ yr",
    },
    {
      Icon: Brain,
      label: "Research Agent",
      body: "Portfolio Q&A in natural language across all clients.",
      estimate: fmt(Math.round(compBase * 1.2)),
      cadence: "/ yr",
    },
    {
      Icon: Sparkles,
      label: "Marketing Agent",
      body: "Personalized content + outreach at firm scale.",
      estimate: fmt(Math.round(compBase * 0.9)),
      cadence: "/ yr",
    },
  ];

  const openDiscuss = (moduleLabel: string) => {
    setCtx({
      advisorName: primaryAdvisorName || undefined,
      advisorEmail: primaryAdvisorEmail || undefined,
      firmName,
      fund: moduleLabel,
      stage: "Tech Partner Expansion",
    });
    setOpen(true);
  };

  return (
    <>
      <Card className="shadow-none border lg:col-span-12 border-primary/20 bg-primary/[0.02]">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Layers className={`h-4 w-4 ${moduleColor}`} />
                Agentic Opportunities at {firmName}
              </CardTitle>
              <p className="text-[11px] text-muted-foreground mt-1">
                Distribution earns the seat. These modules expand Signl from CRM into a trusted tech partner across the firm.
              </p>
            </div>
            <Badge variant="outline" className="text-[9px] tracking-wider uppercase border-primary/30 text-primary">
              Phase 2
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {modules.map((m) => (
              <div key={m.label} className="rounded-lg border bg-background p-4 flex flex-col">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <m.Icon className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div className="text-xs font-semibold">{m.label}</div>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed mb-3 flex-1">{m.body}</p>
                <div className="flex items-center justify-between border-t pt-2.5">
                  <div>
                    <div className="text-[9px] uppercase tracking-wider text-muted-foreground">Est. expansion</div>
                    <div className="text-xs font-display font-medium">
                      {m.estimate}
                      <span className="text-[10px] text-muted-foreground font-normal">{m.cadence}</span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 text-[10px] px-2 gap-1 text-primary hover:text-primary hover:bg-primary/10"
                    onClick={() => openDiscuss(m.label)}
                  >
                    Discuss <ChevronRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground/70 mt-3 italic">
            Expansion estimates are illustrative ranges anchored to firm AUM, not committed pricing.
          </p>
        </CardContent>
      </Card>

      <PipelineEmailDialog open={open} onOpenChange={setOpen} context={ctx} />
    </>
  );
}
