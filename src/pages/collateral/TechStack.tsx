import { Download, ArrowRight, AlertTriangle, ShieldCheck, Lock, Activity, GitBranch, Database, Cloud, Bot, Mail, Search, Globe, Sparkles, Layers, Webhook, Boxes } from "lucide-react";
import { Button } from "@/components/ui/button";
import kpcLogo from "@/assets/signl-logo-primary.svg";

type Tone = "risk" | "owned";

interface Row {
  tag: string;
  title: string;
  detail: string;
  icon: React.ElementType;
}

const currentRows: Row[] = [
  { tag: "MANAGED HOST", title: "User / Browser", detail: "React + Vite (TypeScript) · managed platform–hosted", icon: Globe },
  { tag: "DEPENDENCY", title: "managed platform AI Gateway", detail: "Hosting + AI routing — NOT firm-owned · Single point of failure", icon: Cloud },
  { tag: "NOT OWNED", title: "Supabase / Postgres", detail: "Linked to managed platform account · Not firm-controlled · No env separation", icon: Database },
  { tag: "INCOMPLETE", title: "Supabase Auth / Edge Functions", detail: "No RLS · No MFA · No audit log · No role enforcement", icon: Lock },
  { tag: "WORKS TODAY", title: "SendGrid", detail: "Working · Firm key", icon: Mail },
  { tag: "WORKS TODAY", title: "Apollo API", detail: "Working · Basic enrichment", icon: Search },
  { tag: "NOT FIRM KEY", title: "OpenAI (via managed platform Gateway)", detail: "AI calls routed through managed platform · Not firm API key · No logging", icon: Bot },
  { tag: "MISSING", title: "No CI/CD · No Monitoring · No SSO · No Audit Log", detail: "Manual managed platform deploy · No Sentry · No webhook bus · No recordkeeping", icon: AlertTriangle },
];

const completedRows: Row[] = [
  { tag: "FIRM OWNED", title: "User / Browser — Ask SGNL Interface", detail: "React + Vite (TypeScript) · Custom domain · SSO / OIDC · MFA", icon: Globe },
  { tag: "INDEPENDENT", title: "GitHub Actions → Vercel / Render", detail: "CI/CD pipeline · Secrets via Vault / Doppler · Per-env config", icon: GitBranch },
  { tag: "3 ENVS", title: "Supabase / Postgres (Firm-Owned) + Realtime", detail: "dev · staging · production · RLS on all tables · Audit log trigger · pgvector (RAG Phase 2)", icon: Database },
  { tag: "HARDENED", title: "Supabase Auth + Edge Functions", detail: "SSO/OIDC · MFA enforced · RBAC (4 roles) · Immutable audit log · PII encryption", icon: ShieldCheck },
  { tag: "CORE", title: "Core Integrations (always-on)", detail: "SendGrid (out · 4 templates) · Apollo (in · rate-limited) · FinTRX (in · family-office & RIA intel) · Shovels (in · wealth-tier signal) · Google WS (Sheets / Drive / Calendar) · Supabase Realtime (live pipeline · Kanban)", icon: Boxes },
  { tag: "PHASED", title: "Extended Integrations (gated)", detail: "Apify (in · web research · post-review) · Webhook Bus (out · HMAC-signed outbound events) · OpenAI Embeddings (pgvector / RAG · Phase 2)", icon: Webhook },
  { tag: "MULTI-MODEL", title: "OpenAI + Anthropic (Firm-Owned Keys — Direct)", detail: "GPT for structured extraction & scoring · Claude for long-context research & drafting · Per-task model routing · Automatic fallback", icon: Bot },
  { tag: "AGENT LAYER", title: "MCP — Model Context Protocol (Anthropic)", detail: "Exposes Supabase / enrichment / outreach / search as MCP tools · Claude orchestrates multi-step · Entitlements enforced at tool boundary · Every tool call audit-logged", icon: Layers },
  { tag: "PILOT READY", title: "Sentry · Admin Panel · Subprocessor Register · 17a-4 Audit Archive", detail: "Error monitoring · Full audit export · AI action logging · Pilot-ready", icon: Activity },
];

