import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Activity, Users, Brain, Shield, Sparkles, Check, X, Minus, Download, Mail } from "lucide-react";
import { toast } from "sonner";

/* ═══════════════════════════════════════════
   SGNL — Advisor Deck
   Built from SGNL-Advisor-OnePager.pdf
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
            backgroundColor: i === 4 ? "#2F6BFF" : "#9CA3AF",
            opacity: i === 4 ? 1 : b.o,
          }}
        />
      ))}
    </div>
  );
}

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
        <div className="text-[11px] uppercase tracking-[0.25em] text-[#2F6BFF] font-semibold mb-3">
          {kicker}
        </div>
      )}
      <h2 className="text-[38px] font-light text-white tracking-[-0.02em] leading-[1.15] max-w-[1100px]">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[15px] text-white/30 mt-3 max-w-[800px] leading-relaxed">{subtitle}</p>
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
      <div className="w-12 h-12 rounded-xl bg-[#2F6BFF]/10 border border-[#2F6BFF]/20 flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-[#2F6BFF]" />
      </div>
      <div className="flex-1">
        <div className="text-[20px] text-white font-light tracking-[-0.01em] mb-1.5">{title}</div>
        <div className="text-[14px] text-white/45 leading-relaxed max-w-[760px]">{body}</div>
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
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_45%,rgba(47,107,255,0.06),transparent)]" />
        <SignalMark size={72} />
        <h1 className="mt-8 text-[88px] font-light tracking-[-0.04em] text-white leading-none">
          SGNL.
        </h1>
        <div className="mt-6 flex items-center gap-4 text-[13px] tracking-[0.35em] uppercase text-white/30 font-medium">
          <span>Detect</span>
          <span className="w-1 h-1 rounded-full bg-[#2F6BFF]" />
          <span>Connect</span>
          <span className="w-1 h-1 rounded-full bg-[#2F6BFF]" />
          <span>Convert</span>
        </div>
        <p className="mt-14 text-[26px] font-light text-white/50 tracking-tight">
          Your AI growth officer. No hire required.
        </p>
        <p className="mt-3 text-[14px] text-white/25 tracking-wide uppercase">
          For Independent Wealth Advisors
        </p>
        <a
          href="/SGNL-Advisor-OnePager.pdf"
          download
          className="mt-12 inline-flex items-center gap-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white/70 hover:text-white text-[13px] font-medium px-6 py-3 rounded-full transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Download One-Pager (PDF)
        </a>
      </div>
    ),
  },

  // 2. The Problem
  {
    id: 2,
    render: (
      <SlideLayout
        kicker="The Problem"
        title="Independent advisors lose $2M+ in AUM annually to firms with dedicated growth teams."
        subtitle="SGNL levels the playing field — giving every independent advisor the growth infrastructure of a 50-person wealth management firm, at a fraction of the cost."
      >
        <div className="grid grid-cols-4 gap-5 mt-4">
          <StatCard value="80%" label="of advisor time lost to admin, not clients" />
          <StatCard value="$150K+" label="cost of one BD hire vs. SGNL's monthly fee" />
          <StatCard value="51%" label="cite growth as their #1 challenge" />
          <StatCard value="$2.3M" label="avg AUM added with AI-driven prospecting" />
        </div>
      </SlideLayout>
    ),
  },

  // 3. How It Works
  {
    id: 3,
    render: (
      <SlideLayout
        kicker="How It Works"
        title="Three agents. One outcome — more meetings, more AUM, less admin."
      >
        <div className="mt-2">
          <FeatureRow
            Icon={Activity}
            title="Daily HNW Signals"
            body="Every morning your AI agents surface real-time intelligence on HNW activity in your local market — liquidity events, business transitions, inheritance triggers, life milestones."
          />
          <FeatureRow
            Icon={Users}
            title="Prospects Qualified. Meetings Booked."
            body="The growth agent qualifies opportunities, prepares personalized outreach, and drives to a meeting. You show up ready to convert, not to prospect."
          />
          <FeatureRow
            Icon={Brain}
            title="AI Relationship Memory & Compliance Drafts"
            body="Every call, email, and life event captured automatically. Meeting notes become SEC/FINRA-compliant follow-ups in under 2 minutes. Never let a relationship go cold."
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
        title="One rep. Two agents. Always on."
      >
        <div className="grid grid-cols-3 gap-5 mt-4">
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-9">
            <Users className="w-6 h-6 text-[#2F6BFF] mb-6" />
            <div className="text-[22px] font-light text-white mb-3 leading-tight">
              A Dedicated Relationship Manager
            </div>
            <p className="text-[14px] text-white/45 leading-relaxed">
              A SGNL human owns your account. Two AI agents work 24/7 — one on outreach and prospecting, one on client intelligence. No quota. No blind spots.
            </p>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-9">
            <Sparkles className="w-6 h-6 text-[#2F6BFF] mb-6" />
            <div className="text-[22px] font-light text-white mb-3 leading-tight">
              The Playing Field, Leveled
            </div>
            <p className="text-[14px] text-white/45 leading-relaxed">
              Goldman Sachs has entire floors of business development professionals. Now you do too. A solo RIA operates with the growth infrastructure of a 50-person firm — at a fraction of the cost.
            </p>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-9">
            <Shield className="w-6 h-6 text-[#2F6BFF] mb-6" />
            <div className="text-[22px] font-light text-white mb-3 leading-tight">
              Your Data. Your Clients. Natural Language.
            </div>
            <p className="text-[14px] text-white/45 leading-relaxed">
              Schema-per-tenant architecture — your data is never commingled. Ask anything: "Show clients over $1M AUM with no review in 12 months." Answered in seconds.
            </p>
          </div>
        </div>
      </SlideLayout>
    ),
  },

  // 5. How SGNL Compares
  {
    id: 5,
    render: (
      <SlideLayout
        kicker="The Comparison"
        title="How SGNL compares."
      >
        <div className="mt-4 border border-white/[0.06] rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-4 bg-white/[0.03] border-b border-white/[0.06]">
            <div className="p-5 text-[12px] uppercase tracking-[0.2em] text-white/30 font-semibold"></div>
            <div className="p-5 text-[13px] text-white/50 font-medium">Traditional CRM</div>
            <div className="p-5 text-[13px] text-white/50 font-medium">Hire BD Staff</div>
            <div className="p-5 text-[13px] text-[#2F6BFF] font-semibold tracking-wide">SGNL.</div>
          </div>
          {/* Rows */}
          {[
            { label: "Daily HNW prospect signals", a: "x", b: "x", c: "✓" },
            { label: "AI-generated outreach & meetings", a: "x", b: "~", c: "✓" },
            { label: "Relationship memory & life events", a: "~", b: "x", c: "✓" },
            { label: "Compliance-aware communications", a: "x", b: "x", c: "✓" },
            { label: "Cost vs. outcome", a: "$65/user/mo", b: "$150K+/yr", c: "$99/mo" },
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
        title="From CRM entry-point to trusted tech partner."
        subtitle="Distribution is the wedge. Agentic services across your practice are the relationship."
      >
        <div className="mt-1 mb-7 flex items-center gap-3 px-5 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
          <span className="text-[10px] uppercase tracking-[0.3em] text-white/35 font-semibold shrink-0">Narrative</span>
          <div className="flex-1 flex items-center gap-2 text-[13px] font-light">
            <span className="px-3 py-1.5 rounded-md bg-[#2F6BFF]/12 border border-[#2F6BFF]/25 text-white">CRM</span>
            <ChevronRight className="w-3.5 h-3.5 text-white/30" />
            <span className="px-3 py-1.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-white/85">Funds · RIAs · Platforms</span>
            <ChevronRight className="w-3.5 h-3.5 text-white/30" />
            <span className="px-3 py-1.5 rounded-md bg-[#D4AF37]/12 border border-[#D4AF37]/30 text-[#E6C667]">Trusted Tech Partner</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-5">
          {[
            { step: "01", label: "Enter", title: "CRM + fund distribution", body: "We earn the seat by replacing the disconnected stack — prospecting, outreach, pipeline, compliance — and putting the right opportunities in front of you." },
            { step: "02", label: "Embed", title: "Daily workflow becomes SGNL", body: "Every interaction, decision and document flows through one system that learns your voice, your clients, and your process." },
            { step: "03", label: "Expand", title: "Agentic services across the practice", body: "Once we're trusted with growth, we extend into compliance, client service, research and marketing — your firm's agentic OS." },
          ].map((s) => (
            <div key={s.step} className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-7">
              <div className="flex items-baseline justify-between mb-5">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#2F6BFF] font-semibold">{s.label}</span>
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
              { Icon: Shield, label: "Compliance Agent", body: "SEC/FINRA-ready drafts & oversight" },
              { Icon: Users, label: "Client Service Agent", body: "Reviews, RMD nudges, life events" },
              { Icon: Brain, label: "Research Agent", body: "Portfolio Q&A in natural language" },
              { Icon: Sparkles, label: "Marketing Agent", body: "Personalized content at scale" },
            ].map((m) => (
              <div key={m.label} className="flex items-center gap-3 bg-white/[0.02] border border-white/[0.05] rounded-xl px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-[#2F6BFF]/10 border border-[#2F6BFF]/20 flex items-center justify-center shrink-0">
                  <m.Icon className="w-4 h-4 text-[#2F6BFF]" />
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
        kicker="Pricing"
        title="Built for every stage of growth."
        subtitle="From solo advisors to multi-firm networks — same infrastructure, scaled to fit."
      >
        <div className="grid grid-cols-4 gap-4 mt-4">
          <PriceCard tier="Solo" price="$99" cadence="/mo" detail="1 advisor" />
          <PriceCard tier="Team" price="$199" cadence="/mo" detail="Up to 5 users" />
          <PriceCard tier="Firm" price="$499" cadence="/mo" detail="Unlimited users" featured />
          <PriceCard tier="Enterprise" price="Custom" cadence="" detail="Multi-firm networks" />
        </div>

        <div className="mt-14 flex items-center justify-between border-t border-white/[0.06] pt-10">
          <div>
            <div className="text-[28px] font-light text-white tracking-[-0.02em]">Ready to grow?</div>
            <div className="text-[14px] text-white/40 mt-2">sgnl.ai · hello@sgnl.ai</div>
          </div>
          <a
            href="https://sgnl.ai"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-3 bg-[#2F6BFF] hover:bg-[#4880FF] transition-colors text-white text-[15px] font-medium px-8 py-4 rounded-full"
          >
            Request a Demo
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
    <div className={`p-5 text-[14px] ${highlight ? "bg-[#2F6BFF]/[0.04]" : ""}`}>
      {isCheck && <Check className={`w-5 h-5 ${highlight ? "text-[#2F6BFF]" : "text-white/60"}`} />}
      {isX && <X className="w-5 h-5 text-white/20" />}
      {isTilde && <Minus className="w-5 h-5 text-white/30" />}
      {!isCheck && !isX && !isTilde && (
        <span className={highlight ? "text-[#2F6BFF] font-semibold" : "text-white/55"}>{value}</span>
      )}
    </div>
  );
}

function PriceCard({ tier, price, cadence, detail, featured }: { tier: string; price: string; cadence: string; detail: string; featured?: boolean }) {
  return (
    <div className={`rounded-2xl p-8 border ${featured ? "border-[#2F6BFF]/40 bg-[#2F6BFF]/[0.06]" : "border-white/[0.06] bg-white/[0.02]"}`}>
      <div className={`text-[12px] uppercase tracking-[0.2em] font-semibold mb-5 ${featured ? "text-[#2F6BFF]" : "text-white/40"}`}>{tier}</div>
      <div className="flex items-baseline gap-1">
        <div className="text-[44px] font-light text-white tracking-[-0.03em] leading-none">{price}</div>
        {cadence && <div className="text-[14px] text-white/35">{cadence}</div>}
      </div>
      <div className="text-[13px] text-white/45 mt-4">{detail}</div>
    </div>
  );
}

export default function AdvisorDeck() {
  const [current, setCurrent] = useState(0);
  const [printing, setPrinting] = useState(false);

  const handleDownloadPdf = useCallback(() => {
    setPrinting(true);
    toast.success("Preparing PDF — choose 'Save as PDF' in the print dialog");
    // Wait a tick so the print container is mounted before opening dialog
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
                    ? "w-5 h-1.5 bg-[#2F6BFF]"
                    : "w-1.5 h-1.5 bg-white/15 hover:bg-white/30"
                }`}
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
              const url = `${window.location.origin}/advisor-deck`;
              const pdfUrl = `${window.location.origin}/SGNL-Advisor-OnePager.pdf`;
              const subject = encodeURIComponent("SGNL — Your AI Growth Officer (Advisor Deck)");
              const body = encodeURIComponent(
                `Hi,\n\nSharing the SGNL Advisor Deck — our AI growth officer for independent wealth advisors.\n\nView the live deck:\n${url}\n\nDownload the PDF one-pager:\n${pdfUrl}\n\nLet me know what you think.\n\nBest,`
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

      {/* Print-only container: renders all slides at native 1920x1080 for PDF export */}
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

