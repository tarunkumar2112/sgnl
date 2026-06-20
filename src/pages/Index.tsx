import { useState, useEffect, useRef } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Users, DollarSign, TrendingUp, ArrowUpRight, Calendar, User, Activity, Newspaper, MapPin, Handshake, Trophy, Megaphone, Plane } from "lucide-react";
import { useActivity } from "@/contexts/ActivityContext";
import { useSidebarMode } from "@/hooks/useSidebarMode";
import { ManageDashboard } from "@/components/ManageDashboard";
import { useTeam } from "@/contexts/TeamContext";
import { ScrollArea } from "@/components/ui/scroll-area";


import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ACTIVE_PIPELINE_STAGES } from "@/data/mockData";

function parseAmount(amount: string): number {
  const cleaned = amount.replace(/[^0-9.]/g, "");
  return parseFloat(cleaned) || 0;
}

function AnimatedNumber({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<number>();

  useEffect(() => {
    const duration = 800;
    const start = performance.now();
    const from = 0;
    const to = value;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setDisplay(Math.round(from + (to - from) * eased));
      if (progress < 1) ref.current = requestAnimationFrame(tick);
    };

    ref.current = requestAnimationFrame(tick);
    return () => { if (ref.current) cancelAnimationFrame(ref.current); };
  }, [value]);

  return <>{prefix}{display}{suffix}</>;
}

