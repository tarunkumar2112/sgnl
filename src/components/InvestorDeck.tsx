import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignalIcon } from "@/components/SignalLogoComplete";

const slides = [
  {
    id: 1,
    type: "title" as const,
    title: "SGNL.",
    tagline: "DETECT · CONNECT · CONVERT",
    subtitle: "Wealth Advisor Intelligence Platform",
  },
  {
    id: 2,
    type: "icon-grid" as const,
    title: "Wealth Advisors Need Better Client Intelligence",
    items: [
      { icon: "📊", heading: "Fragmented Data", text: "Client information scattered across CRMs, custodians, and spreadsheets" },
      { icon: "🔍", heading: "No Behavioral Insights", text: "No visibility into advisor behavior, intent signals, or engagement patterns" },
      { icon: "🔄", heading: "Reactive Relationships", text: "Responding to client needs instead of anticipating them" },
      { icon: "📋", heading: "Manual Prospecting", text: "Time-intensive, inefficient outreach with low conversion rates" },
      { icon: "⏱️", heading: "Missed Opportunities", text: "Unable to identify high-probability prospects at the right time" },
      { icon: "🧑‍💼", heading: "Limited Bandwidth", text: "Too many accounts, not enough hours to personalize at scale" },
    ],
  },
  {
    id: 3,
    type: "three-column" as const,
    title: "SGNL. is the Intelligence Layer",
    subtitle: "Complete CRM + AI-Powered Client Intelligence + Prospecting",
    columns: [
      {
        heading: "Deepen Relationships",
        text: "Unified client profiles with behavioral insights, life event detection, and proactive engagement triggers.",
      },
      {
        heading: "Grow Your Book",
        text: "AI-driven prospect identification using ADV filings, HNW signals, and competitive intelligence.",
      },
      {
        heading: "Scale Personalization",
        text: "Automated workflows, contextual communications, and AI-drafted outreach tailored to each advisor.",
      },
    ],
  },
  {
    id: 4,
    type: "three-column" as const,
    title: "Three Integrated Platforms in One",
    subtitle: "Everything advisors need — unified in a single intelligence layer",
    columns: [
      {
        heading: "CRM Platform",
        text: "Client profiles, communication history, task management, and portfolio tracking in one place.",
        bullets: ["Unified contact management", "Activity logging & tasks", "Portfolio & AUM tracking", "Team collaboration"],
      },
      {
        heading: "Intelligence Engine",
        text: "AI agents that monitor signals and surface actionable insights before you ask.",
        bullets: ["Behavioral pattern detection", "Life event & liquidity signals", "Risk & sentiment analysis", "Competitive intelligence"],
      },
      {
        heading: "Prospecting Suite",
        text: "Identify, qualify, and engage high-probability prospects with precision.",
        bullets: ["SEC ADV data integration", "HNW & family office matching", "Signal-driven outreach", "Automated sequence workflows"],
      },
    ],
  },
  {
    id: 5,
    type: "flow" as const,
    title: "How SGNL. Works",
    steps: [
      { heading: "Data Integration", text: "ADV filings · Custodian feeds · CRM data · Behavioral signals" },
      { heading: "AI Analysis", text: "Pattern detection · Signal generation · Confidence scoring" },
      { heading: "Intelligent Signals", text: "Prioritized alerts · Contextual insights · Timing optimization" },
      { heading: "Act & Grow", text: "Engagement workflows · Personalized outreach · Revenue conversion" },
    ],
  },
  {
    id: 6,
    type: "stats" as const,
    title: "Market Opportunity",
    stats: [
      { value: "15K+", label: "RIA Firms" },
      { value: "$4.5T", label: "Assets Under Management" },
      { value: "42%", label: "Alternatives Growth YoY" },
    ],
  },
  {
    id: 10,
    type: "three-column" as const,
    title: "Hedge Fund Distribution — Powered by SGNL Connectors",
    subtitle: "A new channel for hedge fund managers to reach advisors, HNW investors, and institutional capital",
    columns: [
      {
        heading: "Wealth Advisor Channel",
        text: "Tap into 15K+ RIA firms already mapped inside SGNL with AUM, ADV, and behavioral context.",
        bullets: ["Targeted advisor outreach", "Qualified intro pathways", "Signal-driven engagement", "Compliance-aware messaging"],
      },
      {
        heading: "HNW & Family Office",
        text: "Direct connectivity to qualified purchasers and family offices through enriched profiles and warm intro graphs.",
        bullets: ["QP / QC tier matching", "Family office network", "Allocator intent signals", "Curated capital intros"],
      },
      {
        heading: "Institutional Capital",
        text: "Connector network into allocators, OCIOs, and consultants seeking differentiated hedge fund exposure.",
        bullets: ["Allocator CRM connectors", "Consultant database sync", "Pipeline analytics", "Diligence document sharing"],
      },
    ],
  },
  {
    id: 11,
    type: "stats" as const,
    title: "Hedge Fund Market Opportunity",
    stats: [
      { value: "$4.5T", label: "Global Hedge Fund AUM" },
      { value: "9K+", label: "Active Hedge Fund Managers" },
      { value: "3 Channels", label: "Advisor · HNW · Institutional" },
    ],
  },
  {
    id: 7,
    type: "two-column" as const,
    title: "Business Model",
    left: {
      heading: "SaaS Subscription",
      text: "Tiered pricing based on user seats and intelligence volume. Starting at $299/mo per advisor seat with full platform access.",
      sub: "Starter: CRM + Basic Intelligence\nPro: Full Intelligence + Prospecting\nEnterprise: Custom integrations + API access",
    },
    right: {
      heading: "Network Effects",
      text: "As more advisors and managers join, signal quality improves through expanded data coverage and behavioral pattern recognition.",
      sub: "Proprietary data advantage compounds over time",
    },
  },
  {
    id: 8,
    type: "bullets" as const,
    title: "Why Now",
    bullets: [
      { bold: "AI Maturity:", text: "Advanced language models and agent frameworks enable sophisticated signal detection and pattern recognition at scale" },
      { bold: "Data Availability:", text: "Public ADV filings, digital footprints, and behavioral signals create unprecedented visibility into advisor activity" },
      { bold: "Advisor Demand:", text: "Wealth advisors actively seeking tools to deepen client relationships and differentiate their practice" },
      { bold: "Wealth Transfer:", text: "$84T intergenerational wealth transfer creating massive opportunity for advisors who can identify and capture flows" },
    ],
  },
  {
    id: 9,
    type: "closing" as const,
    title: "SGNL.",
    tagline: "DETECT · CONNECT · CONVERT",
    cta: "Intelligence That Grows Your Business.",
  },
];

