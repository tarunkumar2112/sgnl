import { CollateralReportLayout } from "@/components/collateral/CollateralReportLayout";
import { ReportSection, BulletList, CalloutBox, NumberedSteps, ReportTable } from "@/components/collateral/ReportSection";

export default function PreIPOEquity() {
  return (
    <CollateralReportLayout
      title="CEO Thoughts — The Pre-IPO Equity Landscape"
      subtitle="Why pre-IPO equity is becoming a core growth arena for long-term allocators — and how advisory firms can access it."
      date="March 2026"
      stats={[
        { label: "Median IPO Age", value: "12–14 yrs" },
        { label: "Private Market Managers", value: "20+" },
        { label: "Minimum Investment", value: "$100K" },
        { label: "Tax Reporting", value: "1 K-1" },
      ]}
    >
      {/* ── 1. The Structural Shift ── */}
      <ReportSection title="The Structural Shift">
        <p className="text-sm">
          For long-term allocators, the pre-IPO equity market remains one of the most structurally
          important, yet underappreciated corners of global capital allocation. Over the past two
          decades, companies are not only staying private longer — they are becoming economic
          powerhouses before ever listing, fundamentally shifting where and how investment returns
          are earned.
        </p>
        <CalloutBox title="A Striking Statistic">
          The median age of companies at the time of IPO has expanded from ~4 years in the late
          1990s to approximately 12–14 years today, meaning late-stage investors are capturing a
          much longer stretch of growth that historically would have accrued post-IPO.
        </CalloutBox>
      </ReportSection>

      {/* ── 2. What This Means for Investors ── */}
      <ReportSection title="What This Means for Investors">
        <BulletList items={[
          "Value capture prior to public markets has increased materially. The traditional public markets now represent a later stage in the lifecycle — not the point of peak growth.",
          "Private market strategies, especially pre-IPO, are not a niche alternative but a core growth arena. The rise of large private companies (Stripe, SpaceX, Epic, etc.) illustrates this shift.",
          "With a shrinking pool of publicly traded companies, public markets alone no longer offer broad access to high-growth enterprise value creation.",
          "Active, informed access matters. Allocators with deep diligence capabilities and access to pre-IPO rounds are positioned to capture returns historically realized only after a public listing.",
        ]} />
      </ReportSection>

      {/* ── 3. Why This Trend Is Regime-Shifting ── */}
      <ReportSection title="Why This Trend Is Regime-Shifting">
        <NumberedSteps steps={[
          {
            title: "Extended Pre-IPO Runways = Greater Value Before Public Access",
            description: "Companies are tapping private capital to scale deep and wide before ever listing. For allocators with access, this creates return opportunity earlier in the lifecycle, with potentially more control over valuation timing.",
          },
          {
            title: "Public Market IPO Windows Remain Fickle",
            description: "Though 2025 saw some signs of an IPO resurgence, structural headwinds around regulatory review, market appetite, and alternative capital depth mean companies have options outside public listings.",
          },
          {
            title: "Private Market Demand Continues to Grow",
            description: "Institutional allocations to private equity and related strategies have expanded steadily over the past decade, reflecting broader recognition that private positions now account for a meaningful share of global corporate value creation.",
          },
        ]} />
      </ReportSection>

      {/* ── 4. Key Takeaways ── */}
      <ReportSection title="Key Takeaways">
        <BulletList items={[
          "More mature companies imply greater value buildup in the pre- vs. post-IPO stage.",
          "Pre-IPO equity has historically offered the potential for higher returns but also involves materially higher risk and illiquidity — requiring disciplined diligence, thoughtful sizing, and patient capital.",
          "The opportunity set is expanding, but so is complexity — capturing real value requires access, analysis, and conviction.",
        ]} />
      </ReportSection>

      {/* ── 5. The RIA Opportunity ── */}
      <ReportSection title="The RIA Opportunity: Simplified Private Market Access">
        <p className="text-sm mb-4">
          Many RIAs want to increase private market allocations, but sourcing opportunities and
          managing subscriptions across multiple managers can become operationally heavy. Signl IR
          Capital built a platform designed to simplify that process for advisory firms.
        </p>
        <CalloutBox title="What Advisors Use the Platform For">
          <ul className="space-y-2 mt-2">
            <li className="flex items-start gap-2 text-sm">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#3378BD] shrink-0" />
              <span>Access select Pre-IPO secondary opportunities</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#3378BD] shrink-0" />
              <span>Allocate to 20+ institutional private market managers with minimums around $100K</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#3378BD] shrink-0" />
              <span>Provide IC-ready due diligence packages and manager data rooms</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#3378BD] shrink-0" />
              <span>Deliver one consolidated K-1 across investments</span>
            </li>
            <li className="flex items-start gap-2 text-sm">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#3378BD] shrink-0" />
              <span>Keep all holdings visible on client custodian statements</span>
            </li>
          </ul>
        </CalloutBox>
      </ReportSection>

      {/* ── 6. Platform Comparison ── */}
      <ReportSection title="Platform Capabilities at a Glance">
        <ReportTable
          headers={["Capability", "Traditional Approach", "Signl Platform"]}
          rows={[
            ["Manager Access", "Limited to wirehouse shelf", "20+ institutional managers"],
            ["Minimums", "$500K–$1M+", "~$100K"],
            ["Due Diligence", "DIY research", "IC-ready packages & data rooms"],
            ["Tax Reporting", "Multiple K-1s per manager", "One consolidated K-1"],
            ["Custody Visibility", "Off-statement holdings", "Visible on custodian statements"],
            ["Pre-IPO Access", "Rarely available", "Select secondary opportunities"],
          ]}
        />
      </ReportSection>

      {/* ── Sources ── */}
      <ReportSection title="Sources">
        <div className="text-[11px] text-slate-500 space-y-1">
          <p>Signl IR, Morningstar, Ritter research</p>
          <p>PWC: US Capital Markets 2026 Outlook — IPO markets look primed to accelerate in 2026. December 12, 2025</p>
          <p>Russell Investments. "Why private markets investments?"</p>
        </div>
      </ReportSection>
    </CollateralReportLayout>
  );
}
