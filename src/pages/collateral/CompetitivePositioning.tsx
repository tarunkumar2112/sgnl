import React from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import sgnlLogoAsset from "@/assets/sgnl-logo-lockup.png.asset.json";

const C = {
  navy: "#0D1730",
  ink: "#19223A",
  paper: "#FFFFFF",
  canvas: "#F7F9FC",
  mist: "#EAF1F8",
  line: "#DCE4F0",
  signal: "#2F6BFF",
  signal2: "#5B8CFF",
  slate: "#5C6B88",
  slate2: "#8493AE",
};

const FONT_DISPLAY = "'Fraunces', ui-serif, Georgia, serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace";
const FONT_BODY = "'Inter', system-ui, -apple-system, sans-serif";

interface Dot {
  name: string;
  tag: string;
  left: string;
  bottom: string;
  sgnl?: boolean;
}

const dots: Dot[] = [
  { name: "Salesforce", tag: "Enterprise CRM · heavy, consultant-driven", left: "9%", bottom: "11%" },
  { name: "HubSpot", tag: "Marketing / sales CRM · generic", left: "27%", bottom: "21%" },
  { name: "Attio", tag: "Flexible toolkit · GTM / startups", left: "43%", bottom: "31%" },
  { name: "Affinity", tag: "Relationship intel · deal teams", left: "58%", bottom: "49%" },
  { name: "Wealthbox", tag: "Advisor CRM · manages an existing book", left: "17%", bottom: "79%" },
  { name: "SGNL", tag: "Wealth-native intelligence + sourcing + 17a-4", left: "84%", bottom: "85%", sgnl: true },
];

interface Card {
  cn: string;
  who: string;
  cd: string;
  sgnl?: boolean;
}

const cards: Card[] = [
  {
    cn: "Horizontal CRMs",
    who: "Salesforce · HubSpot · Attio",
    cd: "Generic systems of record. Salesforce and HubSpot are powerful but heavy and consultant-driven; Attio is a flexible blank canvas. None carry wealth data or compliance.",
  },
  {
    cn: "Relationship intelligence",
    who: "Affinity",
    cd: "Deal-team relationship graph. Closer to the capital world, but pipeline-relationship focused — not capital-source signal or compliance.",
  },
  {
    cn: "Advisor CRM",
    who: "Wealthbox",
    cd: "Wealth-native and easy — but a book-of-business CRM for an advisor's existing clients. Different job, different buyer (the advisor, not the fund).",
  },
  {
    cn: "SGNL",
    who: "Capital intelligence for private markets",
    cd: "ADV/CRD filings, FINTRX family offices, a live signal engine, and 17a-4 archiving — built for the raise. The top-right corner no one else occupies.",
    sgnl: true,
  },
];

