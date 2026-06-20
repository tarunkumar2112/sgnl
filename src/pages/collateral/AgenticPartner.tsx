import { CollateralReportLayout } from "@/components/collateral/CollateralReportLayout";
import { ReportSection, CalloutBox } from "@/components/collateral/ReportSection";

export default function AgenticPartner() {
  return (
    <CollateralReportLayout
      title="From CRM to Trusted Agentic Tech Partner"
      subtitle="Distribution is the wedge. Agentic services across the firm are the relationship."
      date="June 2026"
      stats={[
        { label: "Entry Point", value: "CRM + Funds" },
        { label: "Engagement", value: "Daily Workflow" },
        { label: "Expansion", value: "Agentic OS" },
        { label: "Modules — Phase 2", value: "4+" },
      ]}
    >
      {/* 1. The Thesis */}
      <ReportSection title="The Thesis">
        <p className="text-sm">
          Signl enters every RIA, fund and platform through one door: distribution. The CRM,
          the fund shelf, the compliance-aware outreach — that's the wedge. But once a firm
          runs its daily workflow on Signl, the relationship compounds. The same platform
          that surfaces opportunities can run the firm's agentic operating layer — compliance,
          client service, research, ops, marketing — at a fraction of the cost of building it
          in-house.
        </p>
        <CalloutBox title="One door in. Many doors after.">
          Distribution earns the seat at the table. Trust unlocks the rest of the firm.
          Most "CRM" deployments end at the inbox. Signl deployments end at the operating layer.
        </CalloutBox>
      </ReportSection>

      {/* 2. The Ladder */}
      <ReportSection title="The Three-Stage Ladder">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="border rounded-lg p-5 bg-card">
            <div className="text-[10px] uppercase tracking-[0.25em] text-primary font-semibold mb-3">01 · Enter</div>
            <div className="text-base font-semibold mb-2">CRM + Fund Distribution</div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Replace the disconnected stack — prospecting, outreach, pipeline, compliance — and put
              the right opportunities in front of the right people. Evergreen private funds, transparent
              liquidity, single K-1.
            </p>
          </div>
          <div className="border rounded-lg p-5 bg-card">
            <div className="text-[10px] uppercase tracking-[0.25em] text-primary font-semibold mb-3">02 · Embed</div>
            <div className="text-base font-semibold mb-2">Daily Workflow Becomes Signl</div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Every interaction, decision and document flows through one system that learns the firm's
              voice, its clients and its process. The platform stops being a tool — it becomes the way
              the firm operates.
            </p>
          </div>
          <div className="border rounded-lg p-5 bg-card">
            <div className="text-[10px] uppercase tracking-[0.25em] text-primary font-semibold mb-3">03 · Expand</div>
            <div className="text-base font-semibold mb-2">Agentic Services Across the Firm</div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Once trusted with growth, Signl extends into operations, compliance, client service,
              research and marketing — the firm's agentic OS, branded for the firm, governed by the firm.
            </p>
          </div>
        </div>
      </ReportSection>

      {/* 3. Module Map */}
      <ReportSection title="Agentic Modules — Phase 2">
        <div className="grid md:grid-cols-2 gap-4">
          <CalloutBox title="Compliance Agent">
            SEC/FINRA-aware drafts, oversight logs, attestations and ghost-audit trails. Designed
            for principals, not lawyers.
          </CalloutBox>
          <CalloutBox title="Client Service Agent">
            Review cadence, RMD nudges, life-event detection and auto-prepared meeting briefs.
            Every client touched on time, every time.
          </CalloutBox>
          <CalloutBox title="Research Agent">
            Natural-language Q&A across portfolios, holdings, performance and exposure. "Show me
            every client over $1M with no review in 12 months." Answered in seconds.
          </CalloutBox>
          <CalloutBox title="Marketing Agent">
            Personalized content at firm scale — narratives, one-pagers, follow-ups — generated
            from the firm's own positioning and compliance guardrails.
          </CalloutBox>
        </div>
      </ReportSection>

      {/* 4. Why It Compounds */}
      <ReportSection title="Why It Compounds">
        <p className="text-sm mb-3">
          Every CRM interaction trains the next agent. Every advisor note becomes structured memory.
          Every approved piece of marketing becomes a template. Every compliance edit becomes a rule.
          The firm doesn't just use Signl — the firm <em>shapes</em> Signl, and Signl pays it back
          across every other workflow.
        </p>
        <CalloutBox title="Distribution today. Operating layer tomorrow.">
          We're the only partner that earns the relationship through revenue first — then expands
          across the rest of the business as a trusted, governed agentic infrastructure.
        </CalloutBox>
      </ReportSection>
    </CollateralReportLayout>
  );
}
