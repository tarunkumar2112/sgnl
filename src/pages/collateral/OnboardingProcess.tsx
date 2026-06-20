import { CollateralReportLayout } from "@/components/collateral/CollateralReportLayout";
import { ReportSection, BulletList, NumberedSteps, CalloutBox } from "@/components/collateral/ReportSection";

export default function OnboardingProcess() {
  return (
    <CollateralReportLayout
      title="Onboarding Process"
      subtitle="A streamlined path from interest to investment"
      date="March 2026"
      stats={[
        { label: "Avg. Onboarding Time", value: "5–7 Days" },
        { label: "Digital Subscriptions", value: "100%" },
        { label: "Dedicated Support", value: "1:1" },
        { label: "Minimum Investment", value: "$250K" },
      ]}
    >
      <ReportSection title="Overview">
        <p className="text-sm">
          Signl IR has designed a streamlined onboarding experience that balances
          regulatory compliance requirements with investor convenience. Our digital-first
          approach minimizes paperwork while maintaining full KYC/AML compliance and
          suitability verification.
        </p>
      </ReportSection>

      <ReportSection title="Onboarding Steps">
        <NumberedSteps
          steps={[
            {
              title: "Initial Consultation",
              description:
                "Discovery call with a Signl relationship manager to discuss investment objectives, risk tolerance, liquidity needs, and portfolio fit.",
            },
            {
              title: "Suitability Review",
              description:
                "Formal accreditation verification and suitability assessment to ensure alignment with investor qualifications and fund requirements.",
            },
            {
              title: "Documentation & Subscription",
              description:
                "Digital delivery of PPM, LPA, and subscription documents via DocuSign. Review period with dedicated support for questions.",
            },
            {
              title: "KYC / AML Compliance",
              description:
                "Identity verification, source of funds documentation, and AML screening through our compliance partner.",
            },
            {
              title: "Funding & Confirmation",
              description:
                "Wire transfer instructions provided upon subscription acceptance. Confirmation and Prism Portal access within 24 hours of funding.",
            },
          ]}
        />
      </ReportSection>

      <ReportSection title="Investor Requirements">
        <BulletList
          items={[
            "Qualified Purchaser or Accredited Investor status (fund-specific)",
            "Completed subscription agreement and investor questionnaire",
            "Government-issued identification for all beneficial owners",
            "Source of funds documentation for investments above $1M",
            "Custodian / advisor authorization (if applicable)",
          ]}
        />
      </ReportSection>

      <ReportSection title="Support & Resources">
        <div className="grid md:grid-cols-2 gap-4">
          <CalloutBox title="Dedicated Contact">
            Each investor is assigned a relationship manager who guides the entire
            onboarding process and remains the primary point of contact.
          </CalloutBox>
          <CalloutBox title="Advisor Support">
            RIA partners receive co-branded materials, model allocation guidance,
            and direct access to Signl's investment team for due diligence calls.
          </CalloutBox>
        </div>
      </ReportSection>
    </CollateralReportLayout>
  );
}
