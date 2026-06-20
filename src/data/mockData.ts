export type Firm = {
  id: string;
  name: string;
  crd: string;
  aum: number;
  aumDisplay: string;
  custodian: string;
  tier: 1 | 2 | 3;
  city: string;
  state: string;
  advisorCount: number;
  status: "Active" | "Prospect" | "Inactive";
  lastContacted: string; // ISO date
};

export type Advisor = {
  id: string;
  firmId: string;
  firmName: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  aum: string;
  tier: 1 | 2 | 3;
  lastContacted: string;
  allocations: { fund: string; amount: string; date: string }[];
  timeline: { type: "note" | "email" | "call" | "meeting"; content: string; date: string; user: string }[];
};

export type KanbanDeal = {
  id: string;
  firmName: string;
  advisorName: string;
  fund: string;
  amount: string;
  stage: string;
  lastActivity: string;
  probability: number;
};

export const firms: Firm[] = [
  { id: "f1", name: "Harrington Wealth Partners", crd: "158234", aum: 2400000000, aumDisplay: "$2.4B", custodian: "Schwab", tier: 1, city: "San Francisco", state: "CA", advisorCount: 12, status: "Active", lastContacted: "2026-03-01" },
  { id: "f2", name: "Pacific Coast Advisors", crd: "267891", aum: 1800000000, aumDisplay: "$1.8B", custodian: "Fidelity", tier: 1, city: "Los Angeles", state: "CA", advisorCount: 8, status: "Active", lastContacted: "2026-02-28" },
  { id: "f3", name: "Summit Financial Group", crd: "345612", aum: 750000000, aumDisplay: "$750M", custodian: "Pershing", tier: 2, city: "Denver", state: "CO", advisorCount: 6, status: "Active", lastContacted: "2026-02-15" },
  { id: "f4", name: "Meridian Capital Advisors", crd: "423178", aum: 520000000, aumDisplay: "$520M", custodian: "Schwab", tier: 2, city: "Chicago", state: "IL", advisorCount: 5, status: "Prospect", lastContacted: "2026-01-20" },
  { id: "f5", name: "Coastal Advisory Group", crd: "534289", aum: 380000000, aumDisplay: "$380M", custodian: "TD Ameritrade", tier: 2, city: "Miami", state: "FL", advisorCount: 4, status: "Prospect", lastContacted: "2026-01-05" },
  { id: "f6", name: "Evergreen Wealth Management", crd: "612345", aum: 1200000000, aumDisplay: "$1.2B", custodian: "Fidelity", tier: 1, city: "Seattle", state: "WA", advisorCount: 9, status: "Active", lastContacted: "2026-03-03" },
  { id: "f7", name: "Atlas Investment Counsel", crd: "723456", aum: 290000000, aumDisplay: "$290M", custodian: "Schwab", tier: 2, city: "Boston", state: "MA", advisorCount: 3, status: "Active", lastContacted: "2026-02-10" },
  { id: "f8", name: "Pinnacle Family Advisors", crd: "834567", aum: 4100000000, aumDisplay: "$4.1B", custodian: "Goldman Sachs", tier: 1, city: "New York", state: "NY", advisorCount: 18, status: "Active", lastContacted: "2026-03-04" },
  { id: "f9", name: "Redwood Capital Partners", crd: "945678", aum: 180000000, aumDisplay: "$180M", custodian: "Pershing", tier: 3, city: "Portland", state: "OR", advisorCount: 2, status: "Inactive", lastContacted: "2025-11-15" },
  { id: "f10", name: "Blue Harbor Wealth", crd: "105678", aum: 650000000, aumDisplay: "$650M", custodian: "Fidelity", tier: 2, city: "San Diego", state: "CA", advisorCount: 5, status: "Prospect", lastContacted: "2026-01-28" },
];

