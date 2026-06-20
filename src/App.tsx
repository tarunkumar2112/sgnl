import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ActivityProvider } from "@/contexts/ActivityContext";
import { ImpersonateProvider } from "@/contexts/ImpersonateContext";
import { TeamProvider } from "@/contexts/TeamContext";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import { AuthGuard } from "@/components/AuthGuard";
import { CRMLayout } from "@/components/CRMLayout";
import Auth from "./pages/Auth";
import Index from "./pages/Index";
import Firms from "./pages/Firms";
import Advisors from "./pages/Advisors";
import Pipeline from "./pages/Pipeline";
import Intel from "./pages/Intel";
import Overview from "./pages/Overview";
import Settings from "./pages/Settings";
import Tasks from "./pages/Tasks";

import TeamManagement from "./pages/TeamManagement";
import Compliance from "./pages/Compliance";
import ComplianceManual from "./pages/ComplianceManual";
import HubSpotSyncPrep from "./pages/HubSpotSyncPrep";
import ProspectAdvisors from "./pages/ProspectAdvisors";
import FamilyOffices from "./pages/FamilyOffices";
import GeoOverview from "./pages/GeoOverview";
import FundContacts from "./pages/FundContacts";
import ServiceProviders from "./pages/ServiceProviders";
import Opportunities from "./pages/Opportunities";
import LinkedInMatcher from "./pages/LinkedInMatcher";

import FundReport from "./pages/FundReport";
import ShareReport from "./pages/ShareReport";
import ProjectSummary from "./pages/ProjectSummary";
import StrategyOverview from "./pages/StrategyOverview";
import ModelPortfolioShare from "./pages/ModelPortfolioShare";
import EmailTracker from "./pages/EmailTracker";
import Sequences from "./pages/Sequences";
import NotFound from "./pages/NotFound";
import ImportContacts from "./pages/ImportContacts";
import Investors from "./pages/Investors";
import ClientFirms from "./pages/ClientFirms";
import ClientAdvisors from "./pages/ClientAdvisors";
import Communications from "./pages/Communications";
import CollateralCreator from "./pages/CollateralCreator";
import SavedCollateral from "./pages/SavedCollateral";
import DailySignals from "./pages/DailySignals";
import LeadLifecycle from "./pages/LeadLifecycle";
import CommunicationApprovals from "./pages/CommunicationApprovals";
import AgentStatus from "./pages/AgentStatus";
import AgentWorkforce from "./pages/AgentWorkforce";

