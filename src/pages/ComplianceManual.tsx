import { useState, useMemo } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useTeam } from "@/contexts/TeamContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Search, BookOpen, CheckCircle2, Clock, FileText } from "lucide-react";

type PolicySection = {
  key: string;
  title: string;
  category: string;
  content: string[];
};

const policies: PolicySection[] = [
  {
    key: "comm-rias",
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
    key: "mktg-approvals",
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
    key: "data-privacy",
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
    key: "model-performance",
    title: "Model Performance Discussions",
    category: "Performance & Reporting",
    content: [
      "When discussing model performance, always use net-of-fees returns unless explicitly presenting gross figures with clear labeling.",
      "Past performance is not indicative of future results — this disclaimer must be stated in every performance discussion.",
      "Do not cherry-pick time periods. Always present performance for standard periods: YTD, 1-year, 3-year, 5-year, and since inception.",
      "Benchmark comparisons must use appropriate indices. Do not compare private credit returns to equity benchmarks.",
      "Hypothetical or backtested performance must be clearly labeled as such with methodology disclosures.",
      "When asked about specific model returns verbally, direct the advisor to the latest approved fact sheet rather than quoting numbers from memory.",
      "IRR and multiple-on-invested-capital (MOIC) figures must be sourced from the latest quarterly report reviewed by the fund administrator.",
      "Do not make forward-looking statements about expected returns. Use language like 'our target return range' with appropriate disclaimers.",
    ],
  },
  {
    key: "gifts-entertainment",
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
    key: "conflicts-interest",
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

type Attestation = {
  policyKey: string;
  attestedAt: string;
  memberName: string;
};

const ComplianceManual = () => {
  const { currentUser } = useTeam();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [attestations, setAttestations] = useState<Attestation[]>([
    { policyKey: "data-privacy", attestedAt: "2026-02-15T10:00:00Z", memberName: "Sean Westley" },
    { policyKey: "comm-rias", attestedAt: "2026-02-20T14:30:00Z", memberName: "Sean Westley" },
  ]);

  const filteredPolicies = useMemo(() => {
    if (!searchQuery.trim()) return policies;
    const q = searchQuery.toLowerCase();
    return policies.filter(
      p =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.content.some(c => c.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const isAttested = (policyKey: string) =>
    attestations.some(a => a.policyKey === policyKey && a.memberName === currentUser.name);

  const getAttestation = (policyKey: string) =>
    attestations.find(a => a.policyKey === policyKey && a.memberName === currentUser.name);

  const handleAttest = (policy: PolicySection) => {
    const newAttestation: Attestation = {
      policyKey: policy.key,
      attestedAt: new Date().toISOString(),
      memberName: currentUser.name,
    };
    setAttestations(prev => [...prev, newAttestation]);
    toast({
      title: "Policy acknowledged",
      description: `Your attestation for "${policy.title}" has been recorded.`,
    });
  };

  const highlightMatch = (text: string) => {
    if (!searchQuery.trim()) return text;
    const regex = new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-warning/30 text-foreground rounded px-0.5">{part}</mark>
      ) : (
        part
      )
    );
  };

  const attestedCount = policies.filter(p => isAttested(p.key)).length;

  return (
    <CRMLayout>
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Compliance Manual
            </h1>
            <p className="text-muted-foreground text-xs mt-0.5">
              Signl IR — Firm Policies & Attestation Log
            </p>
          </div>
          <Badge variant="outline" className="text-xs gap-1.5">
            <CheckCircle2 className="h-3 w-3 text-success" />
            {attestedCount}/{policies.length} Attested
          </Badge>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search policies — try 'Model Performance', 'gifts', 'data privacy'..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-9 text-sm"
          />
        </div>

        {filteredPolicies.length === 0 ? (
          <Card className="shadow-none border">
            <CardContent className="p-8 text-center">
              <Search className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No policies match "{searchQuery}"</p>
            </CardContent>
          </Card>
        ) : (
          <Accordion type="multiple" className="space-y-2">
            {filteredPolicies.map(policy => {
              const attested = isAttested(policy.key);
              const attestation = getAttestation(policy.key);
              return (
                <AccordionItem
                  key={policy.key}
                  value={policy.key}
                  className="border rounded-lg px-0 overflow-hidden"
                >
                  <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-secondary/30 [&[data-state=open]]:bg-secondary/20">
                    <div className="flex items-center gap-3 text-left">
                      <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{highlightMatch(policy.title)}</span>
                          {attested && (
                            <Badge variant="outline" className="text-[10px] bg-success/10 text-success border-success/30 gap-1 shrink-0">
                              <CheckCircle2 className="h-2.5 w-2.5" /> Attested
                            </Badge>
                          )}
                        </div>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{policy.category}</span>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    <div className="space-y-3 pt-2">
                      <ol className="space-y-2.5">
                        {policy.content.map((rule, i) => (
                          <li key={i} className="flex gap-2.5 text-xs leading-relaxed">
                            <span className="text-muted-foreground font-display font-medium shrink-0 w-5 text-right">{i + 1}.</span>
                            <span>{highlightMatch(rule)}</span>
                          </li>
                        ))}
                      </ol>

                      <div className="pt-3 border-t flex items-center justify-between">
                        {attested && attestation ? (
                          <div className="flex items-center gap-2 text-xs text-success">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>
                              Acknowledged by <span className="font-medium">{attestation.memberName}</span> on{" "}
                              <span className="font-display">{format(new Date(attestation.attestedAt), "MMM d, yyyy 'at' h:mm a")}</span>
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            <span>Not yet acknowledged</span>
                          </div>
                        )}
                        {!attested && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/10"
                            onClick={() => handleAttest(policy)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            I have read and understand this policy
                          </Button>
                        )}
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        )}
      </div>
    </CRMLayout>
  );
};

export default ComplianceManual;
