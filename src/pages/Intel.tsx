import { useState, useMemo } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock, Target } from "lucide-react";
import { firms, advisors } from "@/data/mockData";
import { RIASearchPanel } from "@/components/RIASearchPanel";

const daysSince = (dateStr: string) => {
  const diff = new Date("2026-03-05").getTime() - new Date(dateStr).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

const Intel = () => {
  const [staleThreshold, setStaleThreshold] = useState(30);
  const [tierFilter, setTierFilter] = useState<number | null>(null);

  const staleFirms = useMemo(() => {
    return firms
      .filter(f => {
        const days = daysSince(f.lastContacted);
        const matchesTier = !tierFilter || f.tier === tierFilter;
        return days >= staleThreshold && matchesTier && f.status !== "Inactive";
      })
      .sort((a, b) => daysSince(b.lastContacted) - daysSince(a.lastContacted));
  }, [staleThreshold, tierFilter]);

  const staleAdvisors = useMemo(() => {
    return advisors
      .filter(a => {
        const days = daysSince(a.lastContacted);
        const matchesTier = !tierFilter || a.tier === tierFilter;
        return days >= staleThreshold && matchesTier;
      })
      .sort((a, b) => daysSince(b.lastContacted) - daysSince(a.lastContacted));
  }, [staleThreshold, tierFilter]);

  const totalStaleAUM = staleFirms.reduce((sum, f) => sum + f.aum, 0);

  return (
    <CRMLayout>
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">Marketing Intelligence</h1>
            <p className="text-muted-foreground text-xs mt-0.5">Identify stale opportunities and re-engagement targets</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {[30, 45, 60, 90].map(d => (
                <Button
                  key={d}
                  variant={staleThreshold === d ? "default" : "outline"}
                  size="sm"
                  className="h-7 text-[10px] px-2"
                  onClick={() => setStaleThreshold(d)}
                >
                  {">"}{d}d
                </Button>
              ))}
            </div>
            <div className="w-px h-5 bg-border" />
            <div className="flex gap-1">
              {[null, 1, 2].map(t => (
                <Button
                  key={t ?? "all"}
                  variant={tierFilter === t ? "default" : "outline"}
                  size="sm"
                  className="h-7 text-[10px] px-2"
                  onClick={() => setTierFilter(t)}
                >
                  {t ? `T${t}` : "All"}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="shadow-none border">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Stale Firms</span>
              </div>
              <p className="text-2xl font-display font-semibold">{staleFirms.length}</p>
            </CardContent>
          </Card>
          <Card className="shadow-none border">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-destructive" />
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">At-Risk AUM</span>
              </div>
              <p className="text-2xl font-display font-semibold">${(totalStaleAUM / 1e9).toFixed(1)}B</p>
            </CardContent>
          </Card>
          <Card className="shadow-none border">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-4 w-4 text-primary" />
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Stale Advisors</span>
              </div>
              <p className="text-2xl font-display font-semibold">{staleAdvisors.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* RIA Lookup */}
        <RIASearchPanel />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Stale Firms */}
          <Card className="shadow-none border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 text-warning" />
                Stale Firms ({staleThreshold}+ days)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {staleFirms.length === 0 ? (
                <p className="text-xs text-muted-foreground p-4 text-center">No stale firms matching criteria</p>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b bg-secondary/30">
                      <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Firm</th>
                      <th className="text-center py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Tier</th>
                      <th className="text-right py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Days</th>
                      <th className="text-right py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">AUM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staleFirms.map(firm => {
                      const days = daysSince(firm.lastContacted);
                      return (
                        <tr key={firm.id} className="border-b last:border-0 hover:bg-secondary/20 transition-colors cursor-pointer">
                          <td className="py-2.5 px-4">
                            <p className="font-medium">{firm.name}</p>
                            <p className="text-[10px] text-muted-foreground">{firm.city}, {firm.state}</p>
                          </td>
                          <td className="py-2.5 px-4 text-center">
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-display font-medium border ${
                              firm.tier === 1 ? "bg-primary/15 text-primary border-primary/30" : "bg-warning/15 text-warning border-warning/30"
                            }`}>T{firm.tier}</span>
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <span className={`font-display font-medium ${days > 60 ? "text-destructive" : days > 30 ? "text-warning" : ""}`}>
                              {days}d
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-right font-display font-medium">{firm.aumDisplay}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

          {/* Stale Advisors */}
          <Card className="shadow-none border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-destructive" />
                Stale Advisor Contacts ({staleThreshold}+ days)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {staleAdvisors.length === 0 ? (
                <p className="text-xs text-muted-foreground p-4 text-center">No stale advisors matching criteria</p>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b bg-secondary/30">
                      <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Advisor</th>
                      <th className="text-center py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Tier</th>
                      <th className="text-right py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Days</th>
                      <th className="text-right py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">AUM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staleAdvisors.map(adv => {
                      const days = daysSince(adv.lastContacted);
                      return (
                        <tr key={adv.id} className="border-b last:border-0 hover:bg-secondary/20 transition-colors cursor-pointer">
                          <td className="py-2.5 px-4">
                            <p className="font-medium">{adv.name}</p>
                            <p className="text-[10px] text-muted-foreground">{adv.firmName}</p>
                          </td>
                          <td className="py-2.5 px-4 text-center">
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-display font-medium border ${
                              adv.tier === 1 ? "bg-primary/15 text-primary border-primary/30" : "bg-warning/15 text-warning border-warning/30"
                            }`}>T{adv.tier}</span>
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <span className={`font-display font-medium ${days > 60 ? "text-destructive" : days > 30 ? "text-warning" : ""}`}>
                              {days}d
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-right font-display font-medium">{adv.aum}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </CRMLayout>
  );
};

export default Intel;
