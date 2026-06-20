import React from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import sgnlLogoAsset from "@/assets/sgnl-logo-lockup.png.asset.json";

// Brand tokens (mirrors the SGNL Goldman-Sachs-inspired palette)
const C = {
  navy: "#0D1730",
  ink: "#19223A",
  paper: "#FFFFFF",
  canvas: "#F4F7FB",
  line: "#DCE4F0",
  signal: "#2F6BFF",
  signal2: "#5B8CFF",
  slate: "#5C6B88",
  slate2: "#8493AE",
  good: "#1F9E6E",
  amber: "#B7791F",
  amberBg: "#FBF4E7",
  amberLine: "#EBDDC2",
};

const FONT_DISPLAY = "'Fraunces', ui-serif, Georgia, serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace";
const FONT_BODY = "'Inter', system-ui, -apple-system, sans-serif";

type Tag = "EXPANDED" | "HARDENED" | "NEW" | "REVISED";

const tagBg: Record<Tag, string> = {
  EXPANDED: C.signal,
  HARDENED: C.good,
  NEW: C.signal,
  REVISED: C.amber,
};

interface Row {
  num: string;
  name: string;
  fn: string;
  before: React.ReactNode;
  after: React.ReactNode;
  tag: Tag;
}

const rows: Row[] = [
  {
    num: "00",
    name: "Consumers",
    fn: "Who the platform serves",
    before: <>Single tenant — your firm only · internal / demo</>,
    after: (
      <>
        <b style={{ color: C.ink, fontWeight: 600 }}>Funds · Advisors · Prime brokers</b> — entitlement-filtered views
      </>
    ),
    tag: "EXPANDED",
  },
  {
    num: "01",
    name: "Client & Delivery",
    fn: "How it ships and who signs in",
    before: (
      <>
        React + Vite · browser only · no SSO · manual deploy on a{" "}
        <b style={{ color: C.amber }}>managed platform</b>
      </>
    ),
    after: (
      <>
        <b style={{ color: C.ink, fontWeight: 600 }}>Custom domain · SSO/OIDC · MFA</b> (WorkOS) · GitHub Actions → Vercel/Render · CI/CD · per-env secrets
      </>
    ),
    tag: "HARDENED",
  },
  {
    num: "02",
    name: "Application & Auth",
    fn: "Request handling, identity, access control",
    before: <>Edge Functions · no RLS · no MFA · no audit</>,
    after: (
      <>
        Next.js API + Edge Functions ·{" "}
        <b style={{ color: C.ink, fontWeight: 600 }}>RBAC (4 roles) · MFA · immutable audit · PII encryption</b>
      </>
    ),
    tag: "HARDENED",
  },
  {
    num: "03",
    name: "Orchestration",
    fn: "Runs the long, retryable background work",
    before: <>None — short-lived functions only</>,
    after: (
      <>
        <b style={{ color: C.ink, fontWeight: 600 }}>Inngest durable jobs</b> — enrichment waterfall · ADV diff · scoring
      </>
    ),
    tag: "NEW",
  },
  {
    num: "04",
    name: "Data & Intelligence Spine",
    fn: "Stores entities, signals, and who-can-see-what",
    before: (
      <>
        Supabase on the <b style={{ color: C.amber }}>hosted account</b> · not controlled · no RLS
      </>
    ),
    after: (
      <>
        Firm-owned Supabase · dev/staging/prod · RLS · pgvector · entity model{" "}
        <b style={{ color: C.ink, fontWeight: 600 }}>+ entitlement layer (new)</b>
      </>
    ),
    tag: "HARDENED",
  },
  {
    num: "05",
    name: "Ingestion Sources",
    fn: "Where advisor & family-office data comes from",
    before: <>Apollo (basic)</>,
    after: (
      <>
        <b style={{ color: C.ink, fontWeight: 600 }}>ADV/CRD public spine</b> + Apollo · Clay · PitchBook · FINTRX (BYO-key) · Unipile / Apify
      </>
    ),
    tag: "EXPANDED",
  },
  {
    num: "06",
    name: "AI Layer",
    fn: "Summaries, drafting, scoring, NL query",
    before: (
      <>
        OpenAI via <b style={{ color: C.amber }}>hosted AI gateway</b> · not firm key
      </>
    ),
    after: (
      <>
        <b style={{ color: C.ink, fontWeight: 600 }}>Model-abstraction → Claude / OpenAI</b> · firm key · ZDR · 6 endpoints · Ask SGNL (RAG)
      </>
    ),
    tag: "HARDENED",
  },
  {
    num: "07",
    name: "Email & Workflow",
    fn: "Outreach, transactional mail, documents",
    before: <>SendGrid · mixed roles</>,
    after: (
      <>
        <b style={{ color: C.ink, fontWeight: 600 }}>Outreach via Unipile / user mailbox</b> (17a-4-captured) + transactional ESP · Google WS · DocuSign
      </>
    ),
    tag: "REVISED",
  },
  {
    num: "—",
    name: "Compliance, Security & Ops",
    fn: "Archiving, monitoring & audit across every layer",
    before: <>None — no archive · no Sentry · no audit trail</>,
    after: (
      <>
        <b style={{ color: C.ink, fontWeight: 600 }}>17a-4 WORM archive</b> · Sentry · HMAC webhooks · DR/PITR · subprocessor register · SOC 2 readiness
      </>
    ),
    tag: "NEW",
  },
];

