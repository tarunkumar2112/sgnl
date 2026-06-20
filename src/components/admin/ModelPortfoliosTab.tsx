import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { PieChart, Loader2, Shield, BarChart3, TrendingUp, Target } from "lucide-react";
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  Shield, BarChart3, TrendingUp, Target, PieChart,
};

const riskColors: Record<string, string> = {
  Conservative: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  Moderate: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  Growth: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  Aggressive: "bg-red-500/10 text-red-600 border-red-500/20",
};

const categoryColors: Record<string, string> = {
  "Private Credit": "bg-teal-500/10 text-teal-600",
  "Life Settlements": "bg-purple-500/10 text-purple-600",
  "Litigation Finance": "bg-orange-500/10 text-orange-600",
  "Alternatives": "bg-indigo-500/10 text-indigo-600",
  "Real Assets": "bg-green-500/10 text-green-600",
};

export function ModelPortfoliosTab() {
  const { data: portfolios, isLoading } = useQuery({
    queryKey: ["model-portfolios"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("model_portfolios")
        .select("*, model_portfolio_allocations(*)")
        .order("display_order");
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!portfolios || portfolios.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <PieChart className="w-10 h-10 mb-3 opacity-50" />
        <p>No model portfolios synced yet</p>
        <p className="text-sm mt-1">Click "Sync from Prism" on the Fund Reports tab to pull them in</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-md bg-primary/10">
          <PieChart className="w-5 h-5 text-primary" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Model Portfolios</h2>
          <p className="text-sm text-muted-foreground">Pre-constructed portfolio allocations synced from Prism</p>
        </div>
      </div>

      {portfolios.map((portfolio) => {
        const Icon = iconMap[portfolio.icon_key] || PieChart;
        const allocations = (portfolio.model_portfolio_allocations || []).sort(
          (a: any, b: any) => a.display_order - b.display_order
        );

        return (
          <Collapsible key={portfolio.id}>
            <div className="border rounded-lg overflow-hidden bg-card">
              <CollapsibleTrigger asChild>
                <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="p-2 rounded-md bg-primary/5">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">{portfolio.name}</h3>
                        <Badge variant="outline" className={riskColors[portfolio.risk_level] || ""}>
                          {portfolio.risk_level}
                        </Badge>
                        {portfolio.status !== "active" && (
                          <Badge variant="secondary">{portfolio.status}</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate max-w-md">
                        {portfolio.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 mr-4">
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Target</p>
                      <p className="text-sm font-medium text-foreground">{portfolio.target_return}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Funds</p>
                      <p className="text-sm font-medium text-foreground">{allocations.length}</p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform [[data-state=open]_&]:rotate-180" />
                  </div>
                </div>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <div className="border-t p-4 space-y-4">
                  {/* Portfolio Fit */}
                  {portfolio.portfolio_fit && portfolio.portfolio_fit.length > 0 && (
                    <div className="p-3 rounded-md bg-muted/30 border">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Portfolio Fit</h4>
                      <ul className="space-y-1">
                        {portfolio.portfolio_fit.map((point: string, i: number) => (
                          <li key={i} className="text-sm text-foreground flex items-start gap-2">
                            <span className="text-muted-foreground mt-0.5 text-xs">•</span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Allocations Table */}
                  {allocations.length > 0 && (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fund</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right">Allocation</TableHead>
                          <TableHead className="text-right">Target Return</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allocations.map((alloc: any) => (
                          <TableRow key={alloc.id}>
                            <TableCell className="font-medium">{alloc.fund_name}</TableCell>
                            <TableCell>
                              <Badge variant="secondary" className={categoryColors[alloc.category] || ""}>
                                {alloc.category}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-medium">{alloc.allocation_pct}%</TableCell>
                            <TableCell className="text-right text-muted-foreground">{alloc.target_return}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        );
      })}
    </div>
  );
}
