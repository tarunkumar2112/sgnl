import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ExternalLink } from "lucide-react";

export interface InvestorSourceMetadata {
  source?: string;
  url?: string;
  verified_at?: string;
  notes?: string;
}

interface InvestorStatusBadgeProps {
  netWorth: number | null | undefined;
  sourceMetadata?: InvestorSourceMetadata | null;
  className?: string;
}

type Tier = { label: string; className: string } | null;

function getTier(netWorth: number | null | undefined): Tier {
  if (netWorth == null) return null;
  if (netWorth > 2_700_000) {
    return {
      label: "SGNL: QC",
      className:
        "bg-[hsl(45_70%_52%/0.10)] text-[hsl(45_70%_38%)] border-[hsl(45_70%_52%/0.5)] dark:text-[hsl(45_80%_70%)]",
    };
  }
  if (netWorth >= 1_000_000) {
    return {
      label: "SGNL: HNW",
      className:
        "bg-[hsl(220_8%_60%/0.10)] text-[hsl(220_8%_35%)] border-[hsl(220_8%_60%/0.5)] dark:text-[hsl(220_8%_75%)]",
    };
  }
  return null;
}

function formatVerified(iso?: string) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function InvestorStatusBadge({ netWorth, sourceMetadata, className }: InvestorStatusBadgeProps) {
  const tier = getTier(netWorth);
  if (!tier) return null;

  const verified = formatVerified(sourceMetadata?.verified_at);
  const hasMeta = !!(sourceMetadata?.source || sourceMetadata?.url || verified || sourceMetadata?.notes);

  const badge = (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider cursor-default",
        tier.className,
        className,
      )}
    >
      {tier.label}
    </span>
  );

  if (!hasMeta) return badge;

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>{badge}</TooltipTrigger>
        <TooltipContent side="top" align="start" className="max-w-xs p-3 space-y-1.5">
          {sourceMetadata?.source && (
            <div className="flex justify-between gap-4 text-[11px]">
              <span className="text-muted-foreground uppercase tracking-wider">Source</span>
              <span className="font-medium">{sourceMetadata.source}</span>
            </div>
          )}
          {verified && (
            <div className="flex justify-between gap-4 text-[11px]">
              <span className="text-muted-foreground uppercase tracking-wider">Verified</span>
              <span className="font-medium">{verified}</span>
            </div>
          )}
          {sourceMetadata?.notes && (
            <div className="text-[11px] pt-1 border-t border-border/50 text-muted-foreground">
              {sourceMetadata.notes}
            </div>
          )}
          {sourceMetadata?.url && (
            <a
              href={sourceMetadata.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline pt-1"
            >
              View Filing <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export default InvestorStatusBadge;
