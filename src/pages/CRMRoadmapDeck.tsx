import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Printer } from "lucide-react";

const objectives = [
  {
    title: "Independent Infrastructure",
    body: "Firm-owned stack on Vercel/Render + Supabase. Removes all third-party hosted-platform runtime dependencies and consolidates ownership of code, data, and keys.",
  },
  {
    title: "Institutional Security",
    body: "SSO/SCIM, Row-Level Security at the DB layer, MFA for admins, and immutable audit logging across all sensitive records.",
  },
  {
    title: "Regulatory Readiness",
    body: "Supervised communications flag on every outbound platform email; PII encrypted at rest; data classification enforced by role.",
  },
];

const phases = [
  { n: "01", name: "Core Decoupling", when: "Weeks 1–2", body: "GitHub sync; bypass hosted AI gateway; transfer Supabase project ownership." },
  { n: "02", name: "Independent Deploy", when: "Weeks 3–4", body: "CI/CD pipeline (Vercel/Render); staging environment; integration validation." },
  { n: "03", name: "Pilot Readiness", when: "Weeks 5–8", body: "SSO enablement; final security review; internal soft-launch." },
  { n: "04", name: "Partner Incubation", when: "Post-Pilot", body: "Single-tenant evaluation; SCIM provisioning; formal vendor documentation." },
];

const stack = [
  { c: "Frontend", s: "React + Vite (TypeScript) — Vercel/Render" },
  { c: "Backend / DB", s: "Firm-owned Supabase (Postgres) + Edge Functions" },
  { c: "AI Integration", s: "Direct OpenAI API (GPT-4o) — no gateway proxy" },
  { c: "Auth & Identity", s: "Supabase Auth + SSO (SAML 2.0 / OIDC)" },
  { c: "External APIs", s: "SendGrid (Email) · Apollo (Enrichment) · Apify (Research)" },
];

const entities = ["contacts", "organizations", "deals", "activities", "users", "diligence_reports", "audit_log"];
const endpoints = [
  { p: "/ai/contact-summary", d: "Single-record briefing on a contact." },
  { p: "/ai/draft-outreach", d: "Personalized first-touch email body." },
  { p: "/ai/campaign-copy", d: "Subject + body + CTA variants for a campaign." },
  { p: "/ai/score-contact", d: "Priority score written to contacts.priority." },
  { p: "/ai/activity-summary", d: "Pinned summary of a contact's activity feed." },
  { p: "/ai/build-segment", d: "Natural-language → filter object translation." },
];

const security = [
  { k: "Data Classification", v: "PII (Email/Phone) encrypted at rest; sensitive deals data role-gated and audit-logged." },
  { k: "Access Control", v: "Supabase RLS enforced at DB layer; SAML 2.0 / OIDC for partner pilot; MFA for admins." },
  { k: "Audit Logging", v: "Immutable append-only log; captures all CRUD and view actions on sensitive records." },
  { k: "Communications", v: "Supervised communications flag (is_supervised = TRUE) on all outbound platform email." },
];

const weeks = [
  { w: "W1", focus: "Foundation & platform migration", h: 24 },
  { w: "W2", focus: "Database schema & auth", h: 30 },
  { w: "W3", focus: "Pipeline board & deal detail UI", h: 29 },
  { w: "W4", focus: "Contacts, orgs & Apollo", h: 25 },
  { w: "W5", focus: "AI endpoints — batch 1", h: 26 },
  { w: "W6", focus: "AI endpoints — batch 2 + scoring", h: 25 },
  { w: "W7", focus: "SendGrid, campaigns & Google", h: 25 },
  { w: "W8", focus: "Admin panel, SSO & webhooks", h: 26 },
  { w: "W9", focus: "Dashboard & QA", h: 25 },
  { w: "W10", focus: "Pilot hardening", h: 22 },
];

const openItems = [
  "Confirm deployment target: Vercel vs. Render vs. self-hosted.",
  "Confirm SSO provider for pilot: Google Workspace OIDC vs. SAML 2.0.",
  "Confirm Apify inclusion in pilot scope (data policy review).",
  "GitHub repo access granted and secrets delivered via Vault / Doppler.",
];

