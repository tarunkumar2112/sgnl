import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { CRMSidebar } from "@/components/CRMSidebar";
import { QuickLogModal } from "@/components/QuickLogModal";
import { GlobalSearch } from "@/components/GlobalSearch";
import { ImpersonateDropdown } from "@/components/ImpersonateDropdown";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Bell } from "lucide-react";
import { SignalLogoPrimary } from "@/components/SignalLogoComplete";

export function CRMLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full">
        <CRMSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="shrink-0 glass border-b border-signal/20">
            {/* Top bar: trigger + actions */}
            <div className="h-12 flex items-center justify-between px-4">
              <SidebarTrigger />
              <div className="flex items-center gap-2" data-tour="global-search">
                <ImpersonateDropdown />
                <GlobalSearch />
                <ThemeToggle />
                <button className="relative p-1.5 rounded hover:bg-secondary transition-colors">
                  <Bell className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-signal rounded-full" />
                </button>
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-[9px] font-semibold text-primary-foreground">SK</span>
                </div>
              </div>
            </div>
            {/* Centered logo + tagline */}
            <div className="flex flex-col items-center pb-3 -mt-1">
              <SignalLogoPrimary showTagline={false} />
              <span className="text-[14px] font-bold text-muted-foreground mt-1 tracking-wide">
                Client Intelligence Platform
              </span>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-3">
            {children}
          </main>
        </div>
      </div>
      <QuickLogModal />
    </SidebarProvider>
  );
}
