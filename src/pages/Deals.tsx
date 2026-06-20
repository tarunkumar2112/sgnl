import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, MoreHorizontal } from "lucide-react";

type Fund = {
  name: string;
  strategy: string;
  nav: string;
  vintage: string;
  investors: number;
};

const pipeline: { stage: string; color: string; funds: Fund[] }[] = [
  {
    stage: "Fundraising",
    color: "bg-accent",
    funds: [
      { name: "Signl Real Estate Fund IV", strategy: "Workforce Housing", nav: "$12.5M", vintage: "2026", investors: 8 },
      { name: "Signl Infrastructure Fund I", strategy: "Digital Infrastructure", nav: "$4.2M", vintage: "2026", investors: 3 },
    ],
  },
  {
    stage: "Deploying",
    color: "bg-success",
    funds: [
      { name: "Signl Real Estate Fund III", strategy: "Workforce Housing", nav: "$48.2M", vintage: "2024", investors: 28 },
      { name: "Signl Private Credit Fund II", strategy: "Senior Secured Lending", nav: "$62.5M", vintage: "2024", investors: 34 },
    ],
  },
  {
    stage: "Fully Invested",
    color: "bg-primary",
    funds: [
      { name: "Signl Growth Equity Fund I", strategy: "Growth Equity", nav: "$96.1M", vintage: "2023", investors: 42 },
    ],
  },
  {
    stage: "Harvesting",
    color: "bg-muted-foreground",
    funds: [
      { name: "Signl Real Estate Fund II", strategy: "Multifamily", nav: "$78.0M", vintage: "2022", investors: 38 },
      { name: "Signl Private Credit Fund I", strategy: "Direct Lending", nav: "$45.3M", vintage: "2021", investors: 26 },
    ],
  },
];

const Deals = () => {
  return (
    <CRMLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display tracking-tight">Funds Pipeline</h1>
            <p className="text-muted-foreground text-sm mt-1">Track fund lifecycle from fundraising to harvest.</p>
          </div>
          <Button size="sm" className="h-9 bg-primary text-primary-foreground w-fit">
            <Plus className="h-3.5 w-3.5 mr-1.5" /> New Fund
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {pipeline.map((column) => {
            const total = column.funds.reduce((sum, f) => sum + parseFloat(f.nav.replace(/[$M,]/g, '')), 0);
            return (
              <div key={column.stage} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${column.color}`} />
                    <h3 className="text-sm font-semibold">{column.stage}</h3>
                    <span className="text-xs text-muted-foreground bg-secondary px-1.5 py-0.5 rounded-full">
                      {column.funds.length}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    ${total.toFixed(1)}M
                  </span>
                </div>

                <div className="space-y-2">
                  {column.funds.map((fund) => (
                    <Card key={fund.name} className="shadow-none border hover:shadow-sm transition-shadow cursor-pointer">
                      <CardContent className="p-3.5">
                        <div className="flex items-start justify-between mb-2">
                          <p className="font-medium text-sm leading-tight">{fund.name}</p>
                          <button className="p-0.5 rounded hover:bg-secondary transition-colors shrink-0">
                            <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">{fund.strategy} · {fund.vintage}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">{fund.investors} investors</span>
                          <p className="text-sm font-semibold">{fund.nav}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </CRMLayout>
  );
};

export default Deals;
