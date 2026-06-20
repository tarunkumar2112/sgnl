export type PrismStatus = "active" | "inactive" | "pending";

export type Product = {
  id: string;
  name: string;
  category: "Fund Strategy" | "Model Portfolio";
  strategy: string;
  assetClass: string;
  manager: string;
  riskProfile: "Conservative" | "Moderate" | "Aggressive" | "Multi-Strategy";
  reportType: "Factsheet" | "Summary";
  prismLinkId: string;
  prismExternalId: string;
  prismStatus: PrismStatus;
  prismVersionDate: string | null;
  lastSyncedAt: string | null;
  minimumInvestment: string;
  status: "Open" | "Closed" | "Limited";
  description: string;
  tags: string[];
};

export const products: Product[] = [
  { id: "p1", name: "Signl Private Credit Opportunity Fund", category: "Fund Strategy", strategy: "Alternatives", assetClass: "Private Credit", manager: "Signl Capital", riskProfile: "Moderate", reportType: "Factsheet", prismLinkId: "PRISM-1001", prismExternalId: "EXT-PC-001", prismStatus: "active", prismVersionDate: "2026-03-01T14:30:00Z", lastSyncedAt: "2026-03-04T09:15:00Z", minimumInvestment: "$250K", status: "Open", description: "Senior secured lending to middle-market companies with 8-12% target yield.", tags: ["Private Credit", "Income"] },
  { id: "p2", name: "Signl Real Estate Core-Plus Fund V", category: "Fund Strategy", strategy: "Real Assets", assetClass: "Real Estate", manager: "Signl Capital", riskProfile: "Moderate", reportType: "Factsheet", prismLinkId: "PRISM-1002", prismExternalId: "EXT-RE-002", prismStatus: "active", prismVersionDate: "2026-02-28T10:00:00Z", lastSyncedAt: "2026-03-04T09:15:00Z", minimumInvestment: "$500K", status: "Open", description: "Diversified core-plus real estate across multifamily, industrial, and office sectors.", tags: ["Real Estate", "Core-Plus"] },
  { id: "p3", name: "Signl Infrastructure Income Fund", category: "Fund Strategy", strategy: "Real Assets", assetClass: "Infrastructure", manager: "Signl Capital", riskProfile: "Conservative", reportType: "Summary", prismLinkId: "PRISM-1003", prismExternalId: "EXT-IF-003", prismStatus: "active", prismVersionDate: "2026-02-15T16:45:00Z", lastSyncedAt: "2026-03-03T11:30:00Z", minimumInvestment: "$500K", status: "Limited", description: "Infrastructure debt and equity with focus on energy transition and digital assets.", tags: ["Infrastructure", "Income"] },
  { id: "p4", name: "Signl Venture Growth Fund II", category: "Fund Strategy", strategy: "Alternatives", assetClass: "Venture/Growth", manager: "Signl Capital", riskProfile: "Aggressive", reportType: "Factsheet", prismLinkId: "PRISM-1004", prismExternalId: "EXT-VG-004", prismStatus: "inactive", prismVersionDate: "2025-12-01T08:00:00Z", lastSyncedAt: "2026-03-04T09:15:00Z", minimumInvestment: "$1M", status: "Closed", description: "Late-stage venture and growth equity in enterprise software and fintech.", tags: ["Venture", "Growth Equity"] },
  { id: "p5", name: "Signl Absolute Return Fund", category: "Fund Strategy", strategy: "Alternatives", assetClass: "Hedge Fund", manager: "Signl Capital", riskProfile: "Multi-Strategy", reportType: "Summary", prismLinkId: "PRISM-1005", prismExternalId: "EXT-AR-005", prismStatus: "active", prismVersionDate: "2026-03-03T12:00:00Z", lastSyncedAt: "2026-03-04T09:15:00Z", minimumInvestment: "$250K", status: "Open", description: "Multi-strategy absolute return targeting 6-8% with low correlation.", tags: ["Hedge Fund", "Absolute Return"] },
  { id: "p6", name: "BlackRock Private Credit Select", category: "Fund Strategy", strategy: "Alternatives", assetClass: "Private Credit", manager: "BlackRock", riskProfile: "Moderate", reportType: "Factsheet", prismLinkId: "PRISM-2001", prismExternalId: "EXT-BR-006", prismStatus: "active", prismVersionDate: "2026-02-20T09:30:00Z", lastSyncedAt: "2026-03-02T14:00:00Z", minimumInvestment: "$500K", status: "Open", description: "Diversified private credit across direct lending, mezzanine, and special situations.", tags: ["Private Credit", "Diversified"] },
  { id: "p7", name: "PIMCO Enhanced Short Duration", category: "Fund Strategy", strategy: "Fixed Income", assetClass: "Fixed Income", manager: "PIMCO", riskProfile: "Conservative", reportType: "Factsheet", prismLinkId: "PRISM-3001", prismExternalId: "EXT-PM-007", prismStatus: "active", prismVersionDate: "2026-03-04T07:00:00Z", lastSyncedAt: "2026-03-04T09:15:00Z", minimumInvestment: "$100K", status: "Open", description: "Short-duration bond strategy targeting yield enhancement over money markets.", tags: ["Fixed Income", "Short Duration"] },
  { id: "p8", name: "Tax-Loss Harvesting Core Equity", category: "Model Portfolio", strategy: "Tax-Loss Harvesting", assetClass: "Equity", manager: "Signl Capital", riskProfile: "Moderate", reportType: "Factsheet", prismLinkId: "PRISM-4001", prismExternalId: "EXT-TL-008", prismStatus: "active", prismVersionDate: "2026-03-02T11:00:00Z", lastSyncedAt: "2026-03-04T09:15:00Z", minimumInvestment: "$100K", status: "Open", description: "Direct indexing strategy with automated daily tax-loss harvesting on S&P 500.", tags: ["Tax-Loss Harvesting", "Equity"] },
  { id: "p9", name: "ESG Balanced Growth Model", category: "Model Portfolio", strategy: "ESG", assetClass: "Multi-Asset", manager: "Signl Capital", riskProfile: "Moderate", reportType: "Summary", prismLinkId: "PRISM-4002", prismExternalId: "EXT-ES-009", prismStatus: "active", prismVersionDate: "2026-02-25T13:00:00Z", lastSyncedAt: "2026-03-03T11:30:00Z", minimumInvestment: "$50K", status: "Open", description: "60/40 balanced portfolio using ESG-screened ETFs and direct bonds.", tags: ["ESG", "Balanced"] },
  { id: "p10", name: "Income Maximizer Model", category: "Model Portfolio", strategy: "Income", assetClass: "Multi-Asset", manager: "Signl Capital", riskProfile: "Moderate", reportType: "Factsheet", prismLinkId: "PRISM-4003", prismExternalId: "EXT-IM-010", prismStatus: "active", prismVersionDate: "2026-03-01T09:00:00Z", lastSyncedAt: "2026-03-04T09:15:00Z", minimumInvestment: "$100K", status: "Open", description: "High-yield model blending MLPs, REITs, preferred stock, and covered calls.", tags: ["Income", "Yield"] },
  { id: "p11", name: "Ultra-Short Duration Fixed Income", category: "Model Portfolio", strategy: "Fixed Income", assetClass: "Fixed Income", manager: "Signl Capital", riskProfile: "Conservative", reportType: "Summary", prismLinkId: "PRISM-4004", prismExternalId: "EXT-US-011", prismStatus: "inactive", prismVersionDate: "2025-11-15T10:00:00Z", lastSyncedAt: "2026-03-04T09:15:00Z", minimumInvestment: "$50K", status: "Open", description: "Conservative cash-plus strategy targeting 1-2% above money market rates.", tags: ["Fixed Income", "Conservative"] },
  { id: "p12", name: "Global Tactical Allocation Model", category: "Model Portfolio", strategy: "Tactical", assetClass: "Multi-Asset", manager: "Signl Capital", riskProfile: "Aggressive", reportType: "Factsheet", prismLinkId: "PRISM-4005", prismExternalId: "EXT-GT-012", prismStatus: "active", prismVersionDate: "2026-03-04T06:00:00Z", lastSyncedAt: "2026-03-04T09:15:00Z", minimumInvestment: "$250K", status: "Open", description: "Dynamic asset allocation model with monthly rebalancing across global markets.", tags: ["Tactical", "Global"] },
];

export const assetClasses = [...new Set(products.map(p => p.assetClass))];
export const managers = [...new Set(products.map(p => p.manager))];
export const reportTypes: ("Factsheet" | "Summary")[] = ["Factsheet", "Summary"];

// Predefined interest tags for advisors
export const productInterestTags = [
  "Private Credit",
  "Real Estate",
  "Infrastructure",
  "Venture/Growth",
  "Tax-Loss Harvesting",
  "ESG",
  "Income",
  "Fixed Income",
  "Hedge Fund",
  "Tactical",
];