const Dashboard = () => {
  const mode = useSidebarMode();
  const isClientMode = mode === "clients";
  const { tasks, toggleTask } = useActivity();
  const { currentUser } = useTeam();
  const [myPortfolioOnly, setMyPortfolioOnly] = useState(false);

  // Live data queries
  const { data: firms = [], isLoading: firmsLoading } = useQuery({
    queryKey: ["dashboard-firms"],
    queryFn: async () => {
      const { data, error } = await supabase.from("firms").select("id, status").order("name");
      if (error) throw error;
      return data || [];
    },
  });

  const { data: advisorCount = 0, isLoading: advisorsLoading } = useQuery({
    queryKey: ["dashboard-advisors"],
    queryFn: async () => {
      const { count, error } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("contact_type", "wealth_advisor");
      if (error) throw error;
      return count || 0;
    },
  });

  const { data: deals = [], isLoading: dealsLoading } = useQuery({
    queryKey: ["dashboard-deals"],
    queryFn: async () => {
      const { data, error } = await supabase.from("deals").select("*").is("archived_at", null).order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const { data: newsItems = [] } = useQuery({
    queryKey: ["kpc-news"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("kpc_news" as any)
        .select("*")
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(6);
      if (error) throw error;
      return (data || []) as unknown as Array<{ id: string; title: string; body: string; category: string; icon_key: string; pinned: boolean; created_at: string }>;
    },
  });

  const isLoading = firmsLoading || advisorsLoading || dealsLoading;

  if (isClientMode) {
    return <CRMLayout><ManageDashboard /></CRMLayout>;
  }

  const activeFirms = firms.filter(f => f.status === "Active").length;
  const activeDeals = deals.filter(d => (ACTIVE_PIPELINE_STAGES as readonly string[]).includes(d.stage));
  const totalPipelineValue = activeDeals.reduce((sum, d) => sum + parseAmount(d.amount), 0);
  const softCircleDeals = deals.filter(d => d.stage === "Committed" || d.stage === "Closed/Funded");
  const softCircleValue = softCircleDeals.reduce((sum, d) => sum + parseAmount(d.amount), 0);

  const stats = [
    { label: "Active Firms", numValue: activeFirms, prefix: "", suffix: "", icon: Building2 },
    { label: "Advisor Contacts", numValue: advisorCount, prefix: "", suffix: "", icon: Users },
    { label: "Pipeline Value", numValue: Math.round(totalPipelineValue), prefix: "$", suffix: "M", icon: DollarSign },
    { label: "Soft Circle + Funded", numValue: Math.round(softCircleValue), prefix: "$", suffix: "M", icon: TrendingUp },
  ];

  const pendingTasks = tasks.filter(t => !t.done).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const completedTasks = tasks.filter(t => t.done);

  const stageStyle = (stage: string) =>
    stage === "Legal/Funding" ? "bg-funded/15 text-funded border-funded/30" :
    stage === "Soft Circle" ? "bg-success/15 text-success border-success/30" :
    stage === "DD / Data Room" ? "bg-primary/15 text-primary border-primary/30" :
    "bg-secondary text-muted-foreground border-border";

  return (
    <CRMLayout>
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Business Development Overview</h1>
            <p className="text-muted-foreground text-xs mt-0.5">Signl IR — Sales & Distribution</p>
          </div>
        </div>

        {/* Hero Metric + Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Hero card — Pipeline Value */}
          <Card 
            className="col-span-2 lg:col-span-1 shadow-none border-0 relative overflow-hidden group transition-all duration-300 hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-0.5"
            style={{ background: "var(--gradient-primary)" }}
          >
            <CardContent className="p-4 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="h-4 w-4 text-primary-foreground/70" />
                <ArrowUpRight className="h-3.5 w-3.5 text-primary-foreground/50 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              {isLoading ? (
                <Skeleton className="h-9 w-24 bg-primary-foreground/20" />
              ) : (
                <p className="text-3xl font-bold tracking-tight font-display text-primary-foreground">
                  <AnimatedNumber value={Math.round(totalPipelineValue)} prefix="$" suffix="M" />
                </p>
              )}
              <p className="text-[10px] text-primary-foreground/60 mt-1 uppercase tracking-wider font-medium">Total Pipeline</p>
            </CardContent>
            {/* Subtle shimmer overlay */}
            <div className="absolute inset-0 opacity-[0.07] bg-gradient-to-r from-transparent via-white to-transparent" style={{ backgroundSize: "200% 100%", animation: "shimmer 3s ease-in-out infinite" }} />
          </Card>

          {stats.filter(s => s.label !== "Pipeline Value").map((stat, i) => (
            <Card 
              key={stat.label} 
              className="shadow-none border bg-card group transition-all duration-300 hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-0.5 opacity-0 animate-fade-up"
              style={{ animationDelay: `${(i + 1) * 100}ms`, animationFillMode: "forwards" }}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="p-1.5 rounded-md bg-primary/8 group-hover:bg-primary/12 transition-colors">
                    <stat.icon className="h-3.5 w-3.5 text-primary" />
                  </div>
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <p className="text-2xl font-bold tracking-tight font-display"><AnimatedNumber value={stat.numValue} prefix={stat.prefix} suffix={stat.suffix} /></p>
                )}
                <p className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wider">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
          
        </div>

        {/* Pipeline Overview Funnel */}
        {!dealsLoading && activeDeals.length > 0 && (() => {
          const stages = ["Prospecting", "Engaged", "Reviewing", "Committed"];
          const stageColors: Record<string, string> = {
            "Prospecting": "bg-muted text-muted-foreground border-border",
            "Engaged": "bg-primary/10 text-primary border-primary/20",
            "Reviewing": "bg-warning/15 text-warning border-warning/30",
            "Committed": "bg-success/15 text-success border-success/30",
          };
          const stageBars: Record<string, string> = {
            "Prospecting": "bg-muted-foreground/30",
            "Engaged": "bg-primary/40",
            "Reviewing": "bg-warning/60",
            "Committed": "bg-success/60",
          };
          const stageData = stages.map(stage => {
            const stageDeals = activeDeals.filter(d => d.stage === stage);
            const firmSet = new Set(stageDeals.map(d => d.firm_name));
            const totalValue = stageDeals.reduce((sum, d) => sum + parseAmount(d.amount), 0);
            return { stage, firms: firmSet.size, deals: stageDeals.length, value: totalValue };
          }).filter(s => s.deals > 0);
          const maxDeals = Math.max(...stageData.map(s => s.deals), 1);

          return (
            <Card className="shadow-none border opacity-0 animate-fade-up" style={{ animationDelay: "300ms", animationFillMode: "forwards" }}>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <div className="p-1 rounded-md bg-primary/10">
                    <Activity className="h-3.5 w-3.5 text-primary" />
                  </div>
                  Pipeline Overview
                  <span className="text-[10px] font-normal text-muted-foreground ml-auto">
                    {new Set(activeDeals.map(d => d.firm_name)).size} firms · {activeDeals.length} deals
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {stages.map((stage, i) => {
                    const data = stageData.find(s => s.stage === stage) || { firms: 0, deals: 0, value: 0, stage };
                    const barPct = maxDeals > 0 ? (data.deals / maxDeals) * 100 : 0;
                    return (
                      <div 
                        key={stage} 
                        className={`rounded-lg border p-3 ${stageColors[stage]} transition-all duration-300 hover:shadow-[var(--shadow-glow)] hover:-translate-y-0.5 opacity-0 animate-slide-up-fade`}
                        style={{ animationDelay: `${400 + i * 80}ms`, animationFillMode: "forwards" }}
                      >
                        <p className="text-[10px] font-medium uppercase tracking-wider mb-2 truncate">{stage}</p>
                        <div className="space-y-1.5">
                          <div className="flex items-baseline gap-1">
                            <span className="text-lg font-bold font-display">
                              <AnimatedNumber value={data.firms} />
                            </span>
                            <span className="text-[10px] opacity-70">firms</span>
                          </div>
                          <div className="flex items-baseline gap-1">
                            <span className="text-xs font-semibold font-display">
                              <AnimatedNumber value={data.deals} />
                            </span>
                            <span className="text-[10px] opacity-70">deals</span>
                          </div>
                          {data.value > 0 && (
                            <p className="text-[10px] font-display font-semibold opacity-80">
                              $<AnimatedNumber value={Math.round(data.value)} />M
                            </p>
                          )}
                          <div className="h-1.5 rounded-full bg-black/5 mt-1 overflow-hidden">
                            <div className={`h-full rounded-full ${stageBars[stage]} transition-all duration-1000 ease-out`} style={{ width: `${barPct}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })()}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Pipeline Activity */}
          <Card className="lg:col-span-3 shadow-none border group transition-all duration-300 hover:shadow-[var(--shadow-glow)] opacity-0 animate-fade-up" style={{ animationDelay: "500ms", animationFillMode: "forwards" }}>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold">Pipeline Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {dealsLoading ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
                </div>
              ) : deals.length === 0 ? (
                <p className="text-xs text-muted-foreground py-8 text-center">No active deals. Add deals from the Pipeline page.</p>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b bg-secondary/30">
                      <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Firm</th>
                      <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider hidden md:table-cell">Fund</th>
                      <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Stage</th>
                      <th className="text-right py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deals.slice(0, 8).map((deal) => (
                      <tr key={deal.id} className="border-b last:border-0 hover:bg-secondary/30 transition-colors group/row">
                        <td className="py-2.5 px-4">
                          <p className="font-medium text-xs group-hover/row:text-primary transition-colors">{deal.firm_name}</p>
                          <p className="text-muted-foreground text-[10px]">{deal.advisor_name}</p>
                        </td>
                        <td className="py-2.5 px-4 text-muted-foreground hidden md:table-cell">{deal.fund}</td>
                        <td className="py-2.5 px-4">
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${stageStyle(deal.stage)}`}>
                            {deal.stage}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold font-display">{deal.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

          {/* Follow-Up Tasks */}
          <Card className="lg:col-span-2 shadow-none border transition-all duration-300 hover:shadow-[var(--shadow-glow)] opacity-0 animate-fade-up" style={{ animationDelay: "600ms", animationFillMode: "forwards" }}>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <div className="p-1 rounded-md bg-primary/10">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                </div>
                Follow-Up Tasks
                {pendingTasks.length > 0 && (
                  <span className="text-[10px] bg-primary/15 text-primary px-1.5 py-0.5 rounded-full font-display font-semibold">{pendingTasks.length}</span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {pendingTasks.length === 0 && completedTasks.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">No follow-up tasks. Use Quick Log to create one.</p>
              ) : (
                <>
                  {pendingTasks.map(task => {
                    const isOverdue = task.dueDate < new Date().toISOString().split("T")[0];
                    return (
                      <div key={task.id} className={`p-3 rounded-lg border transition-all duration-200 hover:shadow-sm ${isOverdue ? "bg-destructive/5 border-destructive/20" : "bg-secondary/30 border-border/50 hover:border-primary/20"}`}>
                        <div className="flex items-start gap-2.5">
                          <Checkbox className="mt-0.5" checked={false} onCheckedChange={() => toggleTask(task.id)} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs leading-relaxed">{task.note}</p>
                            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                              <div className="flex items-center gap-1">
                                <User className="h-2.5 w-2.5 text-muted-foreground" />
                                <span className="text-[10px] text-muted-foreground">{task.advisorName}</span>
                              </div>
                              <span className="text-[10px] text-muted-foreground">·</span>
                              <span className="text-[10px] text-muted-foreground">{task.firmName}</span>
                              <span className="text-[10px] text-muted-foreground">·</span>
                              <span className={`text-[10px] font-display font-semibold ${isOverdue ? "text-destructive" : "text-muted-foreground"}`}>{task.dueDate}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {completedTasks.length > 0 && (
                    <div className="pt-2 border-t">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">Completed</p>
                      {completedTasks.slice(0, 3).map(task => (
                        <div key={task.id} className="flex items-center gap-2 py-1.5 opacity-50">
                          <Checkbox checked onCheckedChange={() => toggleTask(task.id)} className="mt-0" />
                          <span className="text-[10px] line-through text-muted-foreground">{task.note}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Signl News */}
        <Card className="shadow-none border opacity-0 animate-fade-up" style={{ animationDelay: "700ms", animationFillMode: "forwards" }}>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <div className="p-1 rounded-md bg-primary/10">
                <Newspaper className="h-3.5 w-3.5 text-primary" />
              </div>
              Signl News
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {newsItems.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">No news yet. Add updates from Settings.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {newsItems.map((item, i) => {
                  const IconComponent = {
                    Plane, Handshake, Trophy, Megaphone, MapPin, Newspaper,
                    Calendar, Users, Building2, TrendingUp,
                  }[item.icon_key] || Newspaper;
                  const categoryStyle: Record<string, { bg: string; dot: string }> = {
                    "Conference": { bg: "bg-primary/10 text-primary border-primary/20", dot: "bg-primary" },
                    "Client Meeting": { bg: "bg-success/10 text-success border-success/20", dot: "bg-success" },
                    "Win": { bg: "bg-funded/10 text-funded border-funded/20", dot: "bg-funded" },
                    "Announcement": { bg: "bg-warning/10 text-warning border-warning/20", dot: "bg-warning" },
                    "General": { bg: "bg-secondary text-muted-foreground border-border", dot: "bg-muted-foreground" },
                  };
                  const style = categoryStyle[item.category] || categoryStyle["General"];
                  const timeAgo = (() => {
                    const diff = Date.now() - new Date(item.created_at).getTime();
                    const days = Math.floor(diff / 86400000);
                    if (days === 0) return "Today";
                    if (days === 1) return "Yesterday";
                    if (days < 7) return `${days}d ago`;
                    return new Date(item.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                  })();
                  return (
                    <div 
                      key={item.id} 
                      className={`rounded-lg border p-3 ${style.bg} transition-all duration-300 hover:shadow-sm hover:-translate-y-0.5 opacity-0 animate-slide-up-fade`}
                      style={{ animationDelay: `${800 + i * 80}ms`, animationFillMode: "forwards" }}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="mt-0.5 p-1.5 rounded-md bg-background/50">
                          <IconComponent className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-semibold leading-tight">{item.title}</p>
                            {item.pinned && <span className="text-[9px] bg-warning/20 text-warning px-1 py-0.5 rounded font-medium">📌</span>}
                          </div>
                          {item.body && <p className="text-[10px] opacity-80 mt-1 line-clamp-2">{item.body}</p>}
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className={`inline-block w-1.5 h-1.5 rounded-full ${style.dot}`} />
                            <span className="text-[9px] font-medium uppercase tracking-wider opacity-60">{item.category}</span>
                            <span className="text-[9px] opacity-50">·</span>
                            <span className="text-[9px] opacity-50">{timeAgo}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </CRMLayout>
  );
};

export default Dashboard;