type Slide = typeof slides[number];

function SlideRenderer({ slide }: { slide: Slide }) {
  const bg = slide.type === "title" || slide.type === "closing"
    ? "bg-gradient-to-br from-[#0B1F33] to-[#0A0A0A]"
    : slide.type === "flow"
    ? "bg-[#0A0A0A]"
    : "bg-[#0B1F33]";

  return (
    <div className={`w-full h-full ${bg} text-[#E5E7EB] flex flex-col justify-center items-center p-[80px] relative`}>
      <span className="absolute bottom-[40px] right-[60px] text-[12px] text-[#6B7280] font-semibold tracking-widest">
        {String(slide.id).padStart(2, "0")}
      </span>

      {(slide.type === "title" || slide.type === "closing") && (
        <div className="flex flex-col items-center gap-4">
          <SignalIcon size={64} />
          <h1 className="text-[64px] font-semibold tracking-tight text-white">{slide.title}</h1>
          <p className="text-[14px] tracking-[0.25em] uppercase text-[#6B7280] font-semibold">
            {"tagline" in slide && slide.tagline}
          </p>
          {"subtitle" in slide && <p className="text-[20px] text-[#6B7280] mt-4 max-w-[600px] text-center leading-relaxed">{(slide as any).subtitle}</p>}
          {"cta" in slide && <p className="text-[28px] text-white mt-8 font-medium">{(slide as any).cta}</p>}
        </div>
      )}

      {slide.type === "icon-grid" && "items" in slide && (
        <div className="w-full max-w-[1200px] self-start">
          <h2 className="text-[42px] font-semibold text-white mb-12 tracking-tight">{slide.title}</h2>
          <div className="grid grid-cols-3 gap-8">
            {slide.items.map((item, i) => (
              <div key={i} className="bg-[#6B7280]/5 border border-[#6B7280]/15 rounded-xl p-8">
                <div className="text-[32px] mb-3">{item.icon}</div>
                <h4 className="text-[18px] font-semibold text-white mb-2">{item.heading}</h4>
                <p className="text-[14px] text-[#6B7280] leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {slide.type === "three-column" && "columns" in slide && (
        <div className="w-full max-w-[1200px] self-start">
          <h2 className="text-[42px] font-semibold text-white mb-3 tracking-tight">{slide.title}</h2>
          {"subtitle" in slide && slide.subtitle && (
            <p className="text-[16px] text-[#6B7280] mb-10">{slide.subtitle as string}</p>
          )}
          <div className="grid grid-cols-3 gap-10">
            {slide.columns.map((col, i) => (
              <div key={i} className="bg-[hsl(217,80%,50%)]/5 border border-[hsl(217,80%,50%)]/20 rounded-xl p-8">
                <h3 className="text-[18px] font-semibold text-[hsl(217,80%,50%)] uppercase tracking-wide mb-4">{col.heading}</h3>
                <p className="text-[15px] text-[#E5E7EB] leading-relaxed mb-4">{col.text}</p>
                {"bullets" in col && col.bullets && (
                  <ul className="space-y-2">
                    {col.bullets.map((b, bi) => (
                      <li key={bi} className="text-[13px] text-[#6B7280] pl-5 relative before:content-[''] before:absolute before:left-0 before:top-[7px] before:w-[5px] before:h-[5px] before:bg-[hsl(217,80%,50%)] before:rounded-full">
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {slide.type === "two-column" && "left" in slide && "right" in slide && (
        <div className="w-full max-w-[1200px] self-start">
          <h2 className="text-[42px] font-semibold text-white mb-12 tracking-tight">{slide.title}</h2>
          <div className="grid grid-cols-2 gap-[60px]">
            {[slide.left, slide.right].map((col, ci) => (
              <div key={ci}>
                <h3 className="text-[18px] font-semibold text-[hsl(217,80%,50%)] uppercase tracking-wide mb-5">{col.heading}</h3>
                {"bullets" in col ? (
                  <ul className="space-y-5">
                    {(col as any).bullets!.map((b: string, bi: number) => (
                      <li key={bi} className="text-[16px] leading-relaxed pl-7 relative before:content-[''] before:absolute before:left-0 before:top-[10px] before:w-[6px] before:h-[6px] before:bg-[hsl(217,80%,50%)] before:rounded-full">
                        {b}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div>
                    <p className="text-[16px] leading-relaxed">{col.text}</p>
                    {"sub" in col && col.sub && (
                      <p className="text-[14px] text-[#6B7280] mt-4 whitespace-pre-line">{col.sub}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {slide.type === "flow" && "steps" in slide && (
        <div className="w-full max-w-[1200px]">
          <h2 className="text-[42px] font-semibold text-white mb-10 tracking-tight">{slide.title}</h2>
          <div className="flex items-center gap-6">
            {slide.steps.map((s, i) => (
              <div key={i} className="contents">
                <div className="flex-1 bg-[hsl(217,80%,50%)]/5 border border-[hsl(217,80%,50%)]/20 rounded-xl p-6 text-center">
                  <h4 className="text-[15px] font-semibold text-[hsl(217,80%,50%)] uppercase tracking-wide mb-3">{s.heading}</h4>
                  <p className="text-[13px] text-[#6B7280] leading-relaxed">{s.text}</p>
                </div>
                {i < slide.steps.length - 1 && <span className="text-[hsl(217,80%,50%)] text-[28px] font-light shrink-0">→</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {slide.type === "stats" && "stats" in slide && (
        <div className="w-full max-w-[1200px]">
          <h2 className="text-[42px] font-semibold text-white mb-10 tracking-tight">{slide.title}</h2>
          <div className="grid grid-cols-3 gap-10">
            {slide.stats.map((s, i) => (
              <div key={i} className="bg-[#6B7280]/5 border border-[#6B7280]/15 rounded-xl py-10 px-8 text-center">
                <div className="text-[56px] font-bold text-[hsl(217,80%,50%)] leading-none mb-3">{s.value}</div>
                <div className="text-[14px] text-[#6B7280] uppercase tracking-wide font-semibold">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {slide.type === "bullets" && "bullets" in slide && (
        <div className="w-full max-w-[800px]">
          <h2 className="text-[42px] font-semibold text-white mb-12 tracking-tight">{slide.title}</h2>
          <ul className="space-y-5">
            {slide.bullets.map((b, i) => (
              <li key={i} className="text-[16px] leading-relaxed pl-7 relative before:content-[''] before:absolute before:left-0 before:top-[10px] before:w-[6px] before:h-[6px] before:bg-[hsl(217,80%,50%)] before:rounded-full">
                <strong className="text-white">{b.bold}</strong> {b.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function InvestorDeck() {
  const [current, setCurrent] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const prev = () => setCurrent((c) => Math.max(0, c - 1));
  const next = () => setCurrent((c) => Math.min(slides.length - 1, c + 1));

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") prev();
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (fullscreen) {
      containerRef.current?.requestFullscreen?.();
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.();
    }
  }, [fullscreen]);

  useEffect(() => {
    const handler = () => { if (!document.fullscreenElement) setFullscreen(false); };
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">SGNL. Investor Deck</h2>
          <p className="text-xs text-muted-foreground">11 slides · Wealth Advisor Intelligence Platform</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setFullscreen(true)} className="gap-1.5">
          <Maximize2 className="h-3.5 w-3.5" /> Present
        </Button>
      </div>

      <div
        ref={containerRef}
        className={`relative rounded-lg overflow-hidden border border-border/50 ${fullscreen ? "bg-black" : ""}`}
        style={{ aspectRatio: "16/9" }}
      >
        <SlideRenderer slide={slides[current]} />

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-black/60 backdrop-blur-sm rounded-full px-4 py-2">
          <button onClick={prev} disabled={current === 0} className="text-white/80 hover:text-white disabled:opacity-30 transition-colors">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-white/80 text-xs font-medium tabular-nums min-w-[40px] text-center">
            {current + 1} / {slides.length}
          </span>
          <button onClick={next} disabled={current === slides.length - 1} className="text-white/80 hover:text-white disabled:opacity-30 transition-colors">
            <ChevronRight className="h-4 w-4" />
          </button>
          {fullscreen && (
            <button onClick={() => setFullscreen(false)} className="text-white/80 hover:text-white ml-2">
              <Minimize2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {slides.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setCurrent(i)}
            className={`shrink-0 rounded border overflow-hidden transition-all ${
              i === current ? "border-primary ring-1 ring-primary/30" : "border-border/40 opacity-60 hover:opacity-90"
            }`}
            style={{ width: 120, aspectRatio: "16/9" }}
          >
            <div className="w-full h-full" style={{ transform: "scale(0.0625)", width: 1920, height: 1080, transformOrigin: "top left" }}>
              <SlideRenderer slide={s} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
