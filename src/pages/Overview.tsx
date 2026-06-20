import { useMemo } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { kanbanDeals, kanbanStages } from "@/data/mockData";
import { CircleDollarSign, CheckCircle2, TrendingUp, Users } from "lucide-react";
import { useSidebarMode } from "@/hooks/useSidebarMode";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const parseAmount = (s: string) => parseFloat(s.replace(/[$M,]/g, ""));

const Overview = () => {
  const mode = useSidebarMode();
  const isClientMode = mode === "clients";

  // In client mode, fetch real deals filtered to funded stages
  const { data: clientDeals } = useQuery({
    queryKey: ["client-deals"],
    enabled: isClientMode,
    queryFn: async () => {
      const { data } = await supabase
        .from("deals")
        .select("*")
        .in("stage", ["Committed", "Closed/Funded", "Reviewing", "Engaged"])
        .is("archived_at", null)
        .order("updated_at", { ascending: false });
      return data || [];
    },
  });

  const deals = isClientMode
    ? (clientDeals || []).map(d => ({ ...d, amount: d.amount, stage: d.stage, firmName: d.firm_name, advisorName: d.advisor_name, id: d.id }))
    : kanbanDeals;

  const stages = isClientMode
    ? ["Engaged", "Reviewing", "Committed", "Closed/Funded"]
    : kanbanStages;

  const { softCircled, funded, totalPipeline, stageBreakdown, topDeals } = useMemo(() => {
    const sc = deals.filter(d => d.stage === "Committed");
    const fn = deals.filter(d => d.stage === "Closed/Funded");
    const softCircled = sc.reduce((s, d) => s + parseAmount(d.amount), 0);
    const funded = fn.reduce((s, d) => s + parseAmount(d.amount), 0);
    const totalPipeline = deals.reduce((s, d) => s + parseAmount(d.amount), 0);

    const stageBreakdown = stages.map(stage => {
      const stageDeals = deals.filter(d => d.stage === stage);
      return { stage, count: stageDeals.length, total: stageDeals.reduce((s, d) => s + parseAmount(d.amount), 0) };
    });

    const topDeals = [...deals]
      .sort((a, b) => parseAmount(b.amount) - parseAmount(a.amount));

    return { softCircled, funded, totalPipeline, stageBreakdown, topDeals };
  }, [deals, stages]);

  const conversionRate = totalPipeline > 0 ? ((softCircled + funded) / totalPipeline * 100).toFixed(0) : "0";

  return (
    <CRMLayout>
      <div className="max-w-7xl mx-auto space-y-5">
        <div>
          <h1 className="text-xl font-semibold">
            {isClientMode ? "Client Overview" : "Management Overview"}
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            {isClientMode
              ? "Portfolio performance across existing client relationships"
              : "Pipeline performance summary across all funds"}
          </p>
        </div>

        {/* Hero Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="shadow-none border bg-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <CircleDollarSign className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Committed</p>
                  <p className="text-3xl font-display font-semibold tracking-tight text-success">${softCircled.toFixed(0)}M</p>
                </div>
              </div>
              <div className="text-[10px] text-muted-foreground">
                {deals.filter(d => d.stage === "Committed").length} deals at committed stage
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-none border bg-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-funded/10 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-funded" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Funded</p>
                  <p className="text-3xl font-display font-semibold tracking-tight text-funded">${funded.toFixed(0)}M</p>
                </div>
              </div>
              <div className="text-[10px] text-muted-foreground">
                {deals.filter(d => d.stage === "Closed/Funded").length} deals closed/funded
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-none border bg-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Conversion Rate</p>
                  <p className="text-3xl font-display font-semibold tracking-tight">{conversionRate}%</p>
                </div>
              </div>
              <div className="text-[10px] text-muted-foreground">
                Committed + Funded as % of total ${totalPipeline.toFixed(0)}M pipeline
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* All Deals ranked by size */}
          <Card className="lg:col-span-3 shadow-none border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-primary" />
                {isClientMode ? "Client Deals by Size" : "All Deals by Size"}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b bg-secondary/30">
                    <th className="text-left py-2.5 px-4 font-medium text-muted-foreground uppercase tracking-wider">Firm</th>
                    <th className="text-left py-2.5 px-4 font-medium text-muted-foreground uppercase tracking-wider hidden md:table-cell">Advisor</th>
                    <th className="text-left py-2.5 px-4 font-medium text-muted-foreground uppercase tracking-wider">Stage</th>
                    <th className="text-right py-2.5 px-4 font-medium text-muted-foreground uppercase tracking-wider">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {topDeals.map(deal => (
                    <tr key={deal.id} className="border-b last:border-0 hover:bg-secondary/20 transition-colors">
                      <td className="py-2.5 px-4 font-medium">{deal.firmName}</td>
                      <td className="py-2.5 px-4 text-muted-foreground hidden md:table-cell">{deal.advisorName}</td>
                      <td className="py-2.5 px-4">
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                          deal.stage === "Closed/Funded" ? "bg-funded/15 text-funded border-funded/30" :
                          deal.stage === "Committed" ? "bg-success/15 text-success border-success/30" :
                          deal.stage === "Reviewing" ? "bg-primary/15 text-primary border-primary/30" :
                          "bg-secondary text-muted-foreground border-border"
                        }`}>{deal.stage}</span>
                      </td>
                      <td className={`py-2.5 px-4 text-right font-display font-semibold ${
                        deal.stage === "Closed/Funded" ? "text-funded" :
                        deal.stage === "Committed" ? "text-success" : ""
                      }`}>{deal.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Stage Waterfall */}
          <Card className="lg:col-span-2 shadow-none border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold">Pipeline by Stage</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              {stageBreakdown.map(s => {
                const pct = totalPipeline > 0 ? (s.total / totalPipeline) * 100 : 0;
                const barColor =
                  s.stage === "Closed/Funded" ? "bg-funded" :
                  s.stage === "Committed" ? "bg-success" :
                  s.stage === "Reviewing" ? "bg-primary" :
                  s.stage === "Engaged" ? "bg-primary/60" :
                  "bg-muted-foreground/40";
                return (
                  <div key={s.stage}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium">{s.stage}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground">{s.count} deals</span>
                        <span className="text-xs font-display font-semibold">${s.total.toFixed(0)}M</span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div className={`h-full rounded-full ${barColor} transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </CRMLayout>
  );
};

export default Overview;