export const advisors: Advisor[] = [
  {
    id: "a1", firmId: "f1", firmName: "Harrington Wealth Partners", name: "William Harrington III", title: "Managing Partner", email: "wh@harringtonwp.com", phone: "+1 415-555-0101", aum: "$840M", tier: 1, lastContacted: "2026-03-01",
    allocations: [
      { fund: "Signl Real Estate Fund III", amount: "$5.2M", date: "2024-06" },
      { fund: "Signl Private Credit Fund II", amount: "$3.8M", date: "2024-09" },
    ],
    timeline: [
      { type: "call", content: "Discussed RE Fund IV allocation. Interested in $8M commitment.", date: "2026-03-01", user: "Sarah K." },
      { type: "email", content: "Sent Q4 2025 performance report and Fund IV deck.", date: "2026-02-25", user: "Sarah K." },
      { type: "meeting", content: "In-person at SF office. Reviewed portfolio performance.", date: "2026-02-10", user: "Michael T." },
      { type: "note", content: "Prefers quarterly reporting. Key decision-maker for alts allocation.", date: "2026-01-15", user: "Sarah K." },
    ],
  },
  {
    id: "a2", firmId: "f1", firmName: "Harrington Wealth Partners", name: "Elizabeth Chen", title: "Director of Alternatives", email: "echen@harringtonwp.com", phone: "+1 415-555-0102", aum: "$420M", tier: 1, lastContacted: "2026-02-28",
    allocations: [
      { fund: "Signl Growth Equity Fund I", amount: "$2.5M", date: "2023-03" },
    ],
    timeline: [
      { type: "email", content: "Follow-up on Infrastructure Fund I materials.", date: "2026-02-28", user: "Sarah K." },
      { type: "call", content: "Initial interest in infrastructure strategy.", date: "2026-02-20", user: "Michael T." },
    ],
  },
  {
    id: "a3", firmId: "f2", firmName: "Pacific Coast Advisors", name: "Rebecca Torres", title: "Chief Investment Officer", email: "rtorres@pacificcoast.com", phone: "+1 310-555-0201", aum: "$620M", tier: 1, lastContacted: "2026-02-28",
    allocations: [
      { fund: "Signl Real Estate Fund II", amount: "$4.0M", date: "2022-05" },
      { fund: "Signl Real Estate Fund III", amount: "$6.5M", date: "2024-04" },
    ],
    timeline: [
      { type: "meeting", content: "Quarterly review. Very positive on RE performance.", date: "2026-02-28", user: "Michael T." },
      { type: "note", content: "Looking to increase real estate allocation by 15% in 2026.", date: "2026-02-28", user: "Michael T." },
    ],
  },
  {
    id: "a4", firmId: "f3", firmName: "Summit Financial Group", name: "David Chen", title: "Portfolio Manager", email: "dchen@summitfg.com", phone: "+1 720-555-0301", aum: "$310M", tier: 2, lastContacted: "2026-02-15",
    allocations: [
      { fund: "Signl Private Credit Fund I", amount: "$2.0M", date: "2021-08" },
    ],
    timeline: [
      { type: "call", content: "Discussed Credit Fund II. Wants more detail on default rates.", date: "2026-02-15", user: "Sarah K." },
    ],
  },
  {
    id: "a5", firmId: "f4", firmName: "Meridian Capital Advisors", name: "James Calloway", title: "Senior Advisor", email: "jcalloway@meridiancap.com", phone: "+1 312-555-0401", aum: "$280M", tier: 2, lastContacted: "2026-01-20",
    allocations: [],
    timeline: [
      { type: "email", content: "Sent introductory materials and Fund IV overview.", date: "2026-01-20", user: "Sarah K." },
      { type: "note", content: "Met at CAIS conference. Expressed interest in workforce housing.", date: "2026-01-15", user: "Michael T." },
    ],
  },
  {
    id: "a6", firmId: "f8", firmName: "Pinnacle Family Advisors", name: "Lisa Nguyen", title: "Head of Private Markets", email: "lnguyen@pinnaclefa.com", phone: "+1 212-555-0801", aum: "$1.2B", tier: 1, lastContacted: "2026-03-04",
    allocations: [
      { fund: "Signl Real Estate Fund II", amount: "$8.0M", date: "2022-03" },
      { fund: "Signl Real Estate Fund III", amount: "$12.0M", date: "2024-02" },
      { fund: "Signl Private Credit Fund II", amount: "$5.0M", date: "2024-11" },
    ],
    timeline: [
      { type: "call", content: "Confirmed $15M soft circle for RE Fund IV.", date: "2026-03-04", user: "Michael T." },
      { type: "meeting", content: "NYC dinner. Discussed fund strategy and pipeline.", date: "2026-02-20", user: "Michael T." },
      { type: "email", content: "Sent Data Room access for RE Fund IV.", date: "2026-02-15", user: "Sarah K." },
    ],
  },
];

export const kanbanDeals: KanbanDeal[] = [
  { id: "d1", firmName: "Meridian Capital Advisors", advisorName: "James Calloway", fund: "Signl RE Fund IV", amount: "$3M", stage: "Prospecting", lastActivity: "Jan 20", probability: 10 },
  { id: "d2", firmName: "Coastal Advisory Group", advisorName: "Sarah Mitchell", fund: "Signl RE Fund IV", amount: "$2M", stage: "Prospecting", lastActivity: "Jan 5", probability: 5 },
  { id: "d3", firmName: "Blue Harbor Wealth", advisorName: "Mark Stevens", fund: "Signl Credit Fund II", amount: "$4M", stage: "Engaged", lastActivity: "Feb 12", probability: 20 },
  { id: "d4", firmName: "Summit Financial Group", advisorName: "David Chen", fund: "Signl Credit Fund II", amount: "$3.5M", stage: "Engaged", lastActivity: "Feb 15", probability: 25 },
  { id: "d5", firmName: "Atlas Investment Counsel", advisorName: "Tom Bradley", fund: "Signl RE Fund IV", amount: "$2.5M", stage: "Engaged", lastActivity: "Feb 10", probability: 20 },
  { id: "d6", firmName: "Pacific Coast Advisors", advisorName: "Rebecca Torres", fund: "Signl RE Fund IV", amount: "$8M", stage: "Reviewing", lastActivity: "Feb 28", probability: 50 },
  { id: "d7", firmName: "Evergreen Wealth Mgmt", advisorName: "Michael Park", fund: "Signl Infra Fund I", amount: "$5M", stage: "Reviewing", lastActivity: "Mar 1", probability: 45 },
  { id: "d8", firmName: "Pinnacle Family Advisors", advisorName: "Lisa Nguyen", fund: "Signl RE Fund IV", amount: "$15M", stage: "Committed", lastActivity: "Mar 4", probability: 75 },
  { id: "d9", firmName: "Harrington Wealth Partners", advisorName: "William Harrington III", fund: "Signl RE Fund IV", amount: "$8M", stage: "Committed", lastActivity: "Mar 1", probability: 70 },
  { id: "d10", firmName: "Harrington Wealth Partners", advisorName: "Elizabeth Chen", fund: "Signl Infra Fund I", amount: "$4M", stage: "Closed/Funded", lastActivity: "Mar 3", probability: 90 },
];

export const kanbanStages = [
  "Prospecting",
  "Engaged",
  "Reviewing",
  "Committed",
  "Closed/Funded",
];

// Active pipeline excludes won/archived deals. Use for totals + kanban columns.
export const ACTIVE_PIPELINE_STAGES = [
  "Prospecting",
  "Engaged",
  "Reviewing",
  "Committed",
] as const;