function Wave() {
  const bars = [42, 66, 94, 54, 100, 48, 80, 60, 36];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 24 }}>
      {bars.map((h, i) => (
        <span
          key={i}
          style={{
            width: 3,
            height: `${h}%`,
            borderRadius: 1.5,
            background: `linear-gradient(180deg, ${C.signal2}, ${C.signal})`,
          }}
        />
      ))}
    </div>
  );
}

function Cell({ kind, children }: { kind: "before" | "after"; children: React.ReactNode }) {
  const isBefore = kind === "before";
  return (
    <div
      style={{
        background: C.paper,
        border: `1px solid ${C.line}`,
        borderLeft: `3px solid ${isBefore ? C.amber : C.signal}`,
        borderRadius: 9,
        padding: "11px 13px",
        fontSize: 12.5,
        color: isBefore ? C.slate : C.ink,
        position: "relative",
        lineHeight: 1.45,
      }}
    >
      {children}
    </div>
  );
}

function Tag({ tag }: { tag: Tag }) {
  return (
    <span
      style={{
        position: "absolute",
        top: -8,
        right: 11,
        fontFamily: FONT_MONO,
        fontSize: 8,
        fontWeight: 600,
        letterSpacing: "0.06em",
        color: "#fff",
        background: tagBg[tag],
        borderRadius: 4,
        padding: "2px 6px",
      }}
    >
      {tag}
    </span>
  );
}

