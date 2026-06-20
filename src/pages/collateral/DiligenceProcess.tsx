import { CollateralReportLayout } from "@/components/collateral/CollateralReportLayout";
import { ReportSection, BulletList, NumberedSteps, CalloutBox, ReportTable } from "@/components/collateral/ReportSection";

export default function DiligenceProcess() {
  return (
    <CollateralReportLayout
      title="Investment Diligence Process"
      subtitle="Institutional-grade due diligence framework for alternative investment selection and monitoring"
      date="March 2026"
      stats={[
        { label: "Managers Screened Annually", value: "100+" },
        { label: "Platform Approval Rate", value: "<5%" },
        { label: "Avg. Team Experience", value: "20+ Yrs" },
        { label: "Ongoing Monitoring", value: "Quarterly" },
      ]}
    >
      {/* ── Fiduciary Commitment ── */}
      <ReportSection title="Our Fiduciary Commitment">
        <CalloutBox title="Fiduciary Obligation">
          As a registered investment adviser, Signl IR maintains a fiduciary obligation to
          act in the best interest of our clients. Our investment team — averaging more than 20 years
          of experience at institutional firms — applies the same rigorous standards used by endowments,
          pension funds, and sovereign wealth funds to every manager evaluation.
        </CalloutBox>
      </ReportSection>

      {/* ── Process Overview ── */}
      <ReportSection title="Process Overview">
        <p className="text-sm">
          Signl employs a multi-stage diligence funnel that begins with rigorous sourcing and screening
          of hundreds of managers to isolate those with the most promising qualitative and quantitative
          profiles. The evaluation process integrates in-depth investment reviews, operational risk
          assessments, and thorough legal compliance audits to ensure institutional-grade oversight.
          While our methodology is structured, it remains flexible enough to account for unique market
          circumstances and the inherent risks of private equity and hedge funds.
        </p>
      </ReportSection>

      {/* ── Diligence Funnel ── */}
      <ReportSection title="Diligence Funnel">
        {/* Flow chart representation */}
        <div className="space-y-0">
          {[
            { stage: "Sourcing & Screening", count: "100+", desc: "Manager universe — sourced from institutional networks, conferences, and referrals", color: "#1B2C50" },
            { stage: "Quantitative Analysis", count: "~100", desc: "Proprietary model evaluation across returns, risk, and market comparison metrics", color: "#264072" },
            { stage: "Qualitative Deep Dive", count: "~30", desc: "Investment process, team assessment, edge identification, and capacity analysis", color: "#3378BD" },
            { stage: "Operational & Legal Review", count: "~10", desc: "Full ODD — financial audits, compliance, AML, business continuity, legal review", color: "#4A90D9" },
            { stage: "Investment Committee", count: "~5", desc: "Final approval with veto power — any member can reject on operational or legal grounds", color: "#6BA3E0" },
            { stage: "Platform Approved", count: "<25", desc: "Ongoing monitoring, quarterly review, annual re-underwriting", color: "#10b981" },
          ].map((item, i) => (
            <div key={i} className="relative">
              <div className="flex items-stretch">
                {/* Left connector */}
                <div className="flex flex-col items-center w-12 shrink-0">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 z-10"
                    style={{ backgroundColor: item.color }}
                  >
                    {i + 1}
                  </div>
                  {i < 5 && <div className="w-0.5 flex-1 bg-slate-200" />}
                </div>
                {/* Content */}
                <div className="flex-1 pb-6 pl-3">
                  <div className="flex items-baseline gap-3">
                    <h4 className="font-semibold text-slate-900 text-sm">{item.stage}</h4>
                    <span className="text-xs font-mono font-bold" style={{ color: item.color }}>
                      {item.count} managers
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{item.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ReportSection>

      {/* ── Three Lenses ── */}
      <ReportSection title="Three-Lens Evaluation Framework">
        <p className="text-sm mb-4">
          Signl views every fund from three distinct perspectives. Up to 54% of hedge fund failures
          can be attributed to operational risks — making our holistic approach critical to investor protection.
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/50">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold mb-3" style={{ backgroundColor: "#1B2C50" }}>I</div>
            <h4 className="font-semibold text-slate-900 text-sm mb-2">Investment</h4>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>• Strategy differentiation & edge</li>
              <li>• Performance consistency</li>
              <li>• Portfolio construction</li>
              <li>• Risk management framework</li>
              <li>• Capacity & AUM trajectory</li>
            </ul>
          </div>
          <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/50">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold mb-3" style={{ backgroundColor: "#3378BD" }}>O</div>
            <h4 className="font-semibold text-slate-900 text-sm mb-2">Operational</h4>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>• Financial audits & controls</li>
              <li>• Cash handling & management</li>
              <li>• Trade flow & execution</li>
              <li>• AML policies & procedures</li>
              <li>• Disaster recovery & BCP</li>
            </ul>
          </div>
          <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/50">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold mb-3" style={{ backgroundColor: "#10b981" }}>L</div>
            <h4 className="font-semibold text-slate-900 text-sm mb-2">Legal & Compliance</h4>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>• Partnership agreements & PPMs</li>
              <li>• Regulatory filings (Form ADV)</li>
              <li>• Written supervisory procedures</li>
              <li>• Examination history</li>
              <li>• Litigation & regulatory actions</li>
            </ul>
          </div>
        </div>
      </ReportSection>

      {/* ── Operational Risk Mitigation ── */}
      <ReportSection title="Operational Risk Mitigation">
        <BulletList
          items={[
            "Comprehensive Operational Analysis — review of financial audits, cash handling, trade flow, AML policies, and disaster recovery / business continuity plans",
            "Business & Structural Assessment — examination of organizational structure, operational capabilities, third-party service provider risks, historical audited reports, and fee structures",
            "Legal & Compliance Reviews — deep dive into partnership agreements, offering documents, regulatory filings (Form ADV), written supervisory procedures, and active dialogue on compliance programs",
            "Personnel Vetting — third-party reference and background checks on all key employees and fund managers",
            "Veto Power — any investment team member can reject a fund specifically on operational or legal grounds, regardless of investment merit",
          ]}
        />
      </ReportSection>

      {/* ── Quantitative Model ── */}
      <ReportSection title="Proprietary Quantitative Model">
        <p className="text-sm mb-4">
          Signl's proprietary quantitative model incorporates multi-dimensional analysis to filter funds
          and provide insight into performance. The model evaluates funds across multiple time periods,
          comparing them to both peers and benchmarks.
        </p>
        <ReportTable
          headers={["Category", "Metrics Evaluated"]}
          rows={[
            ["Return Metrics", "Cumulative return, annualized return (1, 2, 3, 5, 7, 10-year), average monthly return, median monthly return"],
            ["Risk & Volatility", "Standard deviation, maximum drawdown, upside/downside volatility, skew, kurtosis"],
            ["Risk-Adjusted Performance", "Sharpe ratio, Sortino ratio, Omega ratio"],
            ["Market Comparison", "Beta, correlation (R), up/down market capture, average returns during up/down S&P 500 months"],
            ["Profitability", "% profitable vs. negative months, monthly profit/loss ratio"],
            ["Correlation Analysis", "Cross-asset correlations, regime-based performance analysis"],
          ]}
        />
      </ReportSection>

      {/* ── Ongoing Monitoring ── */}
      <ReportSection title="Ongoing Monitoring & Governance">
        <NumberedSteps
          steps={[
            {
              title: "Quarterly Performance Review",
              description: "Systematic evaluation against benchmarks, peers, and internal expectations with formal documentation.",
            },
            {
              title: "Annual On-Site Visits",
              description: "In-person meetings with portfolio managers and operations teams to verify processes and assess organizational health.",
            },
            {
              title: "Continuous Surveillance",
              description: "Real-time monitoring of regulatory filings, news alerts, and material events with automated escalation protocols.",
            },
            {
              title: "Annual Re-Underwriting",
              description: "Full Investment Committee re-evaluation of every platform strategy with formal vote to maintain, watch-list, or remove.",
            },
          ]}
        />
        <div className="mt-4">
          <CalloutBox title="Watch List Protocol">
            Strategies exhibiting performance degradation, style drift, operational concerns,
            or material changes are placed on a formal Watch List with enhanced monitoring,
            defined remediation timelines, and accelerated reporting to investors.
          </CalloutBox>
        </div>
      </ReportSection>
    </CollateralReportLayout>
  );
}
