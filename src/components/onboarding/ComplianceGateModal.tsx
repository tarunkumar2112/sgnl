import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Shield, BookOpen, CheckCircle2, FileText, AlertTriangle } from "lucide-react";

const policies = [
  {
    title: "Communication with RIAs",
    category: "Client Relations",
    content: [
      "All communications with Registered Investment Advisors must be professional, accurate, and compliant with SEC and FINRA regulations.",
      "Do not make guarantees about future performance or returns. Use language such as 'historically' or 'targeted' when referencing returns.",
      "All written communications (email, letters, presentations) must be archived and available for compliance review for a minimum of 5 years.",
      "Phone calls with RIAs discussing specific fund terms must be documented with a follow-up summary email within 24 hours.",
      "Do not discuss competing firms' products in a disparaging manner. Focus on the firm's value proposition.",
      "Any RIA requesting information about fund liquidity, redemption terms, or fee structures must be directed to the official fund documents.",
    ],
  },
  {
    title: "Marketing Material Approvals",
    category: "Marketing & Distribution",
    content: [
      "All marketing materials must be reviewed and approved by the Chief Compliance Officer (CCO) before distribution.",
      "Materials include: pitch decks, one-pagers, fact sheets, performance reports, white papers, and any digital content.",
      "The approval process requires submission via the Product Library with a minimum 3 business day review period.",
      "Any modifications to previously approved materials require re-approval, even minor text changes.",
      "Performance data in marketing materials must be sourced from audited financials and include appropriate disclaimers.",
      "Social media posts referencing firm funds or strategies must follow the firm's social media policy and receive pre-approval.",
    ],
  },
  {
    title: "Data Privacy & Information Security",
    category: "Data Governance",
    content: [
      "All client data (PII, financial records, allocation details) must be handled in accordance with SEC Regulation S-P and state privacy laws.",
      "Never share client-specific information (names, AUM, allocations) with unauthorized parties, including other RIA clients.",
      "Use only firm-approved communication channels (email, CRM) for transmitting sensitive information. No personal email or messaging apps.",
      "Laptops and mobile devices must use full-disk encryption and require multi-factor authentication.",
      "Client data exports must be approved by the compliance team and logged in the audit trail.",
      "Report any suspected data breach immediately to the CCO. Do not attempt to investigate independently.",
    ],
  },
  {
    title: "Model Performance Discussions",
    category: "Performance & Reporting",
    content: [
      "When discussing model performance, always use net-of-fees returns unless explicitly presenting gross figures with clear labeling.",
      "Past performance is not indicative of future results — this disclaimer must be stated in every performance discussion.",
      "Do not cherry-pick time periods. Always present performance for standard periods: YTD, 1-year, 3-year, 5-year, and since inception.",
      "Benchmark comparisons must use appropriate indices. Do not compare private credit returns to equity benchmarks.",
      "Hypothetical or backtested performance must be clearly labeled as such with methodology disclosures.",
      "IRR and multiple-on-invested-capital (MOIC) figures must be sourced from the latest quarterly report reviewed by the fund administrator.",
      "Do not make forward-looking statements about expected returns. Use language like 'our target return range' with appropriate disclaimers.",
    ],
  },
  {
    title: "Gifts & Entertainment",
    category: "Ethics",
    content: [
      "Business entertainment expenses must be reasonable and documented. Maximum per-person meal expense: $150.",
      "Gifts to RIA personnel must not exceed $100 per person per year in aggregate value.",
      "All gifts and entertainment must be logged in the compliance system within 5 business days.",
      "Gifts of cash or cash equivalents (gift cards) are strictly prohibited regardless of amount.",
      "Event sponsorships and conference attendance must be pre-approved by the compliance team.",
      "Do not provide entertainment that could be perceived as an attempt to influence an advisor's investment decisions.",
    ],
  },
  {
    title: "Conflicts of Interest",
    category: "Ethics",
    content: [
      "Disclose any personal relationships with RIA contacts to the CCO immediately upon discovery.",
      "Personal investments in competing funds or strategies must be pre-cleared by compliance.",
      "Do not accept outside business activities or board positions without written approval from the compliance team.",
      "If you become aware of a potential conflict of interest involving any team member, report it to the CCO confidentially.",
      "Referral fees or revenue-sharing arrangements must be documented and approved prior to implementation.",
    ],
  },
];

interface ComplianceGateModalProps {
  userName: string;
  onAccept: () => void;
}

export function ComplianceGateModal({ userName, onAccept }: ComplianceGateModalProps) {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [signing, setSigning] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Use IntersectionObserver to detect when sentinel is visible
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasScrolledToBottom(true);
          observer.disconnect();
        }
      },
      { threshold: 0.8 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const handleAccept = useCallback(async () => {
    setSigning(true);
    // Small delay for UX
    await new Promise(r => setTimeout(r, 600));
    onAccept();
  }, [onAccept]);

  return (
    <div className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl border bg-card shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b bg-sidebar-background text-sidebar-foreground">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <Shield className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-sidebar-accent-foreground font-display tracking-tight">
                Signl IR Compliance Manual
              </h1>
              <p className="text-xs text-sidebar-muted">
                Required reading before accessing the platform
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 p-2.5 rounded-md bg-warning/10 border border-warning/20">
            <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
            <p className="text-[11px] text-warning">
              Welcome, <span className="font-semibold">{userName}</span>. You must review and accept all firm policies below before continuing.
            </p>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-hidden relative" ref={scrollContainerRef}>
          <ScrollArea className="h-[50vh]">
            <div className="px-6 py-5 space-y-6">
              {policies.map((policy, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary shrink-0" />
                    <h3 className="text-sm font-semibold">{policy.title}</h3>
                    <Badge variant="outline" className="text-[9px] ml-auto shrink-0">
                      {policy.category}
                    </Badge>
                  </div>
                  <ol className="space-y-1.5 pl-6">
                    {policy.content.map((rule, i) => (
                      <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                        <span className="text-foreground font-display font-medium shrink-0 w-4 text-right">{i + 1}.</span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}

              {/* Bottom sentinel + signature */}
              <div className="pt-4 border-t space-y-4">
                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold">Digital Attestation</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    By clicking "I Accept & Sign" below, I, <span className="font-semibold text-foreground">{userName}</span>,
                    acknowledge that I have read, understood, and agree to comply with all policies outlined in the
                    Signl IR Compliance Manual. I understand that violations may result in disciplinary action,
                    including termination and regulatory referral.
                  </p>
                </div>
                <div ref={sentinelRef} className="h-1" />
              </div>
            </div>
          </ScrollArea>

          {/* Scroll indicator */}
          {!hasScrolledToBottom && (
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-card to-transparent pointer-events-none flex items-end justify-center pb-2">
              <span className="text-[10px] text-muted-foreground animate-pulse pointer-events-auto">
                ↓ Scroll to the bottom to accept
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-secondary/20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {hasScrolledToBottom ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span className="text-success font-medium">Manual reviewed — ready to sign</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4" />
                <span>Please scroll through the entire manual</span>
              </>
            )}
          </div>
          <Button
            size="lg"
            disabled={!hasScrolledToBottom || signing}
            onClick={handleAccept}
            className="gap-2 font-semibold"
          >
            {signing ? (
              <>
                <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Signing…
              </>
            ) : (
              <>
                <Shield className="h-4 w-4" />
                I Accept & Sign
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
