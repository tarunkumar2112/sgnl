import { CollateralReportLayout } from "@/components/collateral/CollateralReportLayout";
import {
  ReportSection,
  BulletList,
  NumberedSteps,
  CalloutBox,
  ReportTable,
} from "@/components/collateral/ReportSection";

export default function SeriesAPR() {
  return (
    <CollateralReportLayout
      title="Series A Communications Strategy"
      subtitle="Institutional Infrastructure for Private Markets in the RIA Channel — A dual-track PR framework to position Signl for Series A fundraising and advisor adoption."
      date="Confidential — Internal Strategy Document"
      stats={[
        { label: "PR Tracks", value: "2" },
        { label: "Launch Timeline", value: "90 Days" },
        { label: "Target Media Tiers", value: "3" },
        { label: "Est. Annual Budget", value: "$250–400K" },
      ]}
    >
      {/* ── Executive Summary ── */}
      <ReportSection title="Executive Summary">
        <CalloutBox title="Strategic Thesis">
          <p>
            Signl is positioned to become the <strong>infrastructure layer</strong> for private
            markets distribution to RIAs. A successful Series A requires two distinct but
            coordinated narratives: <strong>top-tier investor positioning</strong> and{" "}
            <strong>sustained advisor credibility</strong>.
          </p>
        </CalloutBox>
        <p className="text-sm text-slate-700 mt-2">
          <strong>Recommendation:</strong> Deploy a dual-track PR model — Tier-1 fintech PR
          (Vested / Caliber) for the capital markets narrative, paired with RIA-native PR
          (StreetCred) for advisor channel authority.
        </p>
      </ReportSection>

      {/* ── Why Now ── */}
      <ReportSection title="Why Now — Market Backdrop">
        <BulletList
          items={[
            "RIA channel surpassing wirehouses in growth — independent advisors now control the largest share of investable assets",
            "Alternatives allocation shifting from ~10% → 20–30% across wealth portfolios",
            "Fragmented GP access and poor advisor UX creating structural friction",
            "No unified infrastructure layer exists — the market is ready for a category-defining platform",
          ]}
        />
        <CalloutBox>
          <p>
            Private markets distribution is <strong>structurally broken</strong> — Signl is the
            system layer that replaces fragmented access with institutional-grade infrastructure.
          </p>
        </CalloutBox>
      </ReportSection>

      {/* ── Positioning ── */}
      <ReportSection title="Signl Positioning">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="border border-red-200 bg-red-50/50 rounded-lg px-5 py-4">
            <p className="font-semibold text-red-800 text-xs uppercase tracking-wider mb-2">
              ✕ Not This
            </p>
            <ul className="text-sm text-slate-700 space-y-1">
              <li>• A marketplace</li>
              <li>• A fund platform</li>
            </ul>
          </div>
          <div className="border border-emerald-200 bg-emerald-50/50 rounded-lg px-5 py-4">
            <p className="font-semibold text-emerald-800 text-xs uppercase tracking-wider mb-2">
              ✓ Instead
            </p>
            <p className="text-sm text-slate-700 font-medium">
              Operating system for private markets in wealth management
            </p>
          </div>
        </div>
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Core Pillars
          </p>
          <div className="grid md:grid-cols-3 gap-3">
            {[
              { pillar: "Access", desc: "Curated institutional-quality funds" },
              { pillar: "Infrastructure", desc: "Subscriptions, reporting & custody flows" },
              { pillar: "Intelligence", desc: "PRISM analytics & advisor tooling" },
            ].map((p) => (
              <div
                key={p.pillar}
                className="border border-slate-200 rounded-lg px-4 py-3 text-center"
              >
                <p className="font-bold text-slate-900 text-sm">{p.pillar}</p>
                <p className="text-xs text-slate-500 mt-1">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </ReportSection>

      {/* ── Core Insight ── */}
      <ReportSection title="The Core Insight — One Company, Two Narratives">
        <ReportTable
          headers={["Audience", "Message", "Tone"]}
          rows={[
            ["Investors", "Category-defining wealthtech infrastructure", "Vision / Scale"],
            ["RIAs", "Operational + portfolio solution for private markets", "Trust / Outcomes"],
          ]}
        />
        <CalloutBox>
          <p>
            Attempting a single narrative will dilute both outcomes. Each audience requires its
            own messaging track with coordinated timing.
          </p>
        </CalloutBox>
      </ReportSection>

      {/* ── PR Architecture ── */}
      <ReportSection title="PR Architecture">
        <div className="space-y-4">
          <div
            className="rounded-lg px-5 py-4 text-white"
            style={{
              background: "linear-gradient(135deg, #0f1729 0%, #1B2C50 100%)",
            }}
          >
            <p className="text-xs uppercase tracking-widest text-blue-300/70 mb-1">
              Layer 1 — Brand & Capital Markets
            </p>
            <p className="font-semibold">Objective: Series A impact</p>
            <p className="text-sm text-blue-200/80 mt-1">
              Output: Tier-1 media placements — TechCrunch, Bloomberg, WSJ, Axios Pro Rata
            </p>
          </div>
          <div className="flex justify-center text-slate-400 text-xs tracking-wider">
            ↓ feeds credibility ↓
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-5 py-4">
            <p className="text-xs uppercase tracking-widest text-slate-500 mb-1">
              Layer 2 — RIA Channel
            </p>
            <p className="font-semibold text-slate-900">Objective: Advisor adoption</p>
            <p className="text-sm text-slate-600 mt-1">
              Output: Industry authority + inbound demand — WealthManagement.com, RIABiz, Barron's
              Advisor, Financial Planning
            </p>
          </div>
        </div>
      </ReportSection>

      {/* ── Investor Narrative ── */}
      <ReportSection title="Investor Narrative — Tier-1 PR">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Key Messaging
        </p>
        <div className="space-y-2">
          {[
            "Operating system for private markets",
            "Institutionalizing alts distribution",
            "Replacing fragmented access with infrastructure",
          ].map((msg) => (
            <div key={msg} className="border-l-4 border-[#1B2C50] pl-4 py-1">
              <p className="text-sm text-slate-800 italic">"{msg}"</p>
            </div>
          ))}
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-4 mb-2">
          Target Media
        </p>
        <BulletList items={["TechCrunch", "Bloomberg", "Wall Street Journal", "Axios Pro Rata"]} />
      </ReportSection>

      {/* ── RIA Narrative ── */}
      <ReportSection title="RIA Narrative — StreetCred Model">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Key Messaging
        </p>
        <div className="space-y-2">
          {[
            "Reducing operational friction in alternatives",
            "Improving client experience + reporting",
            "Institutional workflows for independent advisors",
          ].map((msg) => (
            <div key={msg} className="border-l-4 border-[#3378BD] pl-4 py-1">
              <p className="text-sm text-slate-800 italic">"{msg}"</p>
            </div>
          ))}
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-4 mb-2">
          Target Media
        </p>
        <BulletList
          items={[
            "WealthManagement.com",
            "RIABiz",
            "Barron's Advisor",
            "Financial Planning",
            "Institutional Investor / Citywire / FT Wealth (Tier 3 — Authority)",
          ]}
        />
      </ReportSection>

      {/* ── 90-Day Launch Plan ── */}
      <ReportSection title="90-Day Launch Plan">
        <NumberedSteps
          steps={[
            {
              title: "Month 1 — Build",
              description:
                "Finalize messaging & narrative frameworks. Complete media mapping and founder media prep sessions.",
            },
            {
              title: "Month 2 — Launch",
              description:
                "Secure exclusive placement with Tier-1 outlet. Distribute press release and schedule founder interviews.",
            },
            {
              title: "Month 3 — Amplify",
              description:
                "Publish thought leadership content. Release PRISM data insights. Secure speaking placements at industry events.",
            },
          ]}
        />
      </ReportSection>

      {/* ── Budget Framework ── */}
      <ReportSection title="Budget Framework">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Monthly Retainers
            </p>
            <ReportTable
              headers={["Partner", "Monthly Cost"]}
              rows={[
                ["Tier-1 PR (Vested / Caliber)", "$20K – $35K"],
                ["RIA-Native PR (StreetCred)", "$12K – $20K"],
              ]}
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Recommended Spend
            </p>
            <ReportTable
              headers={["Phase", "Budget"]}
              rows={[
                ["Launch (90-Day)", "$75K – $120K"],
                ["Annual PR Program", "$250K – $400K"],
              ]}
            />
          </div>
        </div>
      </ReportSection>

      {/* ── Strategic Recommendation ── */}
      <ReportSection title="Strategic Recommendation">
        <CalloutBox title="Optimal Setup">
          <div className="space-y-2">
            <p>
              <strong>Vested or Caliber</strong> → Series A narrative, Tier-1 media, investor
              positioning
            </p>
            <p>
              <strong>StreetCred</strong> → RIA channel authority, advisor adoption, industry
              credibility
            </p>
          </div>
        </CalloutBox>
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div className="border border-slate-200 rounded-lg px-5 py-4 text-center">
            <p className="text-xs uppercase tracking-wider text-slate-500">Investor Outcome</p>
            <p className="font-bold text-slate-900 mt-1">Institutional Perception</p>
          </div>
          <div className="border border-slate-200 rounded-lg px-5 py-4 text-center">
            <p className="text-xs uppercase tracking-wider text-slate-500">Advisor Outcome</p>
            <p className="font-bold text-slate-900 mt-1">Trusted Adoption</p>
          </div>
        </div>
      </ReportSection>

      {/* ── Sample Headlines ── */}
      <ReportSection title="Sample Headlines">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Investor-Facing
            </p>
            <div className="space-y-2">
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
                <p className="text-sm font-medium text-slate-900 italic">
                  "Signl Raises Series A to Build Private Markets Infrastructure"
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
                <p className="text-sm font-medium text-slate-900 italic">
                  "Signl Becomes Operating System for Alternatives in Wealth"
                </p>
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              RIA-Facing
            </p>
            <div className="space-y-2">
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
                <p className="text-sm font-medium text-slate-900 italic">
                  "Fixing the Operational Burden of Alternatives"
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
                <p className="text-sm font-medium text-slate-900 italic">
                  "Modern Infrastructure for Advisor-Led Private Markets"
                </p>
              </div>
            </div>
          </div>
        </div>
      </ReportSection>

      {/* ── KPIs ── */}
      <ReportSection title="KPIs & Measurement">
        <BulletList
          items={[
            "Tier-1 media placements secured (target: 3–5 in first 90 days)",
            "Share of voice in RIA media channels",
            "Advisor inbound leads generated from PR activity",
            "Strategic partnerships generated through media exposure",
          ]}
        />
      </ReportSection>

      {/* ── Next Steps ── */}
      <ReportSection title="Next Steps">
        <NumberedSteps
          steps={[
            {
              title: "Select PR Partners",
              description:
                "Evaluate and engage Tier-1 PR firm (Vested or Caliber) alongside StreetCred for the RIA channel.",
            },
            {
              title: "Finalize Messaging",
              description:
                "Lock investor and advisor narrative frameworks with input from leadership.",
            },
            {
              title: "Build Press Kit & Assets",
              description:
                "Prepare founder bio, company fact sheet, PRISM data highlights, and visual assets.",
            },
            {
              title: "Launch Coordinated Campaign",
              description:
                "Execute the 90-day plan with synchronized Tier-1 and RIA-channel PR activities.",
            },
          ]}
        />
      </ReportSection>
    </CollateralReportLayout>
  );
}