const mcpTools = ["query_contacts", "enrich_contact", "draft_outreach", "search_signals", "log_activity", "score_contact"];

function StackColumn({
  label,
  heading,
  tone,
  rows,
}: {
  label: string;
  heading: string;
  tone: Tone;
  rows: Row[];
}) {
  const isRisk = tone === "risk";
  const headerBg = isRisk
    ? "bg-slate-800 text-slate-100 border-slate-700"
    : "text-white border-transparent";
  const headerStyle = isRisk
    ? undefined
    : { background: "linear-gradient(135deg, #0f1729 0%, #1B2C50 55%, #2a5a8a 100%)" };
  const cardBase = "rounded-xl border p-5 transition-all";
  const cardTone = isRisk
    ? "bg-[#2a1410] border-[#5a2418] text-amber-50 hover:border-[#7a3422]"
    : "bg-[#0e2a32] border-[#1c4a55] text-cyan-50 hover:border-[#2c6a78]";
  const tagTone = isRisk
    ? "bg-amber-600/90 text-amber-50"
    : "bg-emerald-500/90 text-emerald-50";
  const titleTone = isRisk ? "text-amber-100" : "text-cyan-100";
  const detailTone = isRisk ? "text-amber-200/75" : "text-cyan-200/75";
  const iconTone = isRisk ? "text-amber-300/80" : "text-cyan-300/80";
  const arrowTone = isRisk ? "text-amber-700/40" : "text-cyan-700/40";

  return (
    <div className="flex flex-col">
      <div
        className={`rounded-xl border px-5 py-3 mb-4 ${headerBg}`}
        style={headerStyle}
      >
        <div className="text-[10px] uppercase tracking-[0.2em] opacity-70">{label}</div>
        <div className="text-base font-semibold tracking-tight">{heading}</div>
      </div>

      <div className="space-y-3">
        {rows.map((row, i) => {
          const Icon = row.icon;
          const isMcp = !isRisk && row.tag === "AGENT LAYER";
          const mcpCardTone = "bg-[#1a1430] border-[#3a2a5a] text-violet-50 hover:border-[#5a3a8a]";
          const mcpTagTone = "bg-violet-500/90 text-violet-50";
          const mcpTitleTone = "text-violet-100";
          const mcpDetailTone = "text-violet-200/75";
          const mcpIconTone = "text-violet-300/80";
          return (
            <div key={i}>
              <div className={`${cardBase} ${isMcp ? mcpCardTone : cardTone}`}>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isMcp ? mcpIconTone : iconTone}`} strokeWidth={1.75} />
                    <div className={`text-[13px] font-semibold tracking-tight ${isMcp ? mcpTitleTone : titleTone}`}>
                      {row.title}
                    </div>
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${isMcp ? mcpTagTone : tagTone} shrink-0`}>
                    {row.tag}
                  </span>
                </div>
                <p className={`text-[11px] leading-relaxed ${isMcp ? mcpDetailTone : detailTone}`}>{row.detail}</p>
              </div>
              {i < rows.length - 1 && (
                <div className="flex justify-center py-1">
                  <ArrowRight className={`w-3.5 h-3.5 rotate-90 ${arrowTone}`} strokeWidth={2} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function TechStack() {
  const handleExportPDF = () => window.print();

  return (
    <div className="min-h-screen bg-slate-50 print:bg-white">
      {/* Top bar */}
      <div className="print:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={kpcLogo} alt="Signl IR" className="h-10 object-contain" />
          <span className="text-sm font-semibold tracking-wide text-slate-800">Signl IR Platform</span>
          <span className="text-xs font-medium tracking-widest uppercase text-slate-400 ml-2">
            Technical Brief · v2
          </span>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-2">
          <Download className="w-3.5 h-3.5" /> Export PDF
        </Button>
      </div>

      {/* Hero */}
      <div
        className="px-6 pt-10 pb-12"
        style={{
          background: "linear-gradient(135deg, #0f1729 0%, #1B2C50 55%, #2a5a8a 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-white rounded-lg p-2">
              <img src={kpcLogo} alt="Signl IR" className="h-12 object-contain" />
            </div>
            <span className="text-lg font-bold text-white tracking-wide">Signl IR Platform</span>
          </div>
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight">
                Architecture: Current Stack vs. Completed Stack + MCP
              </h1>
              <p className="mt-3 text-base md:text-lg text-blue-200/80 max-w-3xl">
                The path from prototype to a firm-owned, institutional-grade production deployment — now with an MCP agent layer.
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs tracking-widest uppercase text-blue-300/60">June 2026 · v2</p>
              <p className="text-xs text-blue-300/60 mt-1">Prepared by Investment Operations</p>
            </div>
          </div>
        </div>
      </div>

      {/* Build metric strip */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { value: "10 Weeks", label: "Build Timeline" },
            { value: "257 hrs", label: "Engineering Effort" },
            { value: "2 Engineers", label: "Team Size" },
            { value: "Pilot Ready", label: "End State" },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <div className="text-xl md:text-2xl font-bold text-slate-900">{s.value}</div>
              <div className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Two-column comparison */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-2 gap-8 relative">
          {/* Center divider */}
          <div className="hidden md:flex absolute left-1/2 top-0 bottom-0 -translate-x-1/2 flex-col items-center pointer-events-none">
            <div className="flex-1 w-px border-l border-dashed border-slate-300" />
            <div className="my-2 text-[9px] font-bold uppercase tracking-[0.25em] text-slate-400 [writing-mode:vertical-rl] rotate-180">
              10-Week Build →
            </div>
            <div className="flex-1 w-px border-l border-dashed border-slate-300" />
          </div>

          <StackColumn
            label="Current State"
            heading="managed platform Prototype"
            tone="risk"
            rows={currentRows}
          />
          <StackColumn
            label="Completed State"
            heading="Independent Production + MCP Agent"
            tone="owned"
            rows={completedRows}
          />
        </div>

        {/* Agent Layer — MCP dedicated section */}
        <div
          className="mt-12 rounded-xl border border-violet-900/40 p-6 md:p-8 print:break-inside-avoid"
          style={{ background: "linear-gradient(135deg, #0f0a1f 0%, #1a1430 55%, #2a1f4a 100%)" }}
        >
          <div className="flex items-center gap-3 mb-2">
            <Layers className="w-5 h-5 text-violet-300" strokeWidth={1.75} />
            <h2 className="text-sm font-bold uppercase tracking-widest text-violet-100">
              Agent Layer — Model Context Protocol
            </h2>
            <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-violet-500/90 text-violet-50">
              Anthropic MCP
            </span>
          </div>
          <p className="text-[13px] leading-relaxed text-violet-200/80 max-w-4xl">
            MCP exposes Supabase, enrichment, outreach, and search as discrete tools. Claude orchestrates multi-step plans across them. Entitlements are enforced at the tool boundary and every call is audit-logged.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {mcpTools.map((t) => (
              <span
                key={t}
                className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-violet-900/40 border border-violet-700/40 text-violet-100"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="mt-6 grid md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-violet-700/30 bg-violet-950/40 p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-300" strokeWidth={1.75} />
                  <div className="text-[13px] font-semibold text-violet-100">AI — User-Triggered</div>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                  Human Init
                </span>
              </div>
              <p className="text-[11px] text-violet-200/75 leading-relaxed">
                draft-outreach · campaign-copy · contact-summary · build-segment
              </p>
            </div>
            <div className="rounded-lg border border-violet-700/30 bg-violet-950/40 p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-violet-300" strokeWidth={1.75} />
                  <div className="text-[13px] font-semibold text-violet-100">AI — Auto / Event-Triggered</div>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/90 text-amber-50">
                  Gated
                </span>
              </div>
              <p className="text-[11px] text-violet-200/75 leading-relaxed">
                score-contact on INSERT · activity-summary on log · human gate on write actions
              </p>
            </div>
          </div>
        </div>

        {/* Why this stack */}
        <div className="mt-12 rounded-xl border border-slate-200 bg-white p-6 md:p-8 print:break-inside-avoid">
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-800 mb-4">
            Why this stack
          </h2>
          <div className="grid md:grid-cols-2 gap-6 text-[12px] leading-relaxed text-slate-600">
            <div>
              <p className="mb-3">
                <strong className="text-slate-800">Speed without lock-in.</strong> React + Vite gives us a modern, maintainable frontend we can deploy anywhere. Supabase provides real-time Postgres, auth, and edge functions under a single open-source roof — but we migrate to a firm-owned project with full RLS, MFA, and audit logging.
              </p>
              <p>
                <strong className="text-slate-800">Intelligence at scale.</strong> Direct OpenAI and Anthropic keys (not routed through a third-party gateway) let us route tasks to the right model — GPT for structured extraction, Claude for long-context research — with automatic fallback and no rate-limit surprises.
              </p>
            </div>
            <div>
              <p className="mb-3">
                <strong className="text-slate-800">Agent layer with guardrails.</strong> MCP exposes Supabase, enrichment, outreach, and search as discrete tools that Claude orchestrates across multi-step plans. Entitlements are enforced at the tool boundary and every call is audit-logged — write actions remain behind a human gate.
              </p>
              <p>
                <strong className="text-slate-800">Unified pipeline.</strong> Core integrations — SendGrid, Apollo, FinTRX, Shovels, Google Workspace, and Supabase Realtime — feed a single enrichment and outreach flow. Apify, the webhook bus, and OpenAI embeddings come online in a phased, gated rollout.
              </p>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6 print:break-inside-avoid">
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-800 mb-5">
            Legend
          </h2>
          <div className="grid md:grid-cols-2 gap-x-8 gap-y-4 text-[12px]">
            <div className="flex items-start gap-3">
              <span className="inline-block w-3 h-3 rounded bg-[#5a2418] mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold text-slate-800">Risk / managed platform dependency</span>
                <p className="text-slate-500 mt-0.5">Infrastructure or keys controlled by the builder platform; migration required for full independence.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="inline-block w-3 h-3 rounded bg-[#1c4a55] mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold text-slate-800">Firm-owned, independently deployed</span>
                <p className="text-slate-500 mt-0.5">Fully managed by the firm with CI/CD, secrets vaulting, and environment isolation.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="inline-block w-3 h-3 rounded bg-[#3a2a5a] mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold text-slate-800">Agent layer (MCP)</span>
                <p className="text-slate-500 mt-0.5">Claude orchestrates tools exposed via Model Context Protocol; entitlements & audit at the tool boundary.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="inline-block w-3 h-3 rounded bg-amber-500/90 mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold text-slate-800">Human gate required</span>
                <p className="text-slate-500 mt-0.5">Write actions and outbound communications require explicit human confirmation before execution.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="inline-block w-3 h-3 rounded bg-amber-600/90 mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold text-slate-800">Tag: Risk / Incomplete / Missing</span>
                <p className="text-slate-500 mt-0.5">Identifies gaps in security, ownership, or observability that must be closed before pilot.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="inline-block w-3 h-3 rounded bg-emerald-500/90 mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold text-slate-800">Tag: Hardened / Pilot Ready</span>
                <p className="text-slate-500 mt-0.5">Meets institutional standards for access control, audit, and operational resilience.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-300 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <p className="text-[10px] text-slate-400">
            © {new Date().getFullYear()} Signl IR Platform. All rights reserved.
          </p>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">
            SGNL CRM · Technical Requirements v2.0 · MCP = Model Context Protocol (Anthropic)
          </p>
        </div>
      </div>
    </div>
  );
}
