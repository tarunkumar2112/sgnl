import { useEffect, useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Activity, Building2, Gem, Briefcase, Cpu } from "lucide-react";

type Lead = {
  id: string;
  full_name: string;
  company: string | null;
  signal_reason: string | null;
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
  match: (l: Lead) => boolean;
};

const AGENTS: Agent[] = [
  {
    id: "robert",
    name: "Robert Real Estate",
    short: "RR",
    beat: "1031 exchanges · property liquidity events",
    icon: Building2,
    match: (l) => /real estate|property|1031|REIT|landlord|broker/i.test(`${l.signal_reason} ${l.source_name} ${l.company}`),
  },
  {
    id: "larry",
    name: "Larry Luxury",
    short: "LL",
    beat: "UHNW lifestyle · yacht, art & jet sales",
    icon: Gem,
    match: (l) => /luxury|yacht|art|jet|mansion|estate/i.test(`${l.signal_reason} ${l.source_name} ${l.company}`),
  },
  {
    id: "bernice",
    name: "Bernice Business",
    short: "BB",
    beat: "M&A · founder exits · acqui-hires",
    icon: Briefcase,
    match: (l) => /exit|acqui|sold|merger|IPO|founder|business sale/i.test(`${l.signal_reason} ${l.source_name} ${l.company}`),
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

export default function AgentWorkforce() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("leads")
        .select("id, full_name, company, signal_reason, source_name, category, created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      setLeads((data as Lead[]) || []);
    })();
    const i = setInterval(() => setTick((t) => t + 1), 2000);
    return () => clearInterval(i);
  }, []);

  return (
    <CRMLayout>
      {/* Force corporate dark surface inside layout */}
      <div className="min-h-full bg-[#0B0F17] text-slate-200">
        <div className="p-6 space-y-5 max-w-[1400px] mx-auto">
          <header className="flex items-end justify-between border-b border-amber-500/15 pb-4">
            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-amber-400/80 font-mono">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)] animate-pulse" />
                SGNL · Autonomous Agent Workforce
              </div>
              <h1 className="text-2xl font-semibold tracking-tight mt-1 text-slate-50">Agent Workforce</h1>
              <p className="text-[11px] text-slate-400 font-mono mt-1">
                {AGENTS.length} agents deployed · {leads.length} signals indexed · sync {tick}s
              </p>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
              <Cpu className="h-3 w-3 text-amber-400/70" />
              compute: nominal
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {AGENTS.map((agent) => {
              const matched = leads.filter(agent.match).slice(0, 3);
              const display = matched.length ? matched : leads.slice(0, 3);
              const Icon = agent.icon;
              return (
                <div
                  key={agent.id}
                  className="rounded-md border border-amber-500/10 bg-gradient-to-b from-[#11161F] to-[#0D1219] overflow-hidden shadow-[0_0_0_1px_rgba(251,191,36,0.04)]"
                >
                  {/* Header */}
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-amber-500/10 bg-[#0F141C]">
                    <Avatar className="h-10 w-10 border border-amber-500/20">
                      <AvatarFallback className="bg-[#1A2030] text-amber-300 font-mono text-[12px] font-semibold">
                        {agent.short}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Icon className="h-3 w-3 text-amber-400/80" />
                        <span className="text-[13px] font-semibold text-slate-50 truncate">{agent.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono truncate">{agent.beat}</div>
                    </div>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-sm border border-amber-500/30 bg-amber-500/5">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)] animate-pulse" />
                      <span className="font-mono text-[9px] uppercase tracking-wider text-amber-300">Active</span>
                    </div>
                  </div>

                  {/* Live feed */}
                  <div className="px-4 py-3 font-mono text-[11px] leading-relaxed min-h-[150px] bg-[#0B0F17]">
                    <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em] text-slate-500 mb-2">
                      <span className="flex items-center gap-1">
                        <Activity className="h-2.5 w-2.5 text-amber-400/70" />
                        live signal feed
                      </span>
                      <span>last 3</span>
                    </div>
                    {display.length === 0 ? (
                      <div className="text-slate-600 italic">// awaiting signals…</div>
                    ) : (
                      <ul className="space-y-1.5">
                        {display.map((s, i) => (
                          <li key={s.id} className="flex items-start gap-2">
                            <span className="text-slate-600 shrink-0">[{String(i + 1).padStart(2, "0")}]</span>
                            <span className={`shrink-0 ${i === 0 ? "text-amber-400 animate-pulse" : "text-slate-700"}`}>›</span>
                            <span className="flex-1 truncate">
                              <span className="text-slate-100">{s.full_name}</span>
                              <span className="text-slate-500"> · {s.signal_reason || s.source_name || s.category}</span>
                            </span>
                            <span className="text-slate-600 shrink-0 text-[10px]">{timeAgo(s.created_at)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between px-4 py-2 border-t border-amber-500/10 bg-[#0F141C] font-mono text-[10px] text-slate-500">
                    <span>matches: <span className="text-slate-200">{leads.filter(agent.match).length}</span></span>
                    <span>uptime: <span className="text-amber-300">99.{(97 + (tick % 3))}%</span></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </CRMLayout>
  );
}