export default function CompetitivePositioning() {
  const handleExportPDF = () => window.print();

  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
      />
      <style>{`
        @media print {
          .cp-utility { display: none !important; }
          .cp-shell { background: #fff !important; padding: 0 !important; min-height: 0 !important; }
          .cp-slide { box-shadow: none !important; max-width: none !important; }
          @page { size: landscape; margin: 8mm; }
        }
      `}</style>

      {/* Top utility bar */}
      <div
        className="cp-utility"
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
            Competitive Positioning
          </span>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-2">
          <Download className="w-3.5 h-3.5" /> Export PDF
        </Button>
      </div>

      <div
        className="cp-shell"
        style={{
          background: "#1c2438",
          padding: "26px 16px",
          fontFamily: FONT_BODY,
          minHeight: "calc(100vh - 56px)",
          color: C.ink,
        }}
      >
        <div
          className="cp-slide"
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            background: C.canvas,
            boxShadow: "0 24px 64px rgba(0,0,0,0.42)",
            borderRadius: 4,
            padding: "44px 64px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Header */}
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 12,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: C.signal,
            }}
          >
            Competitive landscape
          </span>
          <h2
            style={{
              fontFamily: FONT_DISPLAY,
              fontWeight: 500,
              fontSize: 32,
              color: C.navy,
              marginTop: 12,
              letterSpacing: "-0.01em",
              lineHeight: 1.18,
            }}
          >
            They manage the relationships you have. SGNL sources the capital you don't.
          </h2>
          <p style={{ color: C.slate, fontSize: 14, marginTop: 6, maxWidth: "96ch", lineHeight: 1.5 }}>
            Salesforce, HubSpot, and Attio are generic systems of record — powerful, but built to configure, and Salesforce and HubSpot are notoriously heavy and consultant-driven for advisor teams. Wealthbox is wealth-native but still a book-of-business CRM. Affinity adds relationship intelligence for deal teams. None are built to <em>find and reach new capital</em> with the data and compliance inside — the corner SGNL occupies.
          </p>

          {/* Stage */}
          <div style={{ display: "flex", gap: 40, marginTop: 26, flex: 1, alignItems: "stretch" }}>
            {/* Plot */}
            <div style={{ flex: 1.5, display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 10,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: C.slate2,
                  marginBottom: 8,
                }}
              >
                ↑ Wealth / private-markets native
              </div>
              <div
                style={{
                  position: "relative",
                  flex: 1,
                  minHeight: 480,
                  borderLeft: `1.5px solid ${C.line}`,
                  borderBottom: `1.5px solid ${C.line}`,
                  backgroundImage: `linear-gradient(0deg, rgba(0,0,0,0) 49.6%, ${C.line} 49.6%, ${C.line} 50.4%, rgba(0,0,0,0) 50.4%), linear-gradient(90deg, rgba(0,0,0,0) 49.6%, ${C.line} 49.6%, ${C.line} 50.4%, rgba(0,0,0,0) 50.4%)`,
                }}
              >
                {/* Quadrant highlight */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: "50%",
                    height: "50%",
                    background: "rgba(47,107,255,0.07)",
                    borderLeft: "1px dashed rgba(47,107,255,0.3)",
                    borderBottom: "1px dashed rgba(47,107,255,0.3)",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 12,
                      fontFamily: FONT_MONO,
                      fontSize: 9.5,
                      letterSpacing: "0.07em",
                      color: C.signal,
                      textTransform: "uppercase",
                      textAlign: "right",
                      maxWidth: "20ch",
                      lineHeight: 1.4,
                    }}
                  >
                    Wealth-native sourcing — where SGNL sits alone
                  </span>
                </div>

                {dots.map((d) => (
                  <div
                    key={d.name}
                    style={{
                      position: "absolute",
                      left: d.left,
                      bottom: d.bottom,
                      transform: "translate(-50%, 50%)",
                      textAlign: "center",
                      width: 140,
                    }}
                  >
                    <div
                      style={{
                        width: d.sgnl ? 19 : 12,
                        height: d.sgnl ? 19 : 12,
                        borderRadius: "50%",
                        background: d.sgnl ? C.signal : C.slate2,
                        margin: "0 auto 6px",
                        border: "3px solid #fff",
                        boxShadow: d.sgnl
                          ? "0 4px 14px rgba(47,107,255,0.45)"
                          : "0 2px 6px rgba(0,0,0,0.15)",
                      }}
                    />
                    <div
                      style={{
                        fontFamily: FONT_DISPLAY,
                        fontWeight: 500,
                        fontSize: d.sgnl ? 18 : 14,
                        color: d.sgnl ? C.navy : C.ink,
                      }}
                    >
                      {d.name}
                    </div>
                    <div style={{ fontSize: 10.5, color: C.slate, marginTop: 2, lineHeight: 1.3 }}>
                      {d.tag}
                    </div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: FONT_MONO,
                  fontSize: 10,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: C.slate2,
                  marginTop: 10,
                }}
              >
                <span>System of record · manage existing book</span>
                <span>Intelligence &amp; sourcing · find new capital →</span>
              </div>
            </div>

            {/* Rail */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, minWidth: 290 }}>
              {cards.map((c) => (
                <div
                  key={c.cn}
                  style={{
                    background: c.sgnl ? C.navy : C.paper,
                    border: `1px solid ${c.sgnl ? C.navy : C.line}`,
                    borderRadius: 11,
                    padding: "13px 16px",
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontWeight: 500,
                      fontSize: 15,
                      color: c.sgnl ? "#fff" : C.navy,
                    }}
                  >
                    {c.cn}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 9.5,
                      letterSpacing: "0.05em",
                      color: c.sgnl ? C.signal2 : C.signal,
                      textTransform: "uppercase",
                      marginTop: 2,
                    }}
                  >
                    {c.who}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: c.sgnl ? "#C6D1E8" : C.slate,
                      marginTop: 7,
                      lineHeight: 1.45,
                    }}
                  >
                    {c.cd}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Take */}
          <div
            style={{
              marginTop: 22,
              borderTop: `2px solid ${C.navy}`,
              paddingTop: 14,
              fontSize: 14.5,
              color: C.ink,
              maxWidth: "118ch",
              lineHeight: 1.5,
            }}
          >
            <span style={{ fontStyle: "italic", color: C.slate }}>
              "Don't we just use Salesforce, Wealthbox, or Affinity?"
            </span>
            &nbsp;Those manage the relationships you already have. SGNL finds and reaches the capital you don't — with the data spine and the 17a-4 compliance a regulated raise requires.{" "}
            <b style={{ fontFamily: FONT_DISPLAY, fontWeight: 500, color: C.navy }}>
              It's a different job, not a cheaper CRM.
            </b>
          </div>

          {/* Foot */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 16,
              fontFamily: FONT_MONO,
              fontSize: 10,
              letterSpacing: "0.12em",
              color: C.slate2,
              textTransform: "uppercase",
            }}
          >
            <span>SGNL · Competitive positioning</span>
            <span>2026 · Confidential</span>
          </div>
        </div>
      </div>
    </>
  );
}
