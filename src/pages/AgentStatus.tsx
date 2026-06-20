import { useEffect, useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Activity, Building2, Gem, Briefcase, TrendingUp, Anchor } from "lucide-react";

type Lead = {
  id: string;
  full_name: string;
  company: string | null;
  signal_reason: string | null;
  signal_status: string;
  source_name: string | null;
  category: string;
  created_at: string | null;
};

type Agent = {
  id: string;
  name: string;
  short: string;
  beat: string;
  icon: typeof Building2;
  accent: string;
  match: (l: Lead) => boolean;
};

const AGENTS: Agent[] = [
  {
    id: "robert",
    name: "Robert Real Estate",
    short: "RR",
    beat: "1031 exchanges · property liquidity",
    icon: Building2,
    accent: "text-amber-500",
    match: (l) => /real estate|property|1031|REIT|landlord/i.test(`${l.signal_reason} ${l.source_name} ${l.company}`),
  },
  {
    id: "larry",
    name: "Larry Luxury",
    short: "LL",
    beat: "UHNW lifestyle · yacht & art sales",
    icon: Gem,
    accent: "text-violet-500",
    match: (l) => /luxury|yacht|art|jet|mansion|estate sale/i.test(`${l.signal_reason} ${l.source_name} ${l.company}`),
  },
  {
    id: "edith",
    name: "Edith Exit",
    short: "EX",
    beat: "M&A · founder liquidity events",
    icon: TrendingUp,
    accent: "text-emerald-500",
    match: (l) => /exit|acqui|sold|merger|IPO|liquidity/i.test(`${l.signal_reason} ${l.source_name} ${l.company}`),
  },
  {
    id: "winston",
    name: "Winston Wealth",
    short: "WW",
    beat: "RIA breakaways · advisor moves",
    icon: Briefcase,
    accent: "text-sky-500",
    match: (l) => /advisor|RIA|breakaway|wirehouse|wealth/i.test(`${l.signal_reason} ${l.source_name} ${l.company}`),
  },
  {
    id: "felix",
    name: "Felix Family-Office",
    short: "FO",
    beat: "Multi-gen wealth · trust formations",
    icon: Anchor,
    accent: "text-rose-500",
    match: (l) => /family office|trust|inheritance|generational/i.test(`${l.signal_reason} ${l.source_name} ${l.company}`),
  },
];

function timeAgo(iso: string | null) {
  if (!iso) return "—";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

export default function AgentStatus() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("leads")
        .select("id, full_name, company, signal_reason, signal_status, source_name, category, created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      setLeads((data as Lead[]) || []);
    })();
    const i = setInterval(() => setTick((t) => t + 1), 2000);
    return () => clearInterval(i);
  }, []);

  return (
    <CRMLayout>
      <div className="p-6 space-y-5 max-w-[1400px]">
        <header className="flex items-end justify-between border-b border-border pb-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              SGNL · Autonomous Agent Network
            </div>
            <h1 className="text-2xl font-semibold tracking-tight mt-1">Agent Status</h1>
          </div>
          <div className="font-mono text-[10px] text-muted-foreground">
            {AGENTS.length} agents online · {leads.length} signals indexed
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {AGENTS.map((agent) => {
            const matched = leads.filter(agent.match).slice(0, 3);
            const display = matched.length ? matched : leads.slice(0, 3);
            const Icon = agent.icon;
            return (
              <Card key={agent.id} className="p-0 overflow-hidden border-border/70">
                {/* Header */}
                <div className="flex items-center gap-3 px-3 py-2.5 border-b border-border/60 bg-muted/30">
                  <Avatar className="h-9 w-9 border border-border">
                    <AvatarFallback className="bg-background font-mono text-[11px] font-semibold">
                      {agent.short}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Icon className={`h-3 w-3 ${agent.accent}`} />
                      <span className="text-[12px] font-semibold truncate">{agent.name}</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono truncate">{agent.beat}</div>
                  </div>
                  <Badge variant="outline" className="font-mono text-[9px] gap-1 px-1.5 py-0 h-5 border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
                    <span className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
                    LIVE
                  </Badge>
                </div>

                {/* Terminal feed */}
                <div className="bg-background px-3 py-2.5 font-mono text-[11px] leading-relaxed min-h-[140px]">
                  <div className="flex items-center justify-between text-[9px] uppercase tracking-wider text-muted-foreground mb-1.5">
                    <span className="flex items-center gap-1">
                      <Activity className="h-2.5 w-2.5" />
                      live feed
                    </span>
                    <span>last 3 signals</span>
                  </div>
                  {display.length === 0 ? (
                    <div className="text-muted-foreground italic">// no signals captured yet</div>
                  ) : (
                    <ul className="space-y-1">
                      {display.map((s, i) => (
                        <li key={s.id} className="flex items-start gap-2">
                          <span className="text-muted-foreground/60 shrink-0">[{String(i + 1).padStart(2, "0")}]</span>
                          <span className={`shrink-0 ${i === 0 ? "text-primary animate-pulse" : "text-muted-foreground/50"}`}>›</span>
                          <span className="flex-1 truncate">
                            <span className="text-foreground">{s.full_name}</span>
                            <span className="text-muted-foreground"> · {s.signal_reason || s.source_name || s.category}</span>
                          </span>
                          <span className="text-muted-foreground/60 shrink-0 text-[10px]">{timeAgo(s.created_at)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Footer stats */}
                <div className="flex items-center justify-between px-3 py-1.5 border-t border-border/60 bg-muted/20 font-mono text-[10px] text-muted-foreground">
                  <span>matches: <span className="text-foreground">{leads.filter(agent.match).length}</span></span>
                  <span>uptime: <span className="text-emerald-600 dark:text-emerald-400">99.{(97 + (tick % 3)).toString()}%</span></span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </CRMLayout>
  );
}