const additions = [
  "Data migration & cutover plan — export from current Supabase to firm-owned instance with row counts and reconciliation.",
  "DR / backup posture — PITR window, off-region backups, restore drill cadence.",
  "Pilot uptime SLA target — 99.5% vs 99.9% drives monitoring + on-call investment.",
  "Replace gateway observability — direct OpenAI calls lose the hosted gateway's request logging; pair with Sentry + OpenAI usage dashboards.",
];

const SectionLabel = ({ left, right }: { left: string; right: string }) => (
  <div className="flex items-end justify-between border-b border-primary/15 pb-2 mb-6">
    <div className="text-[11px] font-semibold tracking-[0.22em] uppercase text-primary">{left}</div>
    <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-muted-foreground">{right}</div>
  </div>
);

const serif = { fontFamily: "Georgia, 'Times New Roman', serif" } as const;

const CRMRoadmapDeck = () => {
  useEffect(() => {
    document.title = "CRM Platform Roadmap · v1.0 | Signl";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "CRM Platform Production Migration — 10-week roadmap covering decoupling, schema, AI endpoints, SSO, and pilot hardening.");
  }, []);

  const totalHours = weeks.reduce((s, w) => s + w.h, 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card print:hidden">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/collateral">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Collateral
            </Link>
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print / Save PDF
          </Button>
        </div>
      </div>

      <div className="bg-muted/40 py-8 print:py-0 print:bg-white">
        <article className="mx-auto bg-[hsl(220_14%_97%)] shadow-lg print:shadow-none" style={{ maxWidth: "1100px" }}>
          {/* Header */}
          <header className="bg-primary text-primary-foreground px-12 pt-10 pb-12">
            <div className="flex items-start justify-between">
              <div className="text-[11px] font-semibold tracking-[0.28em] uppercase text-primary-foreground/70">
                Internal · Technical Requirements · v1.0
              </div>
              <div className="flex items-center gap-3 text-right">
                <div className="h-8 w-8 rounded-full border border-primary-foreground/50 flex items-center justify-center text-[10px]">◎</div>
                <div className="text-[10px] font-semibold tracking-[0.22em] uppercase leading-tight">Signl<br />Platform</div>
              </div>
            </div>
            <h1 className="mt-8 text-6xl md:text-7xl tracking-tight font-light" style={serif}>
              CRM Platform Roadmap
            </h1>
            <div className="mt-5 border-t border-primary-foreground/25 pt-3 text-[11px] font-semibold tracking-[0.28em] uppercase text-primary-foreground/80">
              Production Migration &nbsp;|&nbsp; 10-Week Plan &nbsp;|&nbsp; June 2026
            </div>
          </header>

          {/* Executive summary */}
          <section className="px-12 py-10 grid grid-cols-12 gap-8 border-b border-primary/10">
            <div className="col-span-12 md:col-span-7">
              <p className="text-2xl md:text-3xl text-foreground leading-snug font-light" style={serif}>
                Migrate the CRM to a firm-owned, institutional-grade production stack — ready for partner-hosted pilots.
              </p>
              <p className="mt-5 text-sm text-muted-foreground leading-relaxed max-w-xl">
                Full ownership of codebase and data, zero third-party gateway dependencies, and a compliance posture aligned with supervised-communications and data-classification standards.
              </p>
            </div>
            <div className="col-span-12 md:col-span-5 grid grid-cols-3 gap-3">
              {[
                { v: "10", l: "Weeks · Single Engineer", hl: false },
                { v: "257", l: "Engineering Hours · Total", hl: true },
                { v: "6–7", l: "Weeks · Two Engineers", hl: false },
              ].map((s) => (
                <div key={s.l} className={`p-4 ${s.hl ? "bg-primary text-primary-foreground" : "bg-card text-foreground border border-primary/10"}`}>
                  <div className="text-4xl font-light tracking-tight" style={serif}>{s.v}</div>
                  <div className={`mt-3 text-[9px] font-semibold tracking-[0.18em] uppercase leading-snug ${s.hl ? "text-primary-foreground/85" : "text-muted-foreground"}`}>{s.l}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Strategic objectives */}
          <section className="px-12 py-10">
            <SectionLabel left="Strategic Objectives" right="Why This Migration" />
            <div className="grid grid-cols-3 gap-8">
              {objectives.map((o) => (
                <div key={o.title}>
                  <div className="h-2 w-2 rounded-full bg-[hsl(var(--signal))] mb-4" />
                  <div className="text-xl font-light text-foreground" style={{ ...serif, fontStyle: "italic" }}>{o.title}</div>
                  <p className="text-xs text-foreground/85 mt-3 leading-relaxed">{o.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Deployment phases */}
          <section className="px-12 py-10">
            <SectionLabel left="Deployment Roadmap" right="Four Phases" />
            <div className="grid grid-cols-4 gap-6 relative">
              <div className="absolute top-2 left-2 right-2 h-px bg-primary/20" />
              {phases.map((p) => (
                <div key={p.n} className="relative">
                  <div className="h-2 w-2 rounded-full bg-[hsl(var(--signal))] mb-4" />
                  <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-muted-foreground">{p.n}</div>
                  <div className="mt-1 text-xl font-light text-foreground" style={serif}>{p.name}</div>
                  <div className="text-[10px] font-semibold tracking-[0.18em] uppercase text-primary mt-1">{p.when}</div>
                  <p className="text-xs text-foreground/85 mt-3 leading-relaxed">{p.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Architecture */}
          <section className="px-12 py-10">
            <SectionLabel left="Technical Architecture" right="Production Stack" />
            <div className="divide-y divide-primary/10 border-y border-primary/10">
              {stack.map((row) => (
                <div key={row.c} className="grid grid-cols-12 gap-6 py-4">
                  <div className="col-span-4 text-[10px] font-semibold tracking-[0.22em] uppercase text-primary">{row.c}</div>
                  <div className="col-span-8 text-sm text-foreground/90">{row.s}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Schema + endpoints */}
          <section className="px-12 py-10">
            <SectionLabel left="Schema & AI Endpoints" right="Core Surface Area" />
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-12 md:col-span-4">
                <div className="text-sm italic text-muted-foreground mb-4" style={serif}>Core entities</div>
                <ul className="space-y-2">
                  {entities.map((e) => (
                    <li key={e} className="text-sm font-mono text-foreground/90 border-l-2 border-primary/30 pl-3">{e}</li>
                  ))}
                </ul>
              </div>
              <div className="col-span-12 md:col-span-8">
                <div className="text-sm italic text-muted-foreground mb-4" style={serif}>AI endpoints</div>
                <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                  {endpoints.map((e) => (
                    <div key={e.p}>
                      <div className="text-xs font-mono text-primary">{e.p}</div>
                      <p className="text-xs text-foreground/85 mt-1 leading-relaxed">{e.d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Security */}
          <section className="px-12 py-10">
            <SectionLabel left="Risk, Security & Compliance" right="Four Pillars" />
            <div className="grid grid-cols-2 gap-x-10 gap-y-6">
              {security.map((s) => (
                <div key={s.k}>
                  <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-primary">{s.k}</div>
                  <p className="text-sm text-foreground/90 mt-2 leading-relaxed">{s.v}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Timeline */}
          <section className="px-12 py-10">
            <SectionLabel left="10-Week Timeline" right={`${totalHours} hrs · Single Engineer`} />
            <div className="divide-y divide-primary/10 border-y border-primary/10">
              {weeks.map((w) => (
                <div key={w.w} className="grid grid-cols-12 gap-6 py-3 items-baseline">
                  <div className="col-span-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-primary">{w.w}</div>
                  <div className="col-span-8 text-sm text-foreground/90">{w.focus}</div>
                  <div className="col-span-2 text-right text-sm font-light text-foreground" style={serif}>{w.h} hrs</div>
                </div>
              ))}
              <div className="grid grid-cols-12 gap-6 py-3 items-baseline bg-primary/5">
                <div className="col-span-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-primary">Total</div>
                <div className="col-span-8 text-sm font-semibold text-foreground">Single-engineer plan</div>
                <div className="col-span-2 text-right text-lg font-light text-foreground" style={serif}>{totalHours} hrs</div>
              </div>
            </div>
          </section>

          {/* Two-engineer */}
          <section className="px-12 py-10 grid grid-cols-12 gap-8">
            <div className="col-span-12 md:col-span-8">
              <SectionLabel left="Two-Engineer Acceleration" right="Calendar Compression" />
              <p className="text-sm text-foreground/90 leading-relaxed">
                Splitting along role boundaries — Engineer 1 owns full-stack product (Weeks 1–4 scope continuously); Engineer 2 onboards Week 3 and owns all AI, SendGrid, Google Workspace, and webhook scope.
              </p>
              <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                Parallel execution compresses delivery from <strong className="text-foreground">10 weeks → 6–7 weeks</strong>. Combined hours remain ~260–280; two engineers buys calendar time, not reduced scope.
              </p>
            </div>
            <aside className="col-span-12 md:col-span-4 bg-primary text-primary-foreground p-5">
              <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-primary-foreground/70">Compression</div>
              <div className="mt-4 text-3xl font-light leading-tight" style={serif}>10 wks → 6–7 wks</div>
              <p className="text-xs text-primary-foreground/85 mt-4 leading-relaxed">
                Engineer 2 begins AI endpoint work in Week 3 while Engineer 1 continues UI and data layer.
              </p>
            </aside>
          </section>

          {/* Open items + additions */}
          <section className="px-12 py-10">
            <SectionLabel left="Open Items & Additions" right="Decision Critical Path" />
            <div className="grid grid-cols-12 gap-10">
              <div className="col-span-12 md:col-span-6">
                <div className="text-sm italic text-muted-foreground mb-4" style={serif}>From the TRD</div>
                <ul className="space-y-3">
                  {openItems.map((i) => (
                    <li key={i} className="flex gap-3 text-sm text-foreground/90 leading-relaxed">
                      <span className="mt-1 h-3 w-3 border border-primary/50 flex-shrink-0" />
                      <span>{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-span-12 md:col-span-6">
                <div className="text-sm italic text-muted-foreground mb-4" style={serif}>Suggested additions</div>
                <ul className="space-y-3">
                  {additions.map((i) => (
                    <li key={i} className="flex gap-3 text-sm text-foreground/90 leading-relaxed">
                      <span className="mt-1 h-3 w-3 bg-[hsl(var(--signal))] flex-shrink-0" />
                      <span>{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Next steps */}
          <section className="px-12 py-10">
            <SectionLabel left="Next Steps" right="Recommended Path" />
            <div className="grid grid-cols-3 gap-8">
              {[
                { n: "1", t: "Resolve open items", b: "Lock deployment target, SSO provider, and Apify scope this week so Week 1 can start clean." },
                { n: "2", t: "Stand up firm Supabase + GitHub", b: "Transfer ownership, mint secrets, and validate CI/CD against a staging Vercel/Render target." },
                { n: "3", t: "Two-engineer track for pilot date", b: "If a partner pilot window is < 8 weeks out, commit to the two-engineer split before Week 3." },
              ].map((n) => (
                <div key={n.n}>
                  <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-primary">Step {n.n}</div>
                  <div className="mt-2 text-xl font-light text-foreground" style={serif}>{n.t}</div>
                  <p className="text-xs text-foreground/85 mt-3 leading-relaxed">{n.b}</p>
                </div>
              ))}
            </div>
          </section>

          <footer className="px-12 pt-6 pb-10 border-t border-primary/10">
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Internal planning document.</strong> Hour estimates assume an experienced senior engineer with the existing stack (React, Supabase, OpenAI). Junior engineers add 30–50% to each estimate. Discovery blockers — missing credentials, unclear requirements, third-party API issues — are not included. Timelines are revised on resolution of the open items above.
            </p>
          </footer>
        </article>
      </div>
    </div>
  );
};

export default CRMRoadmapDeck;