import KPCOverview from "./pages/collateral/KPCOverview";
import DiligenceProcess from "./pages/collateral/DiligenceProcess";
import PrismPlatform from "./pages/collateral/PrismPlatform";
import OnboardingProcess from "./pages/collateral/OnboardingProcess";
import PreIPOEquity from "./pages/collateral/PreIPOEquity";
import SeriesAPR from "./pages/collateral/SeriesAPR";
import AgenticPartner from "./pages/collateral/AgenticPartner";
import XBRInvestmentSummary from "./pages/XBRInvestmentSummary";
import XBRReport from "./pages/XBRReport";
import XBRSummary2 from "./pages/XBRSummary2";
import CRMRoadmapDeck from "./pages/CRMRoadmapDeck";
import TechStack from "./pages/collateral/TechStack";
import SgnlStack from "./pages/collateral/SgnlStack";
import CompetitivePositioning from "./pages/collateral/CompetitivePositioning";
import MarketingCollateral from "./pages/MarketingCollateral";
import Deck from "./pages/Deck";
import AdvisorDeck from "./pages/AdvisorDeck";
import HFManagerDeck from "./pages/HFManagerDeck";
import PrimeBrokerDeck from "./pages/PrimeBrokerDeck";
import ClearSgnlBrandkit from "./pages/ClearSgnlBrandkit";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TeamProvider>
      <ImpersonateProvider>
      <ActivityProvider>
        <Toaster />
        <Sonner />
        <OnboardingFlow />
        <BrowserRouter>
          <TooltipProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/share/:token" element={<ShareReport />} />
              <Route path="/reports/:slug" element={<FundReport />} />
              <Route path="/portfolios/:slug" element={<ModelPortfolioShare />} />
              <Route path="/strategy-overview" element={<CRMLayout><StrategyOverview /></CRMLayout>} />
              <Route path="/collateral/overview" element={<CRMLayout><KPCOverview /></CRMLayout>} />
              <Route path="/collateral/diligence" element={<CRMLayout><DiligenceProcess /></CRMLayout>} />
              <Route path="/collateral/prism-platform" element={<CRMLayout><PrismPlatform /></CRMLayout>} />
              <Route path="/collateral/onboarding" element={<CRMLayout><OnboardingProcess /></CRMLayout>} />
              <Route path="/collateral/pre-ipo-equity" element={<CRMLayout><PreIPOEquity /></CRMLayout>} />
              <Route path="/collateral/series-a-pr" element={<CRMLayout><SeriesAPR /></CRMLayout>} />
              <Route path="/collateral/agentic-partner" element={<CRMLayout><AgenticPartner /></CRMLayout>} />
              <Route path="/collateral/xbr-investment-summary" element={<CRMLayout><XBRInvestmentSummary /></CRMLayout>} />
              <Route path="/collateral/xbr-report" element={<CRMLayout><XBRReport /></CRMLayout>} />
              <Route path="/collateral/xbr-summary-2" element={<CRMLayout><XBRSummary2 /></CRMLayout>} />
              <Route path="/collateral/crm-roadmap" element={<CRMLayout><CRMRoadmapDeck /></CRMLayout>} />
              <Route path="/collateral/tech-stack" element={<CRMLayout><TechStack /></CRMLayout>} />
              <Route path="/collateral/sgnl-stack" element={<CRMLayout><SgnlStack /></CRMLayout>} />
              <Route path="/collateral/competitive-positioning" element={<CRMLayout><CompetitivePositioning /></CRMLayout>} />
              <Route path="/deck" element={<CRMLayout><Deck /></CRMLayout>} />
              <Route path="/advisor-deck" element={<CRMLayout><AdvisorDeck /></CRMLayout>} />
              <Route path="/hf-manager-teaser" element={<CRMLayout><HFManagerDeck /></CRMLayout>} />
              <Route path="/prime-broker-teaser" element={<CRMLayout><PrimeBrokerDeck /></CRMLayout>} />
              <Route path="/clear-sgnl-brandkit" element={<ClearSgnlBrandkit />} />
              <Route path="/*" element={
                <AuthGuard>
                  <Routes>
                    <Route path="/dashboard" element={<Index />} />
                    <Route path="/firms" element={<Firms />} />
                    <Route path="/advisors" element={<Advisors />} />
                    <Route path="/prospect-advisors" element={<ProspectAdvisors />} />
                    <Route path="/family-offices" element={<FamilyOffices />} />
                    <Route path="/fund-contacts" element={<FundContacts />} />
                    <Route path="/service-providers" element={<ServiceProviders />} />
                    <Route path="/investors" element={<Investors />} />
                    <Route path="/client-firms" element={<ClientFirms />} />
                    <Route path="/client-advisors" element={<ClientAdvisors />} />
                    <Route path="/pipeline" element={<Pipeline />} />
                    <Route path="/intel" element={<Intel />} />
                    <Route path="/opportunities" element={<Opportunities />} />
                    <Route path="/linkedin-matcher" element={<LinkedInMatcher />} />
                    <Route path="/overview" element={<Overview />} />
                    <Route path="/geo" element={<GeoOverview />} />
                    <Route path="/tasks" element={<Tasks />} />
                    
                    <Route path="/team" element={<TeamManagement />} />
                    <Route path="/compliance" element={<Compliance />} />
                    <Route path="/compliance-manual" element={<ComplianceManual />} />
                    <Route path="/project-summary" element={<ProjectSummary />} />
                    <Route path="/email-tracker" element={<EmailTracker />} />
                    <Route path="/sequences" element={<Sequences />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/hubspot-sync-prep" element={<HubSpotSyncPrep />} />
                    <Route path="/import-contacts" element={<ImportContacts />} />
                    <Route path="/communications" element={<Communications />} />
                    <Route path="/collateral-creator" element={<CollateralCreator />} />
                    <Route path="/collateral" element={<MarketingCollateral />} />
                    <Route path="/collateral/saved/:id" element={<SavedCollateral />} />
                    <Route path="/daily-signals" element={<DailySignals />} />
                    <Route path="/lead-lifecycle" element={<LeadLifecycle />} />
                    <Route path="/communication-approvals" element={<CommunicationApprovals />} />
                    <Route path="/agent-status" element={<AgentStatus />} />
                    <Route path="/agent-workforce" element={<AgentWorkforce />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </AuthGuard>
              } />
            </Routes>
          </TooltipProvider>
        </BrowserRouter>
      </ActivityProvider>
      </ImpersonateProvider>
    </TeamProvider>
  </QueryClientProvider>
);

export default App;
