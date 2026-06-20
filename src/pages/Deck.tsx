import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Printer, FileDown, Shield, Users, Brain, Sparkles } from "lucide-react";

/* ═══════════════════════════════════════════
   SIGNAL — Institutional Sales Presentation
   Goldman-grade. Dark. Minimal. Precise.
   ═══════════════════════════════════════════ */

// ── Slide data ──────────────────────────────
const slides = [
  {
    id: 1,
    render: (
      <div className="flex flex-col items-center justify-center h-full relative">
        {/* Subtle radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_45%,rgba(47,107,255,0.06),transparent)]" />
        <SignalMark size={72} />
        <h1 className="mt-8 text-[72px] font-light tracking-[-0.03em] text-white leading-none">
          SIGNAL
        </h1>
        <div className="mt-5 flex items-center gap-4 text-[13px] tracking-[0.35em] uppercase text-white/30 font-medium">
          <span>Detect</span>
          <span className="w-1 h-1 rounded-full bg-[#2F6BFF]" />
          <span>Connect</span>
          <span className="w-1 h-1 rounded-full bg-[#2F6BFF]" />
          <span>Convert</span>
        </div>
        <p className="mt-12 text-[22px] font-light text-white/40 tracking-wide">
          Institutional Intelligence Platform
        </p>
      </div>
    ),
  },
  {
    id: 2,
    render: (
    <SlideLayout
        kicker="The Problem"
        title="The intelligence layer is missing across every vertical."
      >
        <div className="grid grid-cols-3 gap-6 mt-2">
          {[
            ["Fragmented Data", "Client and investor information scattered across CRMs, custodians, spreadsheets, and legacy systems with no unified view."],
            ["No Behavioral Insights", "Zero visibility into prospect behavior, allocator intent signals, or engagement patterns across channels."],
            ["Reactive Relationships", "Responding to client and investor needs instead of anticipating them — always a step behind."],
            ["Manual Prospecting", "Time-intensive, inefficient capital-raising and coverage processes yielding diminishing conversion rates."],
            ["Missed Opportunities", "Unable to identify high-probability prospects or allocators at the moment they're ready to commit."],
            ["Limited Bandwidth", "Too many accounts and relationships, not enough hours to deliver personalization and coverage at scale."],
          ].map(([title, desc], i) => (
            <div key={i} className="border border-white/[0.06] rounded-lg p-7 bg-white/[0.015]">
              <div className="text-[15px] font-medium text-white mb-2">{title}</div>
              <div className="text-[13px] text-white/35 leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>
      </SlideLayout>
    ),
  },
  {
    id: 3,
    render: (
    <SlideLayout
        kicker="Our Solution"
        title="SIGNAL is the intelligence layer."
        subtitle="Complete CRM + AI-Powered Intelligence + Prospecting — unified across every vertical."
      >
        <div className="grid grid-cols-3 gap-8 mt-4">
          {[
            {
              label: "Deepen Relationships",
              text: "Unified profiles with behavioral insights, life event detection, and proactive engagement triggers that surface before you ask — for advisors, allocators, and platforms alike.",
            },
            {
              label: "Grow Your Book",
              text: "AI-driven prospect identification using public filings, HNW signals, and competitive intelligence to surface the right opportunities at the right time.",
            },
            {
              label: "Scale Personalization",
              text: "Automated workflows, contextual communications, and AI-drafted outreach tailored to each relationship — whether serving clients, raising capital, or powering a platform.",
            },
          ].map((col, i) => (
            <div key={i}>
              <div className="w-8 h-[2px] bg-[#2F6BFF] mb-5" />
              <div className="text-[16px] font-medium text-white mb-3">{col.label}</div>
              <div className="text-[14px] text-white/35 leading-[1.7]">{col.text}</div>
            </div>
          ))}
        </div>
      </SlideLayout>
    ),
  },
  {
    id: 4,
    render: (
    <SlideLayout
        kicker="Platform"
        title="Three integrated platforms in one."
        subtitle="Everything a modern institution needs — unified in a single intelligence layer."
      >
        <div className="grid grid-cols-3 gap-6 mt-4">
          {[
            {
              heading: "CRM Platform",
              items: ["Unified contact and investor management", "Activity logging & tasks", "Portfolio, AUM & capital tracking", "Team collaboration & coverage"],
            },
            {
              heading: "Intelligence Engine",
              items: ["Behavioral pattern detection", "Life event & liquidity signals", "Risk, sentiment & allocation analysis", "Competitive & market intelligence"],
            },
            {
              heading: "Prospecting Suite",
              items: ["Public filing & platform data integration", "HNW, family office & allocator matching", "Signal-driven outreach", "Automated sequence workflows"],
            },
          ].map((col, i) => (
            <div key={i} className="border border-white/[0.06] rounded-lg p-7 bg-white/[0.015]">
              <div className="text-[14px] font-semibold text-[#2F6BFF] uppercase tracking-[0.12em] mb-5">{col.heading}</div>
              <div className="space-y-3">
                {col.items.map((item, j) => (
                  <div key={j} className="flex items-start gap-3">
                    <div className="w-[5px] h-[5px] rounded-full bg-white/20 mt-[7px] shrink-0" />
                    <span className="text-[13px] text-white/40 leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SlideLayout>
    ),
  },
  {
    id: 5,
    render: (
      <SlideLayout
        kicker="How It Works"
        title="From data to revenue in four steps."
      >
        <div className="flex items-stretch gap-3 mt-6">
          {[
            ["01", "Data Integration", "Public filings · Custodian & platform feeds · CRM data · Behavioral signals"],
            ["02", "AI Analysis", "Pattern detection · Signal generation · Confidence scoring"],
            ["03", "Intelligent Signals", "Prioritized alerts · Contextual insights · Timing optimization"],
            ["04", "Act & Grow", "Engagement workflows · Personalized outreach · Capital & revenue conversion"],
          ].map(([num, title, desc], i, arr) => (
            <div key={i} className="contents">
              <div className="flex-1 border border-white/[0.06] rounded-lg p-7 bg-white/[0.015] flex flex-col">
                <div className="text-[11px] font-mono text-[#2F6BFF]/60 mb-3">{num}</div>
                <div className="text-[15px] font-medium text-white mb-3">{title}</div>
                <div className="text-[12px] text-white/30 leading-relaxed mt-auto">{desc}</div>
              </div>
              {i < arr.length - 1 && (
                <div className="flex items-center shrink-0 text-white/10">
                  <ChevronRight className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
        </div>
      </SlideLayout>
    ),
  },
  {
    id: 6,
    render: (
      <SlideLayout
        kicker="The Opportunity"
        title="One chassis. Three markets."
        subtitle="The same intelligence layer — Detect, Connect, Convert — powers three distinct, massive verticals."
      >
        <div className="grid grid-cols-3 gap-6 mt-4">
          {[
            {
              tag: "Vertical 01",
              heading: "Wealth Advisors",
              role: "Primary CRM + Intelligence",
              text: "~16,500 SEC RIAs / ~30,000+ RIA firms total. The live target is the independent + hybrid RIA channel — the only slice growing while total advisor headcount is flat — and SGNL reaches it off free public filings that double as the signal feed.",
              proof: ["$4.5T AUM", "$84T wealth transfer", "Free public filings as signal feed"],
            },
            {
              tag: "Vertical 02",
              heading: "Funds & Managers",
              role: "Distribution Intelligence",
              text: "Surface advisor intent signals, prioritize coverage, and convert allocator interest into committed capital.",
              proof: ["10,000+ alt managers", "$13T alts AUM", "42% YoY alts growth"],
            },
            {
              tag: "Vertical 03",
              heading: "Prime Brokers & Platforms",
              role: "Partnership / Intelligence Layer",
              text: "Multiply cap intro and RM capacity. Run as primary or alongside existing CRM (SPI) — institutional, consistent, on-brand.",
              proof: ["Top 10 PB / platform fit", "Multiplies team capacity", "Saves headcount spend"],
            },
          ].map((col, i) => (
            <div key={i} className="border border-white/[0.06] rounded-lg p-7 bg-white/[0.015] flex flex-col">
              <div className="text-[10px] font-mono text-[#2F6BFF]/60 tracking-widest uppercase mb-4">{col.tag}</div>
              <div className="text-[18px] font-medium text-white mb-1">{col.heading}</div>
              <div className="text-[11px] uppercase tracking-[0.15em] text-[#2F6BFF] font-semibold mb-4">{col.role}</div>
              <div className="text-[13px] text-white/40 leading-[1.7] mb-5">{col.text}</div>
              <div className="mt-auto space-y-2 pt-4 border-t border-white/[0.05]">
                {col.proof.map((p, j) => (
                  <div key={j} className="text-[12px] text-white/30 flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-[#2F6BFF]" />
                    {p}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SlideLayout>
    ),
  },
  {
    id: 7,
    render: (
      <SlideLayout
        kicker="Total Addressable Market"
        title="A multi-trillion dollar surface — one platform."
        subtitle="Same chassis, three revenue engines. Each vertical is a category-defining opportunity on its own."
      >
        <div className="grid grid-cols-3 gap-8 mt-6">
          {[
            ["$4.5T", "Wealth Advisors", "~16,500 SEC RIAs / ~30,000+ RIA firms. SaaS seats + intelligence — direct subscription model."],
            ["$13T", "Funds & Managers", "10,000+ alt managers seeking distribution edge — enterprise contracts."],
            ["$30T+", "PB / Platform Reach", "Partnership economics across prime brokerage and wealth platforms."],
          ].map(([value, label, desc], i) => (
            <div key={i}>
              <div className="text-[64px] font-light text-white tracking-tight leading-none">{value}</div>
              <div className="mt-3 text-[12px] uppercase tracking-[0.15em] text-[#2F6BFF] font-semibold">{label}</div>
              <div className="mt-3 text-[13px] text-white/30 leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-8 border-t border-white/[0.06] grid grid-cols-2 gap-10">
          <div>
            <div className="w-8 h-[2px] bg-[#2F6BFF] mb-4" />
            <div className="text-[15px] font-medium text-white mb-2">Same chassis, compounding data</div>
            <div className="text-[13px] text-white/35 leading-[1.7]">
              Every vertical strengthens the others. Advisor behavior informs fund distribution. Fund flows inform PB intelligence. Signal quality compounds across the network.
            </div>
          </div>
          <div>
            <div className="w-8 h-[2px] bg-[#2F6BFF] mb-4" />
            <div className="text-[15px] font-medium text-white mb-2">Primary or SPI</div>
            <div className="text-[13px] text-white/35 leading-[1.7]">
              Deploy as the system of record, or operate as the intelligence layer alongside an existing CRM. Flexible go-to-market across every vertical.
            </div>
          </div>
        </div>
      </SlideLayout>
    ),
  },
  {
    id: 8,
    render: (
      <SlideLayout
        kicker="Enterprise Deployment — Phase I"
        title="Pass the test. Scale the chassis."
        subtitle="Vendor-approved landing inside the platform partner. With engineering resourcing, this runs in parallel with Phase II estate embedding."
      >
        <div className="grid grid-cols-3 gap-6 mt-4">
          {[
            ["Security & Compliance", "SOC 2 Type II, SIG, annual pentest, 7-year audit retention, field-level encryption for MNPI, immutable logs."],
            ["Identity & Access", "SAML 2.0 / OIDC SSO via Okta, Azure AD, Ping. SCIM provisioning. IdP-enforced MFA. Group-to-role JIT mapping."],
            ["Database & Scale", "Postgres read replicas, monthly partitioning on event tables, PITR backups, RTO < 4h / RPO < 15min."],
            ["Multi-Tenancy", "Tenant-scoped RLS with tenant_id on every table. One desk, one region, or the whole firm — same chassis."],
            ["Integrations (read)", "Mirror Salesforce FSC, ingest positions from Snowflake / Databricks via service accounts. WAF + HMAC on webhooks."],
            ["Observability", "Logs to Datadog or Splunk, 99.9% SLA, synthetic checks, public status page, on-call rotation."],
          ].map(([title, desc], i) => (
            <div key={i} className="border border-white/[0.06] rounded-lg p-6 bg-white/[0.015]">
              <div className="text-[14px] font-medium text-white mb-2">{title}</div>
              <div className="text-[12px] text-white/35 leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>
        <div className="mt-10 pt-6 border-t border-white/[0.06] flex items-center gap-10">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#2F6BFF] font-semibold">Investment</div>
            <div className="text-[20px] font-light text-white mt-1">$0.5 – 1.5M</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#2F6BFF] font-semibold">Timeline</div>
            <div className="text-[20px] font-light text-white mt-1">3 – 6 months</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#2F6BFF] font-semibold">Outcome</div>
            <div className="text-[20px] font-light text-white mt-1">One desk live, vendor-approved</div>
          </div>
        </div>
        <div className="mt-4 text-[12px] text-white/30">
          Parallel track with Phase II when partner engineering is resourced; otherwise sequential.
        </div>
      </SlideLayout>
    ),
  },
  {
    id: 9,
    render: (
      <SlideLayout
        kicker="Enterprise Deployment — Phase II"
        title="Embedded in the estate."
        subtitle="The platform partner provides engineering support and is the first production tenant. SIGNAL hardens as the first use case — then rolls out as multi-tenant SaaS."
      >
        <div className="grid grid-cols-2 gap-8 mt-4">
          <div className="space-y-5">
            {[
              ["VPC / Self-Hosted", "Aurora Postgres + EKS-hosted services in the firm's cloud tenant. Air-gapped option available."],
              ["Data Mesh", "Bidirectional Salesforce sync. NAV and positions from Eagle, Geneva, or BNY. KYC-gated contacts."],
              ["Analytics Plane", "CQRS split — Postgres for writes, Snowflake or Databricks for analytics via Debezium + Kafka CDC."],
              ["Specialized Stores", "TimescaleDB for engagement series. Neo4j / Neptune for the warm-intro graph as a real product."],
            ].map(([label, desc], i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-[5px] h-[5px] rounded-full bg-[#2F6BFF] mt-[9px] shrink-0" />
                <div>
                  <div className="text-[14px] font-medium text-white">{label}</div>
                  <div className="text-[13px] text-white/35 leading-relaxed mt-1">{desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-5">
            {[
              ["Internal AI Gateway", "Swap the hosted AI gateway for the firm's LLM platform (GS AI, JPM LLM Suite, MS AskResearchGPT). PII redaction at the edge."],
              ["Compliance Surveillance", "Every outbound email and shared collateral mirrored to Smarsh / Global Relay / Bloomberg Vault for 17a-4 + MiFID II."],
              ["Information Barriers", "Chinese-wall enforcement at the RLS layer between IBD-adjacent desks and prime sales. Entitlements via central service."],
              ["Licensed Data In", "Replace Apollo / Apify with FactSet, S&P CapIQ, Preqin, Pitchbook, Discovery Data ADV feed. Cleaner, richer, compliant."],
            ].map(([label, desc], i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-[5px] h-[5px] rounded-full bg-[#2F6BFF] mt-[9px] shrink-0" />
                <div>
                  <div className="text-[14px] font-medium text-white">{label}</div>
                  <div className="text-[13px] text-white/35 leading-relaxed mt-1">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-white/[0.06] flex items-center gap-10">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#2F6BFF] font-semibold">Investment</div>
            <div className="text-[20px] font-light text-white mt-1">$1 – 3M</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#2F6BFF] font-semibold">Timeline</div>
            <div className="text-[20px] font-light text-white mt-1">9 – 12 months</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#2F6BFF] font-semibold">Scale</div>
            <div className="text-[20px] font-light text-white mt-1">First tenant · SaaS-ready chassis</div>
          </div>
        </div>
        <div className="mt-4 text-[12px] text-white/30">
          Can run concurrent with Phase I if the partner engineering team is resourced.
        </div>
      </SlideLayout>
    ),
  },

  {
    id: 10,
    render: (
      <SlideLayout kicker="Business Model" title="SaaS subscription with network effects.">

        <div className="grid grid-cols-2 gap-10 mt-6">
          <div>
            <div className="w-8 h-[2px] bg-[#2F6BFF] mb-5" />
            <div className="text-[16px] font-medium text-white mb-3">Tiered Pricing</div>
            <div className="text-[14px] text-white/35 leading-[1.7] mb-5">
              Subscription-based access starting at $299/mo per advisor seat with full platform access. Pricing scales with intelligence volume and team size.
            </div>
            <div className="space-y-2">
              {["Starter — CRM + Basic Intelligence", "Pro — Full Intelligence + Prospecting", "Enterprise — Custom integrations + API access"].map((t, i) => (
                <div key={i} className="text-[12px] text-white/25 pl-4 border-l border-white/[0.06]">{t}</div>
              ))}
            </div>
          </div>
          <div>
            <div className="w-8 h-[2px] bg-[#2F6BFF] mb-5" />
            <div className="text-[16px] font-medium text-white mb-3">Network Effects</div>
            <div className="text-[14px] text-white/35 leading-[1.7]">
              As more advisors and managers join, signal quality improves through expanded data coverage and behavioral pattern recognition. Proprietary data advantage compounds over time.
            </div>
          </div>
        </div>
      </SlideLayout>
    ),
  },
  {
    id: 11,
    render: (
      <SlideLayout kicker="Timing" title="Why now.">
        <div className="space-y-8 mt-6 max-w-[820px]">
          {[
            ["AI Maturity", "Advanced language models and agent frameworks enable sophisticated signal detection and pattern recognition at scale."],
            ["Data Availability", "Public filings, digital footprints, and behavioral signals create unprecedented visibility into institutional activity."],
            ["Market Demand", "Advisors, allocators, and platforms actively seeking intelligence tools to deepen relationships and capture share."],
            ["Wealth Transfer", "$84T intergenerational wealth transfer creating massive opportunity for institutions that can identify and capture flows."],
          ].map(([label, text], i) => (
            <div key={i} className="flex items-start gap-5">
              <div className="w-[5px] h-[5px] rounded-full bg-[#2F6BFF] mt-[9px] shrink-0" />
              <div>
                <span className="text-[15px] font-medium text-white">{label}</span>
                <span className="text-[15px] text-white/35 ml-2">{text}</span>
              </div>
            </div>
          ))}
        </div>
      </SlideLayout>
    ),
  },
  {
    id: 12,
    render: (
      <SlideLayout
        kicker="The Expansion Thesis"
        title="From CRM entry-point to trusted tech partner."
        subtitle="Distribution is the wedge. Agentic services across the firm become the relationship."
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
            { step: "01", label: "Enter", title: "CRM + fund distribution", body: "We earn the seat by replacing the disconnected stack — prospecting, outreach, pipeline, compliance — and putting allocators in front of advisors." },
            { step: "02", label: "Embed", title: "Daily workflow becomes SIGNAL", body: "Every interaction, decision and document flows through one system that learns the firm's voice, clients and process." },
            { step: "03", label: "Expand", title: "Agentic services across the firm", body: "Once trusted with growth, we extend into ops, compliance, client service, research and marketing — the firm's agentic OS." },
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
              { Icon: Shield, label: "Compliance Agent", body: "Oversight & audit-ready drafts" },
              { Icon: Users, label: "Client Service Agent", body: "Reviews & relationship memory" },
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
  {
    id: 13,
    render: (
      <div className="flex flex-col items-center justify-center h-full relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_45%,rgba(47,107,255,0.06),transparent)]" />
        <SignalMark size={64} />
        <h1 className="mt-8 text-[64px] font-light tracking-[-0.03em] text-white leading-none">
          SIGNAL
        </h1>
        <div className="mt-5 flex items-center gap-4 text-[13px] tracking-[0.35em] uppercase text-white/30 font-medium">
          <span>Detect</span>
          <span className="w-1 h-1 rounded-full bg-[#2F6BFF]" />
          <span>Connect</span>
          <span className="w-1 h-1 rounded-full bg-[#2F6BFF]" />
          <span>Convert</span>
        </div>
        <p className="mt-10 text-[26px] font-light text-white/80 tracking-wide">
          Intelligence That Grows Your Business.
        </p>
      </div>
    ),
  },
];

// ── Signal waveform mark ────────────────────
function SignalMark({ size = 48 }: { size?: number }) {
  const s = size / 64;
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

// ── Slide layout wrapper ────────────────────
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
      <h2 className="text-[38px] font-light text-white tracking-[-0.02em] leading-[1.15] max-w-[800px]">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[15px] text-white/30 mt-3 max-w-[700px] leading-relaxed">{subtitle}</p>
      )}
      <div className="flex-1 mt-8">{children}</div>
    </div>
  );
}

// ── Main presentation component ─────────────
export default function Deck() {
  const [current, setCurrent] = useState(0);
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

  const handleDownloadPDF = useCallback(async () => {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);

    const printContainer = document.querySelector(".deck-print") as HTMLElement;
    if (!printContainer) return;

    // Temporarily make print container visible off-screen for capture
    const originalDisplay = printContainer.style.display;
    const originalPosition = printContainer.style.position;
    const originalLeft = printContainer.style.left;
    const originalTop = printContainer.style.top;
    printContainer.style.display = "block";
    printContainer.style.position = "fixed";
    printContainer.style.left = "-9999px";
    printContainer.style.top = "-9999px";

    const slidesEl = printContainer.querySelectorAll(".deck-print-slide");
    const pdf = new jsPDF("landscape", "px", [1920, 1080]);

    for (let i = 0; i < slidesEl.length; i++) {
      const slide = slidesEl[i] as HTMLElement;
      const canvas = await html2canvas(slide, {
        scale: 2,
        backgroundColor: "#0A0E17",
        width: 1920,
        height: 1080,
        useCORS: true,
      });
      const imgData = canvas.toDataURL("image/jpeg", 0.92);
      if (i > 0) pdf.addPage([1920, 1080], "landscape");
      pdf.addImage(imgData, "JPEG", 0, 0, 1920, 1080);
    }

    // Restore original styles
    printContainer.style.display = originalDisplay;
    printContainer.style.position = originalPosition;
    printContainer.style.left = originalLeft;
    printContainer.style.top = originalTop;

    pdf.save("SIGNAL-Investor-Deck.pdf");
  }, []);

  // Keyboard navigation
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

  // Fullscreen API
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

  // Scale slide to fit container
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
    <>
      <style>{`
        @media print {
          @page { size: 1920px 1080px; margin: 0; }
          html, body { background: #0A0E17 !important; margin: 0 !important; padding: 0 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .deck-screen { display: none !important; }
          .deck-print { display: block !important; }
          .deck-print-slide { width: 1920px; height: 1080px; page-break-after: always; break-after: page; position: relative; overflow: hidden; background: #0A0E17; }
          .deck-print-slide:last-child { page-break-after: auto; }
        }
        @media screen { .deck-print { display: none; } }
      `}</style>
      <div
        ref={containerRef}
        className={`deck-screen w-screen h-screen bg-[#070B12] overflow-hidden relative select-none`}
        style={{ cursor: "none" }}
        onMouseMove={(e) => {
          (e.currentTarget as HTMLDivElement).style.cursor = "default";
          clearTimeout((window as any).__cursorTimeout);
          (window as any).__cursorTimeout = setTimeout(() => {
            if (containerRef.current) containerRef.current.style.cursor = "none";
          }, 2500);
        }}
      >
      {/* Slide canvas */}
      <div
        className="absolute left-1/2 top-1/2 origin-center transition-transform duration-300"
        style={{
          width: 1920,
          height: 1080,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
      >
        {/* Slide content */}
        <div
          className="w-full h-full bg-[#0A0E17] relative overflow-hidden"
        >
          {/* Subtle grain overlay */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
          }} />

          {/* Slide number */}
          <div className="absolute bottom-[40px] right-[56px] text-[11px] font-mono text-white/15 tracking-widest z-10">
            {String(slides[displayed].id).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </div>

          {/* Thin accent line top */}
          <div className="absolute top-0 left-[100px] right-[100px] h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />

          {/* Animated slide content */}
          <div
            key={displayed}
            className="w-full h-full"
            style={{
              opacity: phase === "out" ? 0 : 1,
              transform: phase === "out"
                ? `translateY(${direction * -18}px)`
                : phase === "in"
                ? "translateY(0)"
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

      {/* Navigation controls — auto-hide */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 opacity-0 hover:opacity-100 transition-opacity duration-500"
        style={{ opacity: undefined }}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}
      >
        <div className="flex items-center gap-3 bg-white/[0.04] backdrop-blur-xl border border-white/[0.06] rounded-full px-5 py-2.5">
          <button
            onClick={() => navigate(-1)}
            disabled={current === 0}
            className="text-white/50 hover:text-white disabled:opacity-20 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Progress dots */}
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
            onClick={() => setFullscreen((f) => !f)}
            className="text-white/40 hover:text-white transition-colors"
            title="Fullscreen (F)"
          >
            {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => window.print()}
            className="text-white/40 hover:text-white transition-colors"
            title="Print"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleDownloadPDF}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#2F6BFF] hover:bg-[#2F6BFF]/90 text-white text-[11px] font-medium transition-colors"
            title="Download PDF"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Click zones for navigation */}
      <div
        className="absolute left-0 top-0 w-1/3 h-full cursor-w-resize z-10"
        onClick={() => navigate(-1)}
      />
      <div
        className="absolute right-0 top-0 w-1/3 h-full cursor-e-resize z-10"
        onClick={() => navigate(1)}
      />
    </div>

    {/* Print-only: render every slide unscaled, one per page */}
    <div className="deck-print">
      {slides.map((s) => (
        <div key={s.id} className="deck-print-slide">
          {s.render}
        </div>
      ))}
    </div>
    </>
  );
}
