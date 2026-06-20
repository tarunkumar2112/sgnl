import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Radar, Network, LineChart, Shield, Sparkles, Check, X, Minus, Download, Mail, Building2 } from "lucide-react";
import { toast } from "sonner";

/* ═══════════════════════════════════════════
   SGNL — Hedge Fund Manager Teaser
   Distribution into Advisors, HNW & Institutional
   ═══════════════════════════════════════════ */

function SignalMark({ size = 36 }: { size?: number }) {
  const s = size / 56;
  const bars = [
    { h: 12, o: 0.35 }, { h: 20, o: 0.45 }, { h: 30, o: 0.55 },
    { h: 42, o: 0.7 }, { h: 56, o: 1 }, { h: 42, o: 0.7 },
    { h: 30, o: 0.55 }, { h: 20, o: 0.45 }, { h: 12, o: 0.35 },
  ];
  return (
    <div className="flex items-center" style={{ gap: `${3 * s}px` }}>
      {bars.map((b, i) => (
        <div
          key={i}
          className="rounded-full"
          style={{
            width: `${4 * s}px`,
            height: `${b.h * s}px`,
            backgroundColor: i === 4 ? "#D4AF37" : "#9CA3AF",
            opacity: i === 4 ? 1 : b.o,
          }}
        />
      ))}
    </div>
  );
}

const ACCENT = "#D4AF37"; // gold accent for HF / institutional tone

function SlideLayout({
  kicker,
  title,
  subtitle,
  children,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col h-full px-[100px] py-[72px]">
      {kicker && (
        <div className="text-[11px] uppercase tracking-[0.25em] font-semibold mb-3" style={{ color: ACCENT }}>
          {kicker}
        </div>
      )}
      <h2 className="text-[38px] font-light text-white tracking-[-0.02em] leading-[1.15] max-w-[1100px]">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[15px] text-white/30 mt-3 max-w-[820px] leading-relaxed">{subtitle}</p>
      )}
      <div className="flex-1 mt-10">{children}</div>
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-8">
      <div className="text-[56px] font-light tracking-[-0.03em] text-white leading-none">{value}</div>
      <div className="text-[13px] text-white/40 mt-3 leading-snug">{label}</div>
    </div>
  );
}

