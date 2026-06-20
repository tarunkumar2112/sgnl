import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Download } from "lucide-react";

// ─── Strategy data matching the PDF ───
interface Strategy {
  name: string;
  structure: string;
  description: string;
  slug?: string;
  staticItd?: string;
}

interface Category {
  title: string;
  accent: string;
  hoverBorder: string;
  bgTint: string;
  strategies: Strategy[];
}

const categories: Category[] = [
  {
    title: "Private Credit / Lending",
    accent: "border-l-emerald-600",
    hoverBorder: "hover:border-l-emerald-500",
    bgTint: "bg-emerald-50/40",
    strategies: [
      { name: "GoldenTree Fund", structure: "Evergreen", description: "Multi-strategy credit opportunities across global markets", slug: "goldentree-fund", staticItd: "9.0%" },
      { name: "Litigation Finance", structure: "Evergreen", description: "Non-recourse funding for commercial litigation with uncorrelated returns", slug: "litigation-finance", staticItd: "19.1%" },
      { name: "Abacus Premier Income", structure: "Evergreen", description: "Secondary market life insurance policies with actuarial-based returns", slug: "abacus-premier-income", staticItd: "10.8%" },
      { name: "Abacus Enhanced Income", structure: "Evergreen", description: "Enhanced yield life settlements with active portfolio management", slug: "abacus-enhanced-income", staticItd: "8.0%" },
      { name: "Abacus LMA Income", structure: "Closed", description: "Legacy life settlements fund (closed to new investors)", slug: "abacus-lma-income" },
    ],
  },
  {
    title: "Private Equity",
    accent: "border-l-blue-600",
    hoverBorder: "hover:border-l-blue-500",
    bgTint: "bg-blue-50/40",
    strategies: [
      { name: "Sixth Street Sports Fund", structure: "Drawdown", description: "Professional sports team minority equity investments", slug: "sixth-street-sports" },
    ],
  },
  {
    title: "Pre-IPO",
    accent: "border-l-violet-600",
    hoverBorder: "hover:border-l-violet-500",
    bgTint: "bg-violet-50/40",
    strategies: [
      { name: "Pre-IPO Anthropic Fund", structure: "Closed", description: "Leading AI company pre-IPO equity position", slug: "pre-ipo-anthropic" },
      { name: "Pre-IPO Stripe Fund", structure: "Closed", description: "Late-stage fintech with clear IPO pathway", slug: "pre-ipo-stripe" },
    ],
  },
  {
    title: "Alternatives Prism",
    accent: "border-l-amber-600",
    hoverBorder: "hover:border-l-amber-500",
    bgTint: "bg-amber-50/40",
    strategies: [
      { name: "TGIF Fund", structure: "Hedge Fund", description: "Tech-focused growth equity with public market hedging", slug: "tgif-fund", staticItd: "47.7%" },
      { name: "PIPEs Fund", structure: "Hedge Fund", description: "Private investments in public equities at negotiated discounts", slug: "pipes-fund", staticItd: "22.8%" },
      { name: "L/S Activist", structure: "Hedge Fund", description: "Long/short equity strategy with activist catalyst approach", slug: "ls-activist", staticItd: "24.2%" },
      { name: "Pershing Square", structure: "Hedge Fund", description: "Concentrated activist equity fund managed by Bill Ackman", slug: "pershing-square", staticItd: "13.7%" },
    ],
  },
  {
    title: "Real Estate",
    accent: "border-l-rose-600",
    hoverBorder: "hover:border-l-rose-500",
    bgTint: "bg-rose-50/40",
    strategies: [
      { name: "Signl Farmland Fund", structure: "Evergreen", description: "Institutional-quality U.S. farmland with inflation protection", slug: "kpc-farmland-fund", staticItd: "8.5%" },
      { name: "Home Equity Fund", structure: "Evergreen", description: "Residential equity agreements with homeowner appreciation sharing", slug: "home-equity-fund", staticItd: "11.8%" },
      { name: "Real Estate Lending Income", structure: "Evergreen", description: "Senior secured bridge loans backed by commercial real estate", slug: "real-estate-lending-income", staticItd: "11.4%" },
    ],
  },
];

const structureBadge: Record<string, string> = {
  Evergreen: "bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold",
  Drawdown: "bg-blue-100 text-blue-800 border-blue-300 font-semibold",
  Closed: "bg-gray-200 text-gray-600 border-gray-300 font-semibold",
  "Hedge Fund": "bg-amber-100 text-amber-800 border-amber-300 font-semibold",
};