export default function SgnlStack() {
  const handleExportPDF = () => window.print();

  return (
    <>
      {/* Top utility bar (screen only) */}
      <div
        className="print:hidden"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(6px)",
          borderBottom: `1px solid ${C.line}`,
          padding: "10px 22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: FONT_BODY,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src={sgnlLogoAsset.url} alt="SGNL" style={{ height: 24, width: "auto" }} />
          <span style={{ fontFamily: FONT_MONO, fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: C.slate2 }}>
            Architecture Brief
          </span>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-2">
          <Download className="w-3.5 h-3.5" /> Export PDF
        </Button>
      </div>

      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
      />

      <div
        style={{
          background: "#1c2438",
          color: C.ink,
          WebkitFontSmoothing: "antialiased",
          padding: "26px 16px",
          fontFamily: FONT_BODY,
          minHeight: "calc(100vh - 56px)",
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            background: C.canvas,
            boxShadow: "0 24px 64px rgba(0,0,0,0.42)",
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          {/* Head */}
          <div
            style={{
              background: `radial-gradient(120% 150% at 90% -30%, rgba(47,107,255,0.20) 0%, rgba(47,107,255,0) 55%), ${C.navy}`,
              color: "#fff",
              padding: "26px 34px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                <img
                  src={sgnlLogoAsset.url}
                  alt="SGNL — Detect · Connect · Convert"
                  style={{
                    height: 40,
                    width: "auto",
                    filter: "brightness(0) invert(1)",
                    display: "block",
                  }}
                />
              </div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 10,
                  letterSpacing: "0.14em",
                  color: "#8FA3CE",
                  textTransform: "uppercase",
                  textAlign: "right",
                }}
              >
                Prototype → Production
                <br />
                Architecture &amp; Capacity · 2026
              </div>
            </div>
            <h1 style={{ fontFamily: FONT_DISPLAY, fontWeight: 500, fontSize: 27, marginTop: 18, letterSpacing: "-0.01em", lineHeight: 1.2 }}>
              From a managed-platform prototype to firm-owned production — and what it scales to.
            </h1>
            <p style={{ color: "#C6D1E8", fontSize: 13, marginTop: 5, maxWidth: "78ch", lineHeight: 1.5 }}>
              Each row is a functional layer — read across from prototype to production to see what changes. The capacity band shows what each stage supports across users, clients, and throughput.
            </p>
          </div>

          {/* Body */}
          <div style={{ padding: "24px 34px 30px" }}>
            {/* Comparison grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "188px 1fr 1fr",
                gap: 10,
              }}
            >
              <div />
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: 9,
                  fontFamily: FONT_MONO,
                  fontSize: 10.5,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  background: C.amberBg,
                  color: C.amber,
                  border: `1px solid ${C.amberLine}`,
                }}
              >
                Before
                <small style={{ display: "block", fontFamily: FONT_BODY, fontSize: 11, letterSpacing: 0, textTransform: "none", fontWeight: 400, marginTop: 3, opacity: 0.85 }}>
                  Managed-platform prototype
                </small>
              </div>
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: 9,
                  fontFamily: FONT_MONO,
                  fontSize: 10.5,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  background: C.navy,
                  color: "#fff",
                }}
              >
                After
                <small style={{ display: "block", fontFamily: FONT_BODY, fontSize: 11, letterSpacing: 0, textTransform: "none", fontWeight: 400, marginTop: 3, opacity: 0.85 }}>
                  Independent production + intelligence spine
                </small>
              </div>

              {rows.map((r) => (
                <React.Fragment key={r.num + r.name}>
                  <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "6px 10px 6px 0" }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 9, letterSpacing: "0.1em", color: C.signal }}>{r.num}</span>
                    <span
                      style={{
                        fontFamily: FONT_DISPLAY,
                        fontWeight: 500,
                        fontSize: 14,
                        color: C.navy,
                        marginTop: 2,
                        lineHeight: 1.12,
                      }}
                    >
                      {r.name}
                    </span>
                    <span style={{ fontSize: 10, color: C.slate2, marginTop: 4, lineHeight: 1.35 }}>{r.fn}</span>
                  </div>
                  <Cell kind="before">{r.before}</Cell>
                  <Cell kind="after">
                    <Tag tag={r.tag} />
                    {r.after}
                  </Cell>
                </React.Fragment>
              ))}
            </div>

            {/* Legend */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 18, fontSize: 11, color: C.slate }}>
              {[
                { label: "existing component, secured & firm-owned", text: "HARDENED", bg: C.good },
                { label: "added or broadened layer", text: "NEW / EXPANDED", bg: C.signal },
                { label: "approach changed", text: "REVISED", bg: C.amber },
              ].map((l) => (
                <span key={l.text} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 9,
                      fontWeight: 600,
                      color: "#fff",
                      borderRadius: 4,
                      padding: "2px 6px",
                      background: l.bg,
                    }}
                  >
                    {l.text}
                  </span>
                  {l.label}
                </span>
              ))}
            </div>

            {/* Capacity */}
            <div style={{ marginTop: 26, borderRadius: 12, overflow: "hidden", border: `1px solid ${C.line}` }}>
              <div style={{ background: C.navy, color: "#fff", padding: "14px 18px", display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 500, fontSize: 16 }}>Capacity implications — as you go</span>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 10,
                    letterSpacing: "0.12em",
                    color: "#8FA3CE",
                    textTransform: "uppercase",
                    marginLeft: "auto",
                  }}
                >
                  illustrative targets
                </span>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "130px 1fr 1fr 1fr",
                  background: C.line,
                  gap: 1,
                }}
              >
                {/* Header row */}
                <div style={{ background: C.paper, padding: "13px 15px" }} />
                {[
                  { stage: "Prototype", ph: "now" },
                  { stage: "Pilot / Production", ph: "the “after”" },
                  { stage: "Scale", ph: "trajectory" },
                ].map((h) => (
                  <div
                    key={h.stage}
                    style={{
                      background: C.canvas,
                      padding: "13px 15px",
                      fontFamily: FONT_MONO,
                      fontSize: 10,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: C.slate2,
                      fontWeight: 600,
                    }}
                  >
                    <span style={{ display: "block" }}>{h.stage}</span>
                    <span style={{ color: C.signal, fontSize: 9, marginTop: 3, display: "block" }}>{h.ph}</span>
                  </div>
                ))}

                {/* Body rows */}
                {[
                  {
                    dim: "Users",
                    cells: [
                      { big: "1–5", note: "internal / demo seats" },
                      { big: "Tens / client", note: "RBAC seats, supervised" },
                      { big: "Hundreds–thousands", note: "across the book" },
                    ],
                  },
                  {
                    dim: "Clients",
                    cells: [
                      { big: "1", note: "single-tenant — your firm only" },
                      { big: "Multi-tenant", note: "RLS isolation · ~5–25 pilot funds" },
                      { big: "Hundreds", note: "funds + PBs as tenants" },
                    ],
                  },
                  {
                    dim: "Capacity",
                    cells: [
                      { big: "Demo-scale", note: "shared infra · no isolation · hundreds of records" },
                      { big: "Production", note: "firm-owned · durable jobs · rate-limited enrichment · 10s–100Ks records" },
                      { big: "Enterprise", note: "full signal spine · millions of records · per-tenant scaling" },
                    ],
                  },
                ].map((r) => (
                  <React.Fragment key={r.dim}>
                    <div
                      style={{
                        background: C.paper,
                        padding: "13px 15px",
                        fontFamily: FONT_DISPLAY,
                        fontWeight: 500,
                        fontSize: 14,
                        color: C.navy,
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      {r.dim}
                    </div>
                    {r.cells.map((c, i) => (
                      <div key={i} style={{ background: C.paper, padding: "13px 15px", fontSize: 12.5, color: C.ink }}>
                        <span
                          style={{
                            fontFamily: FONT_DISPLAY,
                            fontWeight: 500,
                            fontSize: 17,
                            color: C.navy,
                            display: "block",
                            marginBottom: 3,
                          }}
                        >
                          {c.big}
                        </span>
                        <span style={{ color: C.slate, fontSize: 11.5 }}>{c.note}</span>
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Foot */}
          <div
            style={{
              padding: "14px 34px 20px",
              borderTop: `1px solid ${C.line}`,
              background: C.paper,
              fontFamily: FONT_MONO,
              fontSize: 9.5,
              letterSpacing: "0.08em",
              color: C.slate2,
              textTransform: "uppercase",
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <span>SGNL · Detect · Connect · Convert · Internal / Partner Confidential</span>
            <span>Capacity figures illustrative — re-baseline against pilot load</span>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body { background: #fff !important; }
          @page { size: landscape; margin: 7mm; }
        }
      `}</style>
    </>
  );
}
