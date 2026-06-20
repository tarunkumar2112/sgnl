import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { FileText, ExternalLink, Presentation, Briefcase, ShieldCheck, Rocket, TrendingUp, Building2, Trash2, RotateCcw, Mail, Layers } from "lucide-react";
import { CollateralEmailDialog } from "@/components/CollateralEmailDialog";

const marketingCollateral = [
  { title: "Signl Overview", description: "Empowering the Independent Wealth Advisor — platform overview and opportunity.", href: "/collateral/overview", icon: Briefcase, category: "Platform" },
  { title: "Diligence Process", description: "Institutional-grade manager diligence framework and workflow.", href: "/collateral/diligence", icon: ShieldCheck, category: "Process" },
  { title: "Prism Platform", description: "Prism portal capabilities for advisors and their clients.", href: "/collateral/prism-platform", icon: Presentation, category: "Platform" },
  { title: "Onboarding Process", description: "Digital subscription and onboarding flow for new investors.", href: "/collateral/onboarding", icon: Rocket, category: "Process" },
  { title: "Pre-IPO Equity", description: "Late-stage private equity access for qualified investors.", href: "/collateral/pre-ipo-equity", icon: TrendingUp, category: "Strategy" },
  { title: "Series A PR", description: "Signl Series A announcement and press materials.", href: "/collateral/series-a-pr", icon: FileText, category: "Press" },
  { title: "Strategy Overview", description: "Evergreen private credit strategy at a glance.", href: "/strategy-overview", icon: TrendingUp, category: "Strategy" },
  { title: "SGNL Investor Deck", description: "Full Signl investor presentation deck — includes hedge fund channel opportunity.", href: "/deck", icon: Presentation, category: "Deck" },
  { title: "Advisor Deck", description: "Advisor-focused pitch deck for RIA channel.", href: "/advisor-deck", icon: Building2, category: "Deck" },
  { title: "HF Manager Teaser", description: "Distribution channel into advisors, family offices & HNW capital — pitched to hedge fund managers.", href: "/hf-manager-teaser", icon: TrendingUp, category: "Deck" },
  { title: "Prime Broker Partnership", description: "Cap intro, sales coverage, RM & marketing — a connector layer that multiplies your franchise without adding headcount.", href: "/prime-broker-teaser", icon: ShieldCheck, category: "Deck" },
  { title: "From CRM to Agentic Partner", description: "The expansion thesis: distribution is the wedge, agentic services across the firm are the relationship. Leave-behind one-pager.", href: "/collateral/agentic-partner", icon: Layers, category: "Thesis" },
  { title: "CRM Platform Roadmap", description: "Production migration roadmap (v1.0): decoupling, schema, AI endpoints, SSO, and pilot hardening across 10 weeks.", href: "/collateral/crm-roadmap", icon: Layers, category: "Platform" },
  { title: "Tech Stack: Current vs. Completed", description: "Side-by-side architecture brief — managed-platform prototype today vs. firm-owned, independently deployed production stack.", href: "/collateral/tech-stack", icon: Layers, category: "Platform" },
  { title: "SGNL Stack: Prototype → Production", description: "Layer-by-layer architecture brief plus capacity bands — what scales from prototype to pilot to enterprise.", href: "/collateral/sgnl-stack", icon: Layers, category: "Platform" },
  { title: "Competitive Positioning", description: "Where SGNL sits vs. Salesforce, HubSpot, Attio, Affinity & Wealthbox — the wealth-native sourcing corner no one else occupies.", href: "/collateral/competitive-positioning", icon: Layers, category: "Positioning" },
];

const fundCollateral = [
  { title: "XBR Investment Summary", description: "2-page investment summary for the XBR secured loan opportunity, including 10-year projections and key assumptions.", href: "/collateral/xbr-investment-summary", icon: FileText, category: "Investment" },
  { title: "XBR Investment Summary 2", description: "Editorial one-pager: hero stats, lifecycle, sample investment, retail partners, and leadership.", href: "/collateral/xbr-summary-2", icon: FileText, category: "Investment" },
  { title: "XBR Detailed Report", description: "Long-form investment report on XBR Ventures — thesis, structure, lifecycle, cash flow projections, tenants, and leadership.", href: "/collateral/xbr-report", icon: FileText, category: "Investment" },
];

const defaultCollateral = [...marketingCollateral, ...fundCollateral];

const STORAGE_KEY = "marketing_collateral_hidden";

export default function MarketingCollateral() {
  const [hidden, setHidden] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [emailItem, setEmailItem] = useState<typeof defaultCollateral[number] | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setHidden(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = (next: string[]) => {
    setHidden(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const handleDelete = (href: string) => {
    const item = defaultCollateral.find((c) => c.href === href);
    persist([...hidden, href]);
    setConfirmDelete(null);
    toast.success(`Removed "${item?.title}"`, {
      action: {
        label: "Undo",
        onClick: () => persist(hidden.filter((h) => h !== href)),
      },
    });
  };

  const restoreAll = () => {
    persist([]);
    toast.success("Restored all collateral");
  };

  const visible = defaultCollateral.filter((c) => !hidden.includes(c.href));

  return (
    <CRMLayout>
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Marketing Collateral</h1>
            <p className="text-muted-foreground mt-2">
              Browse and preview all approved marketing collateral, decks, and one-pagers.
            </p>
          </div>
          {hidden.length > 0 && (
            <Button variant="outline" size="sm" onClick={restoreAll}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Restore {hidden.length} removed
            </Button>
          )}
        </div>

        {[
          { heading: "Marketing Collateral", items: marketingCollateral.filter((c) => !hidden.includes(c.href)) },
          { heading: "Fund Collateral", items: fundCollateral.filter((c) => !hidden.includes(c.href)) },
        ].map((section) => (
          <section key={section.heading} className="mb-10">
            <h2 className="text-xl font-semibold tracking-tight mb-4">{section.heading}</h2>
            {section.items.length === 0 ? (
              <div className="text-sm text-muted-foreground py-6">No items in this section.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Card key={item.href} className="flex flex-col hover:shadow-md transition-shadow group relative">
                      <CardHeader>
                        <div className="flex items-start justify-between gap-2">
                          <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs uppercase tracking-wider text-muted-foreground">
                              {item.category}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => setConfirmDelete(item.href)}
                              aria-label={`Delete ${item.title}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <CardTitle className="text-lg mt-3">{item.title}</CardTitle>
                        <CardDescription>{item.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="mt-auto flex gap-2">
                        <Button asChild size="sm" className="flex-1">
                          <Link to={item.href}>View</Link>
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setEmailItem(item)} aria-label="Send via email">
                          <Mail className="h-4 w-4" />
                        </Button>
                        <Button asChild size="sm" variant="outline">
                          <a href={item.href} target="_blank" rel="noopener noreferrer" aria-label="Open in new tab">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>

      <AlertDialog open={!!confirmDelete} onOpenChange={(open) => !open && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this collateral?</AlertDialogTitle>
            <AlertDialogDescription>
              This will hide it from the Marketing Collateral list. You can restore it anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirmDelete && handleDelete(confirmDelete)}>
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CollateralEmailDialog
        open={!!emailItem}
        onOpenChange={(open) => !open && setEmailItem(null)}
        item={emailItem}
      />
    </CRMLayout>
  );
}
