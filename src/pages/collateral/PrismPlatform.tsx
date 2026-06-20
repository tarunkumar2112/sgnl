import { CollateralReportLayout } from "@/components/collateral/CollateralReportLayout";
import { ReportSection, BulletList, CalloutBox, ReportTable } from "@/components/collateral/ReportSection";
import prismDashboard from "@/assets/prism-dashboard.jpg";
import prismIntegrations from "@/assets/prism-integrations.jpg";
import prismSecurity from "@/assets/prism-security.jpg";

export default function PrismPlatform() {
  return (
    <CollateralReportLayout
      title="Prism — Advisor Technology Platform"
      subtitle="Infrastructure that fits your workflow, not a marketplace that replaces it"
      date="March 2026"
      stats={[
        { label: "Custodian Integrations", value: "8" },
        { label: "Platform Uptime", value: "99.9%" },
        { label: "Security Standard", value: "SOC 2 II" },
        { label: "Investor Access", value: "24/7" },
      ]}
    >
      {/* ── PAGE 1 ── */}

      <ReportSection title="Why Prism">
        <div className="grid md:grid-cols-5 gap-6 items-center">
          <div className="md:col-span-3">
            <p className="text-base text-slate-700 leading-relaxed">
              Most alternative-investment platforms ask advisors to change their practice.
              <strong className="font-semibold">Prism does the opposite.</strong> Built by Signl IR, Prism is the technology layer
              that connects independent advisors to curated private investments — plugging directly
              into the custodians, reporting tools, and workflows you already use. <strong className="font-semibold">No new accounts
              to open. No reconciliation headaches.</strong> <strong className="font-semibold">Just institutional-grade access, modernized.</strong>
            </p>
          </div>
          <div className="md:col-span-2">
            <img
              src={prismDashboard}
              alt="Prism analytics dashboard showing portfolio performance and allocation data"
              className="rounded-lg shadow-lg border border-slate-200 w-full"
            />
          </div>
        </div>
      </ReportSection>

      <ReportSection title="Platform Capabilities">
        <ReportTable
          headers={["Module", "What It Does", "Advisor Benefit"]}
          rows={[
            ["Portfolio Builder", "Drag-and-drop allocation tool with real-time performance projections", "Client-ready proposals in minutes, not days"],
            ["Model Portfolios", "Pre-built, risk-adjusted allocation templates across alt strategies", "One-click adoption into Portfolio Builder with backtesting"],
            ["Portfolio Analytics", "Monthly NAV, IRR/TWR/MWR, Sharpe ratio, correlation analysis", "Institutional-quality reporting without a back-office team"],
            ["Advisor Portal", "Unified dashboard with aggregate AUM, onboarding, and bulk docs", "Single pane of glass for your entire alternatives book"],
            ["Investor Portal", "Self-service dashboard with performance charts and document vault", "Reduce inbound client requests by up to 80%"],
            ["Smart Notifications", "Proactive alerts for NAV updates, capital calls, and deadlines", "Nothing falls through the cracks"],
          ]}
        />
      </ReportSection>

      <ReportSection title="Integration & Connectivity">
        <div className="grid md:grid-cols-5 gap-6 items-start">
          <div className="md:col-span-3 space-y-6">
            {/* Custodian Network */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Custodian Network</p>
              <div className="grid grid-cols-4 gap-2">
                {["Schwab", "Fidelity", "Goldman Sachs", "Pershing", "SEI", "Inspira", "CNB", "Entrust"].map((c) => (
                  <div
                    key={c}
                    className="text-center py-2 px-1 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 tracking-wide"
                  >
                    {c}
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-600">
                Direct API connections for subscription processing, capital movement, and consolidated reporting.
              </p>
            </div>

            {/* Technology Ecosystem */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Technology Ecosystem</p>
              <div className="grid grid-cols-4 gap-2">
                {["Orion", "Addepar", "Black Diamond", "Salesforce"].map((p) => (
                  <div
                    key={p}
                    className="text-center py-2 px-1 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 tracking-wide"
                  >
                    {p}
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-600">
                Modern, API-driven architecture with open-source interoperability for seamless integration across your tech stack.
              </p>
            </div>
          </div>
          <div className="md:col-span-2">
            <img
              src={prismIntegrations}
              alt="Prism integration architecture connecting custodians and RIA platforms"
              className="rounded-lg shadow-lg border border-slate-200 w-full"
            />
          </div>
        </div>
      </ReportSection>

      {/* ── PAGE 2 ── */}

      <div className="print:break-before-page" />

      <ReportSection title="Digital Subscription & Execution">
        <div className="grid md:grid-cols-2 gap-4">
          <CalloutBox title="DocuSign IAM">
            Intelligent Agreement Management powers the entire subscription workflow — from
            automated document generation with pre-filled investor data to multi-party signing
            with sequential routing. Real-time status tracking, automated reminders, and a
            secure document vault with 21 CFR Part 11 compliance keep every deal moving.
          </CalloutBox>
          <CalloutBox title="API Infrastructure">
            Modern RESTful APIs with webhook support enable seamless data flow into CRM
            platforms (Salesforce, Redtail, Wealthbox) and financial planning software.
            Custom data exports in CSV, JSON, and PDF keep your tech stack synchronized.
          </CalloutBox>
        </div>
      </ReportSection>

      <ReportSection title="Security & Compliance">
        <div className="grid md:grid-cols-5 gap-6 items-center">
          <div className="md:col-span-2">
            <img
              src={prismSecurity}
              alt="Enterprise-grade security and compliance infrastructure"
              className="rounded-lg shadow-lg border border-slate-200 w-full"
            />
          </div>
          <div className="md:col-span-3">
            <BulletList
              items={[
                "SOC 2 Type II certified infrastructure with annual third-party audits",
                "256-bit AES encryption for data at rest and in transit",
                "Multi-factor authentication with SSO support for enterprise teams",
                "Role-based access controls with comprehensive audit logging",
                "SEC Rule 206(4)-7 compliant document retention and archival",
                "GDPR and CCPA compliant data handling across all modules",
              ]}
            />
          </div>
        </div>
      </ReportSection>

      <ReportSection title="The Advisor Experience">
        <div className="grid md:grid-cols-3 gap-4">
          <CalloutBox title="Onboard in Days, Not Months">
            Guided setup connects your custodian accounts, imports existing client data,
            and configures your branded portal — all within a single onboarding session.
          </CalloutBox>
          <CalloutBox title="White-Label Ready">
            Customizable client portal with your firm's branding. Generate co-branded
            performance reports and proposals that maintain your identity.
          </CalloutBox>
          <CalloutBox title="Built for Scale">
            Bulk subscription upload, one-click client invitations, and aggregate
            reporting across your entire alternatives book — from $10M to $10B+.
          </CalloutBox>
        </div>
      </ReportSection>

      <ReportSection title="How Prism Compares">
        <ReportTable
          headers={["Capability", "Legacy Platforms", "Prism by Signl"]}
          rows={[
            ["Custodian Integration", "Manual reconciliation", "8 direct API connections"],
            ["Portfolio Construction", "Static PDFs", "Interactive drag-and-drop builder"],
            ["Subscription Workflow", "Wet signatures, fax", "DocuSign IAM with auto-fill"],
            ["Client Reporting", "Quarterly paper statements", "Real-time digital portal"],
            ["Advisor Branding", "Generic platform UI", "Fully white-labeled experience"],
            ["API Access", "None", "RESTful APIs with webhooks"],
          ]}
        />
      </ReportSection>
    </CollateralReportLayout>
  );
}
