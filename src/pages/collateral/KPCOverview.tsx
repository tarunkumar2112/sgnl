import { CollateralReportLayout } from "@/components/collateral/CollateralReportLayout";
import { ReportSection, BulletList, CalloutBox, ReportTable } from "@/components/collateral/ReportSection";
import { CompetitiveQuadrant } from "@/components/collateral/CompetitiveQuadrant";

export default function KPCOverview() {
  return (
    <CollateralReportLayout
      title="Empowering the Independent Wealth Advisor"
      subtitle="A unified operating system bridging the $21 trillion alternative investment gap for Independent RIAs and their clients."
      date="March 2026"
      stats={[
        { label: "RIA Wealth Gap", value: "$21T" },
        { label: "Unique Platform Strategies", value: "15+" },
        { label: "Investor Tiers", value: "AI / QC / QP" },
        { label: "Minimum Investment", value: "$100K" },
      ]}
    >
      {/* ── 1. The Opportunity (Hook) ── */}
      <ReportSection title="The Opportunity">
        <p className="text-sm">
          The alternative investment market is growing rapidly, yet Independent Registered Investment
          Advisors (RIAs) face significant barriers to access. Only 41% of advisors actively discuss
          alternative investments with their clients — not because of lack of demand, but because of
          operational friction, transparency issues, and a critical knowledge gap in vetting private
          fund managers.
        </p>
        <CalloutBox title="Our Mission">
          Signl IR Platform bridges the massive $21 trillion wealth gap by integrating
          modern digital onboarding with institutional-grade investment tools — purpose-built for
          the independent wealth advisor.
        </CalloutBox>
      </ReportSection>

      {/* ── 2. The Advisor's Opportunity ── */}
      <ReportSection title="The Advisor's Opportunity">
        <p className="text-sm mb-4">
          Client demand for alternative investments is surging — and advisors who can deliver
          customized private market exposure are uniquely positioned to deepen relationships
          and differentiate their practice in a competitive landscape.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          <CalloutBox title="Customized Client Exposure">
            Curate bespoke alternative portfolios tailored to each client's risk profile,
            qualification tier, and investment goals — moving beyond one-size-fits-all
            product shelves to truly personalized allocations.
          </CalloutBox>
          <CalloutBox title="Institutional Access, Independent Control">
            Offer the same private credit, private equity, and pre-IPO strategies available
            to large institutions — while maintaining full independence over client
            relationships and portfolio design.
          </CalloutBox>
        </div>
      </ReportSection>

      {/* ── 3. Our Solution (Relief) ── */}
      <ReportSection title="Our Solution: The Unified Operating System">
        <p className="text-sm mb-4">
          The Signl IR Platform is a specialized financial technology solution that
          functions as an integrated "Unified OS" — seamlessly connecting custodians, fund managers,
          and Independent RIAs on a single platform.
        </p>
        <BulletList
          items={[
            "Real-time digital onboarding that eliminates manual paperwork and reduces drop-off",
            "Integrated connectivity with major custodians for seamless fund access",
            "Institutional-grade diligence framework with independent verification",
            "Prism Portal for secure, 24/7 performance tracking and document access",
            "Dedicated relationship managers for hands-on advisor support",
            "Compliance-first architecture with full SEC/RIA regulatory framework",
          ]}
        />
      </ReportSection>

      {/* ── 4. Value to Advisors (Why It Matters to YOU) ── */}
      <ReportSection title="Adding Value to Your Practice">
        <p className="text-sm mb-4">
          Partnering with Signl IR Platform directly enhances your advisory business
          and deepens client relationships:
        </p>
        <BulletList
          items={[
            "Expand your product offering with institutional-grade alternative investments without adding operational complexity",
            "Differentiate your practice by providing clients access to private equity, private credit, and pre-IPO opportunities",
            "Strengthen client retention with exclusive investment access and professional portfolio diversification",
            "Reduce compliance burden with Signl's built-in regulatory framework and audit-ready documentation",
            "Grow AUM by unlocking alternative allocations for qualified clients who are actively seeking diversification",
            "Leverage Signl's diligence team as an extension of your own — saving hundreds of hours on manager vetting",
          ]}
        />
      </ReportSection>

      {/* ── 5. Investor Qualification Tiers (Details) ── */}
      <ReportSection title="Investor Qualification Tiers">
        <p className="text-sm mb-4">
          Signl offers tailored portfolio solutions across all major investor qualification levels,
          ensuring every qualified client has access to the right strategies for their profile:
        </p>
        <ReportTable
          headers={["Tier", "Qualification", "Typical Minimum", "Access Level"]}
          rows={[
            ["Accredited Investor (AI)", "$1M+ net worth or $200K+ income", "$100K", "Private Credit, Select PE"],
            ["Qualified Client (QC)", "$2.2M+ net worth", "$100K", "Full platform including performance fees"],
            ["Qualified Purchaser (QP)", "$5M+ in investments", "$250K", "All strategies including closed-end PE & Pre-IPO"],
          ]}
        />
        <CalloutBox title="Why It Matters for Your Practice">
          By offering tiered portfolios, you can serve a broader range of qualified clients —
          from emerging high-net-worth investors to ultra-high-net-worth families — without
          turning anyone away. Signl handles the compliance verification so you can focus on
          the advisory relationship.
        </CalloutBox>
      </ReportSection>

      {/* ── 6. Investment Categories (Details) ── */}
      <ReportSection title="Investment Categories">
        <ReportTable
          headers={["Category", "Structure", "Target Return", "Liquidity"]}
          rows={[
            ["Private Credit / Lending", "Evergreen", "8–12% Net", "Quarterly"],
            ["Private Equity", "Drawdown", "15–20% Net", "7–10 Year Lock"],
            ["Pre-IPO Equity", "Closed-End", "20%+ Target", "Event-Driven"],
            ["Hedge Fund Strategies", "Evergreen", "12–18% Net", "Monthly / Quarterly"],
          ]}
        />
      </ReportSection>

      {/* ── 7. Platform Highlights (Details) ── */}
      <ReportSection title="Platform Highlights">
        <div className="grid md:grid-cols-2 gap-4">
          <CalloutBox title="Prism Portal">
            Secure, real-time investor portal for document access, performance tracking,
            and capital activity — available 24/7 for both advisors and their clients.
          </CalloutBox>
          <CalloutBox title="Dedicated Support">
            Each advisor is paired with a dedicated relationship manager for onboarding,
            reporting, manager diligence, and ongoing communication.
          </CalloutBox>
          <CalloutBox title="Digital Onboarding">
            Unified, real-time digital onboarding eliminates the manual paperwork and
            fragmented processes that cause high client drop-off rates.
          </CalloutBox>
          <CalloutBox title="Bridging the Knowledge Gap">
            Signl pairs institutional technology with high-touch service to help advisors
            confidently evaluate and offer private funds to their clients.
          </CalloutBox>
        </div>
      </ReportSection>

      {/* ── Appendix: Competitive Positioning (Proof) ── */}
      <div className="border-t border-slate-200 pt-10">
        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mb-6">
          Appendix
        </p>
        <ReportSection title="Competitive Positioning">
          <p className="text-sm mb-4">
            Signl fundamentally rejects the volume-driven "Supermarket Model" of incumbents like iCapital
            and CAIS. Where those platforms operate as low-touch, tech-forward product supermarkets,
            Signl occupies a distinct market position:
          </p>
          <ReportTable
            headers={["Dimension", "Incumbents (iCapital / CAIS)", "Signl IR Platform"]}
            rows={[
              ["Approach", "Low Touch / Tech Forward", "High Touch × High Customization"],
              ["Portfolio Design", "Off-the-shelf products", "Bespoke portfolios for each RIA"],
              ["Fiduciary Stance", "Prioritize volume over fiduciary needs", "Fiduciary obligation first"],
              ["Advisor Support", "Self-serve product catalog", "Dedicated hands-on guidance"],
              ["Onboarding", "Fragmented, manual processes", "Unified real-time digital onboarding"],
            ]}
          />
          <CompetitiveQuadrant />
        </ReportSection>
      </div>
    </CollateralReportLayout>
  );
}
