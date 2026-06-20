import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Loader2, Shield, BarChart3, TrendingUp, Target, PieChart } from "lucide-react";
import { CollateralReportLayout } from "@/components/collateral/CollateralReportLayout";

const iconMap: Record<string, React.ElementType> = {
  shield: Shield,
  "bar-chart-3": BarChart3,
  "trending-up": TrendingUp,
  target: Target,
};

const riskBadgeColor: Record<string, string> = {
  Conservative: "bg-success/10 text-success border-success/20",
  Moderate: "bg-primary/10 text-primary border-primary/20",
  Growth: "bg-warning/10 text-warning border-warning/20",
  Aggressive: "bg-destructive/10 text-destructive border-destructive/20",
};

const categoryColors: Record<string, string> = {
  "Private Credit": "bg-secondary text-secondary-foreground",
  "Life Settlements": "bg-muted text-foreground",
  "Litigation Finance": "bg-accent text-accent-foreground",
  Alternatives: "bg-secondary text-secondary-foreground",
  "Real Assets": "bg-muted text-foreground",
};

export default function ModelPortfolioShare() {
  const { slug } = useParams<{ slug: string }>();

  const { data: portfolio, isLoading, error } = useQuery({
    queryKey: ["public-model-portfolio", slug],
    enabled: Boolean(slug),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("model_portfolios")
        .select("*, model_portfolio_allocations(*)")
        .eq("slug", slug)
        .eq("status", "active")
        .single();

      if (error) throw error;
      return data;
    },
  });

  const allocations = useMemo(
    () => [...(portfolio?.model_portfolio_allocations || [])].sort((a, b) => a.display_order - b.display_order),
    [portfolio]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="max-w-lg text-center space-y-3">
          <h1 className="text-2xl font-semibold text-foreground">Portfolio not found</h1>
          <p className="text-sm text-muted-foreground">
            This model portfolio link may be inactive or no longer available.
          </p>
        </div>
      </div>
    );
  }

  const Icon = iconMap[portfolio.icon_key] || PieChart;

  return (
    <CollateralReportLayout
      title={portfolio.name}
      subtitle={portfolio.description}
      stats={[
        { label: "Risk Level", value: portfolio.risk_level },
        { label: "Target Return", value: portfolio.target_return },
        { label: "Allocations", value: String(allocations.length) },
      ]}
    >
      <section className="grid gap-6 md:grid-cols-[1.3fr_0.9fr] items-start">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Model Portfolio</p>
              <h2 className="text-2xl font-semibold text-foreground">{portfolio.name}</h2>
            </div>
          </div>

          <p className="text-sm leading-7 text-muted-foreground">{portfolio.description}</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Portfolio Profile</span>
              <Badge variant="outline" className={riskBadgeColor[portfolio.risk_level] || ""}>
                {portfolio.risk_level}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Target Return</p>
                <p className="mt-1 font-medium text-foreground">{portfolio.target_return}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Status</p>
                <p className="mt-1 font-medium text-foreground capitalize">{portfolio.status}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {portfolio.portfolio_fit?.length > 0 && (
        <section className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Why advisors use this model</p>
            <h3 className="mt-2 text-2xl font-semibold text-foreground">Portfolio fit</h3>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {portfolio.portfolio_fit.map((point: string, index: number) => (
              <div key={`${point}-${index}`} className="rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-primary" />
                  <p className="text-sm leading-6 text-foreground">{point}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Underlying mix</p>
          <h3 className="mt-2 text-2xl font-semibold text-foreground">Allocations</h3>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="grid grid-cols-[1.4fr_0.9fr_90px_110px] gap-4 border-b border-border bg-muted/40 px-5 py-3 text-xs uppercase tracking-[0.16em] text-muted-foreground">
            <span>Fund</span>
            <span>Category</span>
            <span className="text-right">Weight</span>
            <span className="text-right">Target</span>
          </div>

          {allocations.map((allocation: any) => (
            <div
              key={allocation.id}
              className="grid grid-cols-[1.4fr_0.9fr_90px_110px] gap-4 border-b border-border px-5 py-4 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{allocation.fund_name}</p>
              </div>
              <div>
                <Badge variant="secondary" className={categoryColors[allocation.category] || ""}>
                  {allocation.category}
                </Badge>
              </div>
              <p className="text-right text-sm font-medium text-foreground">{allocation.allocation_pct}%</p>
              <p className="text-right text-sm text-muted-foreground">{allocation.target_return}</p>
            </div>
          ))}
        </div>
      </section>
    </CollateralReportLayout>
  );
}