function FeatureRow({ Icon, title, body }: { Icon: any; title: string; body: string }) {
  return (
    <div className="flex gap-6 py-7 border-b border-white/[0.06] last:border-b-0">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${ACCENT}1A`, border: `1px solid ${ACCENT}33` }}>
        <Icon className="w-5 h-5" style={{ color: ACCENT }} />
      </div>
      <div className="flex-1">
        <div className="text-[20px] text-white font-light tracking-[-0.01em] mb-1.5">{title}</div>
        <div className="text-[14px] text-white/45 leading-relaxed max-w-[780px]">{body}</div>
      </div>
    </div>
  );
}

const slides = [
  // 1. Cover
  {
    id: 1,
    render: (
      <div className="flex flex-col items-center justify-center h-full relative">
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 60% 40% at 50% 45%, ${ACCENT}10, transparent)` }} />
        <SignalMark size={72} />
        <h1 className="mt-8 text-[88px] font-light tracking-[-0.04em] text-white leading-none">
          SGNL.
        </h1>
        <div className="mt-6 flex items-center gap-4 text-[13px] tracking-[0.35em] uppercase text-white/30 font-medium">
          <span>Detect</span>
          <span className="w-1 h-1 rounded-full" style={{ backgroundColor: ACCENT }} />
          <span>Connect</span>
          <span className="w-1 h-1 rounded-full" style={{ backgroundColor: ACCENT }} />
          <span>Convert</span>
        </div>
        <p className="mt-14 text-[26px] font-light text-white/50 tracking-tight max-w-[900px] text-center">
          A distribution channel to advisors, HNW & institutional capital.
        </p>
        <p className="mt-3 text-[14px] text-white/25 tracking-wide uppercase">
          For Hedge Fund Managers
        </p>
        <button
          onClick={() => window.print()}
          className="mt-12 inline-flex items-center gap-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white/70 hover:text-white text-[13px] font-medium px-6 py-3 rounded-full transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Download Teaser (PDF)
        </button>
      </div>
    ),
  },

  // 2. The Problem
  {
    id: 2,
    render: (
      <SlideLayout
        kicker="The Distribution Gap"
        title="Great hedge funds die in distribution, not performance."
        subtitle="Most sub-$1B managers can't justify a 6-person IR team — yet they're locked out of the fastest-growing pools of private capital: independent advisors, family offices, and HNW allocators."
      >
        <div className="grid grid-cols-4 gap-5 mt-4">
          <StatCard value="$8.5T" label="of US wealth sitting with independent RIAs" />
          <StatCard value="73%" label="of HNW allocators want access to single-manager HFs" />
          <StatCard value="$1.2M+" label="cost of a 2-person institutional IR build-out" />
          <StatCard value="6–18 mo" label="typical advisor / FO sales cycle without warm intros" />
        </div>
      </SlideLayout>
    ),
  },

  // 3. How It Works
  {
    id: 3,
    render: (
      <SlideLayout
        kicker="The SGNL Channel"
        title="Three layers of capital. One AI-powered distribution engine."
      >
        <div className="mt-2">
          <FeatureRow
            Icon={Radar}
            title="Allocator Signals, Every Morning"
            body="SGNL surfaces real-time intelligence on advisors, family offices and institutions actively re-allocating to alternatives — mandate changes, manager terminations, RFPs, and liquidity events as they happen."
          />
          <FeatureRow
            Icon={Network}
            title="Warm Introductions at Scale"
            body="Our network of 2,400+ independent wealth advisors and 600+ family office connections is matched to your strategy, AUM target, and minimums. We open the door — you close the allocation."
          />
          <FeatureRow
            Icon={LineChart}
            title="Pipeline, DDQs & Compliance Drafts"
            body="Every meeting, follow-up, and DDQ tracked automatically. AI prepares investor-specific decks, performance attribution, and SEC/FINRA-aware communications in minutes, not weeks."
          />
        </div>
      </SlideLayout>
    ),
  },

  // 4. What You Get
  {
    id: 4,
    render: (
      <SlideLayout
        kicker="What You Get"
        title="An outsourced IR & capital introduction team."
      >
        <div className="grid grid-cols-3 gap-5 mt-4">
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-9">
            <Building2 className="w-6 h-6 mb-6" style={{ color: ACCENT }} />
            <div className="text-[22px] font-light text-white mb-3 leading-tight">
              Direct Access to 3,000+ Allocators
            </div>
            <p className="text-[14px] text-white/45 leading-relaxed">
              Independent RIAs, multi-family offices, single-family offices, and institutional gatekeepers — segmented by mandate, ticket size, and strategy fit.
            </p>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-9">
            <Sparkles className="w-6 h-6 mb-6" style={{ color: ACCENT }} />
            <div className="text-[22px] font-light text-white mb-3 leading-tight">
              A Cap-Intro Desk Without the Bank
            </div>
            <p className="text-[14px] text-white/45 leading-relaxed">
              The reach of a prime broker's cap-intro team without the AUM minimums, exclusivity terms, or revenue share. Pay for the channel, keep your economics.
            </p>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-9">
            <Shield className="w-6 h-6 mb-6" style={{ color: ACCENT }} />
            <div className="text-[22px] font-light text-white mb-3 leading-tight">
              Compliance-First by Design
            </div>
            <p className="text-[14px] text-white/45 leading-relaxed">
              QP/QIB pre-qualification, accredited investor flags, and audit-ready communication logs. Built for Reg D 506(c), 3(c)(7) and 3(c)(1) workflows out of the box.
            </p>
          </div>
        </div>
      </SlideLayout>
    ),
  },

  // 5. Comparison
  {
    id: 5,
    render: (
      <SlideLayout
        kicker="The Comparison"
        title="How SGNL compares for hedge fund distribution."
      >
        <div className="mt-4 border border-white/[0.06] rounded-2xl overflow-hidden">
          <div className="grid grid-cols-4 bg-white/[0.03] border-b border-white/[0.06]">
            <div className="p-5 text-[12px] uppercase tracking-[0.2em] text-white/30 font-semibold"></div>
            <div className="p-5 text-[13px] text-white/50 font-medium">In-house IR Hire</div>
            <div className="p-5 text-[13px] text-white/50 font-medium">PB Cap-Intro</div>
            <div className="p-5 text-[13px] font-semibold tracking-wide" style={{ color: ACCENT }}>SGNL.</div>
          </div>
          {[
            { label: "Reach into independent RIA channel", a: "~", b: "x", c: "✓" },
            { label: "Family office & HNW coverage", a: "~", b: "~", c: "✓" },
            { label: "Real-time allocator signals", a: "x", b: "x", c: "✓" },
            { label: "QP / accredited pre-qualification", a: "~", b: "✓", c: "✓" },
            { label: "Cost vs. outcome", a: "$300K+/yr", b: "Revenue share", c: "From $2K/mo" },
          ].map((row, i) => (
            <div key={i} className={`grid grid-cols-4 ${i < 4 ? "border-b border-white/[0.04]" : ""}`}>
              <div className="p-5 text-[14px] text-white/70">{row.label}</div>
              <Cell value={row.a} />
              <Cell value={row.b} />
              <Cell value={row.c} highlight />
            </div>
          ))}
        </div>
      </SlideLayout>
    ),
  },

  // 6. The Expansion Thesis
  {
    id: 6,
    render: (
      <SlideLayout
        kicker="The Expansion Thesis"
        title="From distribution partner to trusted tech partner."
        subtitle="Raising capital is the wedge. Agentic services across IR, ops and reporting become the relationship."
      >
        <div className="mt-1 mb-7 flex items-center gap-3 px-5 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
          <span className="text-[10px] uppercase tracking-[0.3em] text-white/35 font-semibold shrink-0">Narrative</span>
          <div className="flex-1 flex items-center gap-2 text-[13px] font-light">
            <span className="px-3 py-1.5 rounded-md bg-[#2F6BFF]/12 border border-[#2F6BFF]/25 text-white">CRM</span>
            <ChevronRight className="w-3.5 h-3.5 text-white/30" />
            <span className="px-3 py-1.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-white/85">Funds · RIAs · Platforms</span>
            <ChevronRight className="w-3.5 h-3.5 text-white/30" />
            <span className="px-3 py-1.5 rounded-md font-medium" style={{ backgroundColor: `${ACCENT}1F`, border: `1px solid ${ACCENT}4D`, color: ACCENT }}>Trusted Tech Partner</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-5">
          {[
            { step: "01", label: "Enter", title: "Capital + advisor distribution", body: "We earn the seat by opening the RIA, family-office and HNW channel — pre-qualified, compliance-aware, and built for evergreen private funds." },
            { step: "02", label: "Embed", title: "Daily IR workflow becomes SGNL", body: "Every allocator interaction, doc and signal flows through one system that learns your fund's voice, your LPs, and your process." },
            { step: "03", label: "Expand", title: "Agentic services across the firm", body: "Once trusted with raising, we extend into investor relations, diligence ops, LP reporting and back-office — your fund's agentic OS." },
          ].map((s) => (
            <div key={s.step} className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-7">
              <div className="flex items-baseline justify-between mb-5">
                <span className="text-[11px] uppercase tracking-[0.25em] font-semibold" style={{ color: ACCENT }}>{s.label}</span>
                <span className="text-[36px] font-light text-white/15 tracking-tight leading-none">{s.step}</span>
              </div>
              <div className="text-[20px] font-light text-white tracking-[-0.01em] leading-tight mb-3">{s.title}</div>
              <p className="text-[13px] text-white/45 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-8 border-t border-white/[0.06]">
          <div className="text-[10px] uppercase tracking-[0.3em] text-white/30 font-semibold mb-4">Agentic Modules — Phase 2</div>
          <div className="grid grid-cols-4 gap-3">
            {[
              { Icon: Building2, label: "Investor Relations", body: "LP comms, capital-call drafting" },
              { Icon: Shield, label: "Diligence Ops", body: "DDQ automation & audit trail" },
              { Icon: Network, label: "Back-Office Ops", body: "Sub-docs, K-1s, statements" },
              { Icon: LineChart, label: "LP Reporting", body: "Performance & exposure narratives" },
            ].map((m) => (
              <div key={m.label} className="flex items-center gap-3 bg-white/[0.02] border border-white/[0.05] rounded-xl px-4 py-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${ACCENT}1A`, border: `1px solid ${ACCENT}33` }}>
                  <m.Icon className="w-4 h-4" style={{ color: ACCENT }} />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] text-white font-light truncate">{m.label}</div>
                  <div className="text-[11px] text-white/35 truncate">{m.body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </SlideLayout>
    ),
  },

  // 7. Pricing + CTA
  {
    id: 7,
    render: (
      <SlideLayout
        kicker="Engagement"
        title="A distribution partner sized to your fund."
        subtitle="From emerging managers raising their first outside capital to established funds expanding into the RIA channel."
      >
        <div className="grid grid-cols-4 gap-4 mt-4">
          <PriceCard tier="Emerging" price="$2K" cadence="/mo" detail="< $100M AUM · 1 strategy" />
          <PriceCard tier="Growth" price="$5K" cadence="/mo" detail="$100M–$500M · 2 strategies" />
          <PriceCard tier="Established" price="$10K" cadence="/mo" detail="$500M–$2B · multi-strategy" featured />
          <PriceCard tier="Platform" price="Custom" cadence="" detail="Multi-manager platforms" />
        </div>

        <div className="mt-14 flex items-center justify-between border-t border-white/[0.06] pt-10">
          <div>
            <div className="text-[28px] font-light text-white tracking-[-0.02em]">Ready to raise?</div>
            <div className="text-[14px] text-white/40 mt-2">sgnl.ai · managers@sgnl.ai</div>
          </div>
          <a
            href="mailto:managers@sgnl.ai?subject=SGNL%20Distribution%20Channel"
            className="inline-flex items-center gap-3 transition-colors text-white text-[15px] font-medium px-8 py-4 rounded-full"
            style={{ backgroundColor: ACCENT }}
          >
            Request a Channel Briefing
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>
      </SlideLayout>
    ),
  },
];

function Cell({ value, highlight }: { value: string; highlight?: boolean }) {
  const isCheck = value === "✓";
  const isX = value === "x";
  const isTilde = value === "~";
  return (
    <div className={`p-5 text-[14px]`} style={highlight ? { backgroundColor: `${ACCENT}0F` } : undefined}>
      {isCheck && <Check className="w-5 h-5" style={{ color: highlight ? ACCENT : "rgba(255,255,255,0.6)" }} />}
      {isX && <X className="w-5 h-5 text-white/20" />}
      {isTilde && <Minus className="w-5 h-5 text-white/30" />}
      {!isCheck && !isX && !isTilde && (
        <span style={highlight ? { color: ACCENT, fontWeight: 600 } : { color: "rgba(255,255,255,0.55)" }}>{value}</span>
      )}
    </div>
  );
}

function PriceCard({ tier, price, cadence, detail, featured }: { tier: string; price: string; cadence: string; detail: string; featured?: boolean }) {
  return (
    <div
      className="rounded-2xl p-8 border"
      style={
        featured
          ? { borderColor: `${ACCENT}66`, backgroundColor: `${ACCENT}10` }
          : { borderColor: "rgba(255,255,255,0.06)", backgroundColor: "rgba(255,255,255,0.02)" }
      }
    >
      <div
        className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-5"
        style={featured ? { color: ACCENT } : { color: "rgba(255,255,255,0.4)" }}
      >
        {tier}
      </div>
      <div className="flex items-baseline gap-1">
        <div className="text-[44px] font-light text-white tracking-[-0.03em] leading-none">{price}</div>
        {cadence && <div className="text-[14px] text-white/35">{cadence}</div>}
      </div>
      <div className="text-[13px] text-white/45 mt-4">{detail}</div>
    </div>
  );
}

export default function HFManagerDeck() {
  const [current, setCurrent] = useState(0);
  const [printing, setPrinting] = useState(false);

  const handleDownloadPdf = useCallback(() => {
    setPrinting(true);
    toast.success("Preparing PDF — choose 'Save as PDF' in the print dialog");
    setTimeout(() => {
      const after = () => {
        setPrinting(false);
        window.removeEventListener("afterprint", after);
      };
      window.addEventListener("afterprint", after);
      window.print();
    }, 150);
  }, []);

  const [displayed, setDisplayed] = useState(0);
  const [phase, setPhase] = useState<"idle" | "out" | "in">("idle");
  const [direction, setDirection] = useState<1 | -1>(1);
  const [fullscreen, setFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const navigate = useCallback(
    (dir: 1 | -1) => {
      const next = current + dir;
      if (next < 0 || next >= slides.length || phase !== "idle") return;
      setDirection(dir);
      setPhase("out");
      setTimeout(() => {
        setCurrent(next);
        setDisplayed(next);
        setPhase("in");
        setTimeout(() => setPhase("idle"), 450);
      }, 300);
    },
    [current, phase]
  );

  const jumpTo = useCallback((i: number) => {
    if (i === current || phase !== "idle") return;
    setDirection(i > current ? 1 : -1);
    setPhase("out");
    setTimeout(() => {
      setCurrent(i);
      setDisplayed(i);
      setPhase("in");
      setTimeout(() => setPhase("idle"), 450);
    }, 300);
  }, [current, phase]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") {
        e.preventDefault();
        navigate(1);
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        navigate(-1);
      }
      if (e.key === "Escape") setFullscreen(false);
      if (e.key === "f" || e.key === "F") setFullscreen((f) => !f);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [navigate]);

  useEffect(() => {
    if (fullscreen) containerRef.current?.requestFullscreen?.();
    else if (document.fullscreenElement) document.exitFullscreen?.();
  }, [fullscreen]);

  useEffect(() => {
    const h = () => {
      if (!document.fullscreenElement) setFullscreen(false);
    };
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(width / 1920, height / 1080));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-screen h-screen bg-[#070B12] overflow-hidden relative select-none"
      style={{ cursor: "default" }}
    >
      <div
        className="absolute left-1/2 top-1/2 origin-center transition-transform duration-300"
        style={{
          width: 1920,
          height: 1080,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
      >
        <div className="w-full h-full bg-[#0A0E17] relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
          }} />

          <div className="absolute bottom-[40px] right-[56px] text-[11px] font-mono text-white/15 tracking-widest z-10">
            {String(slides[displayed].id).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </div>

          <div className="absolute top-0 left-[100px] right-[100px] h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />

          <div
            key={displayed}
            className="w-full h-full"
            style={{
              opacity: phase === "out" ? 0 : 1,
              transform: phase === "out"
                ? `translateY(${direction * -18}px)`
                : "translateY(0)",
              transition: phase === "out"
                ? "opacity 0.3s ease-in, transform 0.3s ease-in"
                : phase === "in"
                ? "opacity 0.4s ease-out, transform 0.4s ease-out"
                : "none",
            }}
          >
            {slides[displayed].render}
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4">
        <div className="flex items-center gap-3 bg-white/[0.04] backdrop-blur-xl border border-white/[0.06] rounded-full px-5 py-2.5">
          <button
            onClick={() => navigate(-1)}
            disabled={current === 0}
            className="text-white/50 hover:text-white disabled:opacity-20 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 mx-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => jumpTo(i)}
                className={`rounded-full transition-all duration-300 ${
                  i === current
                    ? "w-5 h-1.5"
                    : "w-1.5 h-1.5 bg-white/15 hover:bg-white/30"
                }`}
                style={i === current ? { backgroundColor: ACCENT } : undefined}
              />
            ))}
          </div>

          <button
            onClick={() => navigate(1)}
            disabled={current === slides.length - 1}
            className="text-white/50 hover:text-white disabled:opacity-20 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="w-px h-4 bg-white/10 mx-1" />

          <button
            onClick={handleDownloadPdf}
            title="Download Deck (PDF)"
            className="text-white/40 hover:text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              const url = `${window.location.origin}/hf-manager-teaser`;
              const subject = encodeURIComponent("SGNL — A Distribution Channel for Hedge Fund Managers");
              const body = encodeURIComponent(
                `Hi,\n\nSharing the SGNL Hedge Fund Manager Teaser — our distribution channel into independent advisors, family offices, and institutional capital.\n\nView the live deck:\n${url}\n\nHappy to set up a 20-minute channel briefing.\n\nBest,`
              );
              window.location.href = `mailto:?subject=${subject}&body=${body}`;
              toast.success("Opening your email client…");
            }}
            title="Email Deck"
            className="text-white/40 hover:text-white transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-4 bg-white/10 mx-1" />

          <button
            onClick={() => setFullscreen((f) => !f)}
            className="text-white/40 hover:text-white transition-colors"
          >
            {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div
        className="absolute left-0 top-0 w-1/4 h-full cursor-w-resize z-10"
        onClick={() => navigate(-1)}
      />
      <div
        className="absolute right-0 top-0 w-1/4 h-full cursor-e-resize z-10"
        onClick={() => navigate(1)}
      />

      <div className={`print-deck ${printing ? "is-printing" : ""}`} aria-hidden={!printing}>
        {slides.map((s, i) => (
          <div key={s.id} className="print-slide">
            <div className="print-slide-inner bg-[#0A0E17] relative overflow-hidden">
              <div className="absolute bottom-[40px] right-[56px] text-[11px] font-mono text-white/15 tracking-widest z-10">
                {String(s.id).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
              </div>
              <div className="absolute top-0 left-[100px] right-[100px] h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
              <div className="w-full h-full">{s.render}</div>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .print-deck { display: none; }
        @media print {
          @page { size: 1920px 1080px; margin: 0; }
          html, body { background: #0A0E17 !important; margin: 0 !important; padding: 0 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body * { visibility: hidden !important; }
          .print-deck.is-printing, .print-deck.is-printing * { visibility: visible !important; }
          .print-deck.is-printing { display: block !important; position: absolute !important; left: 0 !important; top: 0 !important; width: 1920px !important; background: #0A0E17 !important; z-index: 9999 !important; }
          .print-slide {
            width: 1920px;
            height: 1080px;
            page-break-after: always;
            break-after: page;
            overflow: hidden;
            background: #0A0E17;
          }
          .print-slide:last-child { page-break-after: auto; break-after: auto; }
          .print-slide-inner { width: 1920px; height: 1080px; }
        }
      `}</style>
    </div>
  );
}