export default function StrategyOverview() {
  const navigate = useNavigate();
  const { data: fundReports } = useQuery({
    queryKey: ["fund-reports-itd"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fund_reports")
        .select("slug, annualized_itd");
      if (error) throw error;
      return data;
    },
  });

  const itdMap = new Map(
    (fundReports || []).map((r) => [r.slug, r.annualized_itd])
  );

  const getItd = (strategy: Strategy) => {
    if (strategy.slug && itdMap.has(strategy.slug)) {
      const val = itdMap.get(strategy.slug);
      if (val !== null && val !== undefined) return `${Number(val).toFixed(1)}%`;
    }
    return strategy.staticItd || "—";
  };

  const totalStrategies = categories.reduce((sum, c) => sum + c.strategies.length, 0);

  return (
    <div className="min-h-screen bg-white">
      {/* Top bar */}
      <div className="border-b border-gray-200 bg-white sticky top-0 z-10 print:hidden">
        <div className="max-w-6xl mx-auto px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-gray-900 flex items-center justify-center">
              <span className="text-white text-[11px] font-bold tracking-wider">Signl</span>
            </div>
            <div className="h-4 w-px bg-gray-200" />
            <span className="text-xs font-medium tracking-wide text-gray-400 uppercase">
              Private Funds
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500 hover:text-gray-900 transition-colors uppercase tracking-wide"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </button>
            <span className="text-xs text-gray-400 tracking-wide uppercase">
              Confidential
            </span>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800">
        <div className="max-w-6xl mx-auto px-8 pt-14 pb-10">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-3xl font-light text-white tracking-tight">
                Strategy Overview
              </h1>
              <p className="text-sm text-gray-400 mt-1.5 font-light">
                Signl IR · Q1 2025
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wider text-gray-500 font-medium">Strategies</p>
              <p className="text-3xl font-bold text-emerald-400">{totalStrategies}</p>
            </div>
          </div>
        </div>
        <div className="h-1 bg-gradient-to-r from-emerald-500 to-emerald-400" />
      </div>

      {/* Emerald accent rule */}
      <div className="max-w-6xl mx-auto px-8 pt-3">
        <div className="h-px bg-emerald-200/60" />
      </div>

      {/* Category Sections */}
      <div className="max-w-6xl mx-auto px-8 pb-20 pt-8 space-y-10">
        {categories.map((cat) => (
          <section key={cat.title}>
            <div className={`border-l-4 ${cat.accent} pl-4 mb-4 py-2 rounded-r ${cat.bgTint}`}>
              <h2 className="text-[13px] font-semibold uppercase tracking-[2px] text-gray-600">
                {cat.title}
              </h2>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {cat.strategies.length} {cat.strategies.length === 1 ? "strategy" : "strategies"}
              </p>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              {/* Table Header */}
              <div className="grid grid-cols-[1.2fr_100px_2.5fr_90px] bg-gray-50 px-5 py-2.5 gap-4 border-b border-gray-200">
                <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">Strategy</span>
                <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">Structure</span>
                <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">Description</span>
                <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold text-right">ITD Ann.</span>
              </div>
              {/* Rows */}
              {cat.strategies.map((s, i) => {
                const itd = getItd(s);
                const isPositive = itd !== "—" && !itd.startsWith("-");
                return (
                  <div
                    key={s.name}
                    className={`grid grid-cols-[1.2fr_100px_2.5fr_90px] px-5 py-3.5 gap-4 items-center border-l-0 ${cat.hoverBorder} ${
                      i < cat.strategies.length - 1 ? "border-b border-gray-100" : ""
                    } hover:bg-gray-50/60 transition-all`}
                  >
                    {s.slug ? (
                      <button
                        onClick={() => navigate(`/reports/${s.slug}`)}
                        className="text-sm font-medium text-gray-900 hover:text-emerald-600 hover:underline underline-offset-2 transition-colors text-left"
                      >
                        {s.name}
                      </button>
                    ) : (
                      <span className="text-sm font-medium text-gray-900">{s.name}</span>
                    )}
                    <span>
                      <span className={`inline-block text-[11px] px-2 py-0.5 rounded border ${structureBadge[s.structure] || "bg-gray-50 text-gray-500 border-gray-200"}`}>
                        {s.structure}
                      </span>
                    </span>
                    <span className="text-[13px] text-gray-500 leading-relaxed">{s.description}</span>
                    <span className={`text-sm font-semibold text-right ${isPositive ? "text-emerald-600" : itd === "—" ? "text-gray-300" : "text-gray-900"}`}>
                      {itd}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Disclaimers */}
      <div className="border-t border-gray-200 bg-gray-50">
        <div className="max-w-6xl mx-auto px-8 py-10">
          <p className="text-[10px] uppercase tracking-[2px] text-gray-400 font-semibold mb-3">
            Important Disclosures
          </p>
          <div className="space-y-1.5 text-xs text-gray-400 leading-relaxed max-w-4xl">
            <p>This communication is provided for informational and reporting purposes only and does not constitute investment advice or a recommendation to buy or sell any security.</p>
            <p>Past performance is not indicative of future results. Investments in private funds are speculative, illiquid, and involve a high degree of risk, including the potential loss of all invested capital.</p>
            <p>Performance information, if shown, is presented net of fees and expenses unless otherwise indicated and may reflect unaudited data.</p>
            <p>Signl IR is an SEC-registered investment adviser (RIA). Registration does not imply any level of skill or training.</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 bg-white">
        <div className="max-w-6xl mx-auto px-8 py-5 flex items-center justify-between">
          <p className="text-[11px] text-gray-300">&copy; {new Date().getFullYear()} Signl IR · All rights reserved</p>
          <p className="text-[11px] text-gray-300">Confidential · Not for distribution</p>
        </div>
      </div>
    </div>
  );
}
