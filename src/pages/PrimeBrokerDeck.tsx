import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Radar, Network, LineChart, Shield, Sparkles, Check, X, Minus, Download, Mail, Users, Megaphone, Handshake } from "lucide-react";
import { toast } from "sonner";
import clearSgnlMerge1 from "@/assets/clear-sgnl-merge-1.png";
import clearSgnlMerge2 from "@/assets/clear-sgnl-merge-2.png";
import clearSgnlMerge3 from "@/assets/clear-sgnl-merge-3.png";

/* ═══════════════════════════════════════════
   SGNL — Prime Broker Partnership Teaser
   Cap Intro · Sales · RM · Marketing — as a service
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
            backgroundColor: i === 4 ? "#C9A961" : "#9CA3AF",
            opacity: i === 4 ? 1 : b.o,
          }}
        />
      ))}
    </div>
  );
}

const ACCENT = "#C9A961"; // muted institutional gold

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
      <h2 className="text-[38px] font-light text-white tracking-[-0.02em] leading-[1.15] max-w-[1150px]">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[15px] text-white/30 mt-3 max-w-[860px] leading-relaxed">{subtitle}</p>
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
        <div className="text-[14px] text-white/45 leading-relaxed max-w-[820px]">{body}</div>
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
        <p className="mt-14 text-[26px] font-light text-white/50 tracking-tight max-w-[1000px] text-center">
          A partnership to multiply your cap intro, sales & relationship teams.
        </p>
        <p className="mt-3 text-[14px] text-white/25 tracking-wide uppercase">
          A Proposal for Prime Brokerage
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

  // 2. The Opportunity
  {
    id: 2,
    render: (
      <SlideLayout
        kicker="The Opportunity"
        title="Your franchise has scale. Your teams have ceilings."
        subtitle="Cap intro, sales coverage and RM are the highest-leverage seats on the floor — and the hardest to scale. SGNL acts as an always-on extension of your team: more managers served, more allocators reached, same headcount."
      >
        <div className="grid grid-cols-4 gap-5 mt-4">
          <StatCard value="3–5x" label="manager coverage per cap intro professional" />
          <StatCard value="2,400+" label="independent advisors in the SGNL network" />
          <StatCard value="600+" label="family offices & HNW allocators mapped" />
          <StatCard value="0" label="incremental headcount required to deploy" />
        </div>
      </SlideLayout>
    ),
  },

  // 3. How the Partnership Works
  {
    id: 3,
    render: (
      <SlideLayout
        kicker="How It Works"
        title="A connector layer between your franchise and the buy-side."
      >
        <div className="mt-2">
          <FeatureRow
            Icon={Radar}
            title="Cap Intro, Productised"
            body="SGNL surfaces real-time allocator signals — mandate changes, manager terminations, RFPs, liquidity events — and matches them to your hedge fund clients. Your cap intro team gets a daily, prioritised intro queue instead of cold rolodex work."
          />
          <FeatureRow
            Icon={Handshake}
            title="Sales & Relationship Coverage, Multiplied"
            body="Every covered manager and allocator gets always-on touchpoints — curated insights, event invites, meeting prep, follow-ups — branded to your franchise. Your senior bankers stay senior; SGNL handles the cadence."
          />
          <FeatureRow
            Icon={Megaphone}
            title="Marketing & Insight Distribution"
            body="Research, capital flows, market colour and event invitations sent under your brand to the right contact, at the right moment, with full engagement tracking. One institutional voice, scaled across thousands of relationships."
          />
        </div>
      </SlideLayout>
    ),
  },

  // 4. What the Partnership Delivers
  {
    id: 4,
    render: (
      <SlideLayout
        kicker="What You Get"
        title="An institutional team, on top of your institutional team."
      >
        <div className="grid grid-cols-3 gap-5 mt-4">
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-9">
            <Users className="w-6 h-6 mb-6" style={{ color: ACCENT }} />
            <div className="text-[22px] font-light text-white mb-3 leading-tight">
              Capability Multiplier
            </div>
            <p className="text-[14px] text-white/45 leading-relaxed">
              Your cap intro, sales and RM teams keep ownership of every relationship. SGNL absorbs the long-tail work — research, outreach, follow-up, scheduling — that consumes their week.
            </p>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-9">
            <Sparkles className="w-6 h-6 mb-6" style={{ color: ACCENT }} />
            <div className="text-[22px] font-light text-white mb-3 leading-tight">
              Headcount-Neutral Growth
            </div>
            <p className="text-[14px] text-white/45 leading-relaxed">
              Cover more managers, more allocators and more product lines without expanding the cost base. SGNL flexes with your priorities — earnings season, fund launches, capital raises.
            </p>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-9">
            <Shield className="w-6 h-6 mb-6" style={{ color: ACCENT }} />
            <div className="text-[22px] font-light text-white mb-3 leading-tight">
              On-Brand, On-Message, On-Record
            </div>
            <p className="text-[14px] text-white/45 leading-relaxed">
              Every touchpoint flows through your brand, your tone and your compliance review. Audit-ready logs, QP/QIB gating, and SEC/FINRA-aware language built in.
            </p>
          </div>
        </div>
      </SlideLayout>
    ),
  },

  // 5. Where SGNL Sits
  {
    id: 5,
    render: (
      <SlideLayout
        kicker="Operating Model"
        title="Where SGNL sits alongside your team."
      >
        <div className="mt-4 border border-white/[0.06] rounded-2xl overflow-hidden">
          <div className="grid grid-cols-3 bg-white/[0.03] border-b border-white/[0.06]">
            <div className="p-5 text-[12px] uppercase tracking-[0.2em] text-white/30 font-semibold">Function</div>
            <div className="p-5 text-[13px] text-white/50 font-medium">Your Team Owns</div>
            <div className="p-5 text-[13px] font-semibold tracking-wide" style={{ color: ACCENT }}>SGNL Powers</div>
          </div>
          {[
            { fn: "Cap Introduction", you: "Senior relationships, deal execution", us: "Allocator signals, fit-matching, intro queues" },
            { fn: "Sales Coverage", you: "Strategic conversations, mandate wins", us: "Daily touchpoints, prep packs, follow-up cadence" },
            { fn: "Relationship Mgmt", you: "Trust, judgment, escalation", us: "Always-on insights, invites, life-event triggers" },
            { fn: "Marketing & Insights", you: "Editorial direction, brand voice", us: "Targeted distribution, engagement, attribution" },
            { fn: "Compliance & Audit", you: "Policy, oversight, sign-off", us: "Logs, gating, SEC/FINRA-aware drafting" },
          ].map((row, i) => (
            <div key={i} className={`grid grid-cols-3 ${i < 4 ? "border-b border-white/[0.04]" : ""}`}>
              <div className="p-5 text-[14px] text-white/70">{row.fn}</div>
              <Cell value={row.you} />
              <Cell value={row.us} highlight />
            </div>
          ))}
        </div>
      </SlideLayout>
    ),
  },

  // 6. Partnership CTA
  {
    id: 6,
    render: (
      <SlideLayout
        kicker="Partnership"
        title="Built as a franchise partnership — not a vendor relationship."
        subtitle="No per-seat pricing. No revenue share on your client relationships. A bespoke commercial structure aligned to coverage, AUM raised, and franchise value created."
      >
        <div className="grid grid-cols-3 gap-5 mt-4">
          <PartnerCard
            Icon={Network}
            title="Pilot"
            body="One desk, one strategy vertical, one quarter. Joint KPIs on managers covered, intros generated, allocator engagement."
          />
          <PartnerCard
            Icon={LineChart}
            title="Franchise Rollout"
            body="Scale across desks and regions. SGNL can serve as your primary coverage layer or as an intelligence layer (SPI) working alongside your CRM — whichever fits your operating model. Embedded into your brand and compliance stack. Quarterly business reviews."
            featured
          />
          <PartnerCard
            Icon={Handshake}
            title="Strategic Alliance"
            body="Co-developed allocator intelligence, joint events, and selective co-branding. SGNL becomes part of the franchise stack."
          />
        </div>

        <div className="mt-12 flex items-center justify-between border-t border-white/[0.06] pt-10">
          <div>
            <div className="text-[28px] font-light text-white tracking-[-0.02em]">Let's design the partnership.</div>
            <div className="text-[14px] text-white/40 mt-2">sgnl.ai · partnerships@sgnl.ai</div>
          </div>
          <a
            href="mailto:partnerships@sgnl.ai?subject=SGNL%20Prime%20Brokerage%20Partnership"
            className="inline-flex items-center gap-3 transition-colors text-white text-[15px] font-medium px-8 py-4 rounded-full"
            style={{ backgroundColor: ACCENT }}
          >
            Request a Partnership Briefing
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>
      </SlideLayout>
    ),
  },

  // 7. The Expansion Thesis
  {
    id: 7,
    render: (
      <SlideLayout
        kicker="The Expansion Thesis"
        title="From connectivity layer to trusted tech partner."
        subtitle="Cap intro is the wedge. Agentic services white-labeled across your managers become the relationship."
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
            { step: "01", label: "Enter", title: "Cap intro + coverage layer", body: "We earn the seat by extending your franchise — multiplying RM, sales and marketing capacity for every manager on the platform without adding headcount." },
            { step: "02", label: "Embed", title: "Manager workflow becomes SGNL", body: "Every allocator signal, intro and follow-up flows through one platform — branded for the prime, instrumented for the manager." },
            { step: "03", label: "Expand", title: "Agentic services across the book", body: "Once embedded, we extend white-labeled compliance, risk and marketing agents to your managers — a defensible value-add only the prime can offer." },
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
          <div className="text-[10px] uppercase tracking-[0.3em] text-white/30 font-semibold mb-4">White-Label Agentic Modules — Phase 2</div>
          <div className="grid grid-cols-4 gap-3">
            {[
              { Icon: Handshake, label: "Cap Intro Agent", body: "Allocator matching & briefing" },
              { Icon: Users, label: "Coverage Agent", body: "RM follow-through at scale" },
              { Icon: Shield, label: "Risk & Compliance", body: "Manager oversight & alerts" },
              { Icon: Megaphone, label: "Marketing Agent", body: "Co-branded manager comms" },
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

  // 8. Closing Vision — All 3 Brand Concepts
  {
    id: 8,
    render: (
      <SlideLayout
        kicker="Partnership Vision"
        title="Three concepts. One partnership."
        subtitle="A co-branding system designed for speed — swap marks, lock palettes, and go to market under a unified identity."
      >
        <div className="grid grid-cols-3 gap-6 mt-6">
          {/* Option 1 */}
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-7 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] uppercase tracking-[0.2em] text-white/30 font-semibold">Option 01</span>
              <span className="text-[11px] text-white/20">ClearSignal.</span>
            </div>
            <div className="bg-[#FAFAF7] rounded-xl flex items-center justify-center p-6 mb-5 min-h-[180px]">
              <img src={clearSgnlMerge1} alt="ClearSignal. merged brand mark" className="max-h-[160px] w-auto" />
            </div>
            <p className="text-[13px] text-white/40 leading-relaxed mb-4 flex-1">The full wordmark. Best for new audiences who don't already know SGNL.</p>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-white/25 mb-2">Palette</div>
              <div className="flex gap-2">
                {["#FAFAF7", "#0B1F3A", "#1A1A1A", "#6B7280"].map((c) => (
                  <div key={c} className="flex flex-col items-center">
                    <div className="w-7 h-7 rounded border border-white/10" style={{ background: c }} />
                    <span className="text-[9px] font-mono text-white/30 mt-1">{c}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Option 2 */}
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-7 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] uppercase tracking-[0.2em] text-white/30 font-semibold">Option 02</span>
              <span className="text-[11px] text-white/20">ClearSGNL.</span>
            </div>
            <div className="bg-white rounded-xl flex items-center justify-center p-6 mb-5 min-h-[180px]">
              <img src={clearSgnlMerge2} alt="ClearSGNL. merged brand mark" className="max-h-[160px] w-auto" />
            </div>
            <p className="text-[13px] text-white/40 leading-relaxed mb-4 flex-1">Preserves SGNL's equity. Both brand voices stay visible and ownable.</p>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-white/25 mb-2">Palette</div>
              <div className="flex gap-2">
                {["#FFFFFF", "#0B1F3A", "#B08D3F", "#6B7280"].map((c) => (
                  <div key={c} className="flex flex-col items-center">
                    <div className="w-7 h-7 rounded border border-white/10" style={{ background: c }} />
                    <span className="text-[9px] font-mono text-white/30 mt-1">{c}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Option 3 */}
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-7 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] uppercase tracking-[0.2em] text-white/30 font-semibold">Option 03</span>
              <span className="text-[11px] text-white/20">Clear | Signal</span>
            </div>
            <div className="bg-[#0B1F3A] rounded-xl flex items-center justify-center p-6 mb-5 min-h-[180px]">
              <img src={clearSgnlMerge3} alt="Clear | Signal merged brand mark" className="max-h-[160px] w-auto" />
            </div>
            <p className="text-[13px] text-white/40 leading-relaxed mb-4 flex-1">The most editorial. Joint-venture energy for annual report positioning.</p>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-white/25 mb-2">Palette</div>
              <div className="flex gap-2">
                {["#0B1F3A", "#FFFFFF", "#B08D3F", "#1A1A1A"].map((c) => (
                  <div key={c} className="flex flex-col items-center">
                    <div className="w-7 h-7 rounded border border-white/10" style={{ background: c }} />
                    <span className="text-[9px] font-mono text-white/30 mt-1">{c}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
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
        <span style={highlight ? { color: ACCENT } : { color: "rgba(255,255,255,0.65)" }}>{value}</span>
      )}
    </div>
  );
}

function PartnerCard({ Icon, title, body, featured }: { Icon: any; title: string; body: string; featured?: boolean }) {
  return (
    <div
      className="rounded-2xl p-8 border"
      style={
        featured
          ? { borderColor: `${ACCENT}66`, backgroundColor: `${ACCENT}10` }
          : { borderColor: "rgba(255,255,255,0.06)", backgroundColor: "rgba(255,255,255,0.02)" }
      }
    >
      <Icon className="w-6 h-6 mb-6" style={{ color: ACCENT }} />
      <div
        className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-3"
        style={featured ? { color: ACCENT } : { color: "rgba(255,255,255,0.4)" }}
      >
        {title}
      </div>
      <p className="text-[14px] text-white/55 leading-relaxed">{body}</p>
    </div>
  );
}

export default function PrimeBrokerDeck() {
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
              const url = `${window.location.origin}/prime-broker-teaser`;
              const subject = encodeURIComponent("SGNL — A Partnership for Prime Brokerage");
              const body = encodeURIComponent(
                `Hi,\n\nSharing the SGNL Prime Brokerage partnership teaser — a connector layer to multiply cap intro, sales coverage, RM and marketing across your hedge fund franchise.\n\nView the live teaser:\n${url}\n\nHappy to set up a 20-minute partnership conversation.\n\nBest,`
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
