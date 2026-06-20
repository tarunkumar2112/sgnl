import { CRMLayout } from "@/components/CRMLayout";
import { EmailTrackerPanel } from "@/components/EmailTrackerPanel";
import { useSidebarMode } from "@/hooks/useSidebarMode";

export default function EmailTracker() {
  const mode = useSidebarMode();
  const isClientMode = mode === "clients";

  return (
    <CRMLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-bold text-foreground tracking-tight">
            {isClientMode ? "Client Email Tracker" : "Email Tracker"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isClientMode
              ? "Email activity for existing client relationships"
              : "All outbound email activity — fund updates, collateral, and sequences"}
          </p>
        </div>
        <EmailTrackerPanel />
      </div>
    </CRMLayout>
  );
}
