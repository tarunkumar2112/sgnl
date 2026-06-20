import { ExternalLink, Mail, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type InvestorTier = "QC" | "HNW" | null | undefined;

export interface LeadCardData {
  full_name: string;
  job_title?: string | null;
  firm_name?: string | null;
  email?: string | null;
  city?: string | null;
  state?: string | null;
  investor_tier?: InvestorTier;
  source_link?: string | null;
  source_label?: string | null;
}

interface LeadCardProps {
  lead: LeadCardData;
  onClick?: () => void;
  className?: string;
}

function TierBadge({ tier }: { tier: InvestorTier }) {
  if (tier !== "QC" && tier !== "HNW") return null;

  const styles =
    tier === "QC"
      ? "bg-[hsl(45_70%_52%/0.10)] text-[hsl(45_70%_38%)] border-[hsl(45_70%_52%/0.5)] dark:text-[hsl(45_80%_70%)]"
      : "bg-[hsl(220_8%_60%/0.10)] text-[hsl(220_8%_35%)] border-[hsl(220_8%_60%/0.5)] dark:text-[hsl(220_8%_75%)]";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
        styles,
      )}
    >
      SGNL: {tier}
    </span>
  );
}

export function LeadCard({ lead, onClick, className }: LeadCardProps) {
  const initials = lead.full_name
    .split(/\s+/)
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const location = [lead.city, lead.state].filter(Boolean).join(", ");

  return (
    <Card
      onClick={onClick}
      className={cn(
        "group relative p-4 border border-border bg-card hover:border-foreground/20 hover:shadow-sm transition-all cursor-pointer rounded-md",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-sm bg-muted flex items-center justify-center shrink-0 text-[11px] font-semibold tracking-wider text-muted-foreground">
          {initials || "—"}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground truncate leading-tight">
                {lead.full_name}
              </h3>
              {(lead.job_title || lead.firm_name) && (
                <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                  {[lead.job_title, lead.firm_name].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <TierBadge tier={lead.investor_tier} />
              {lead.source_link && (
                <a
                  href={lead.source_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  title={lead.source_label ? `Source: ${lead.source_label}` : "View source"}
                  className="text-muted-foreground hover:text-foreground transition-colors p-0.5"
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          {(lead.email || location) && (
            <div className="flex items-center gap-3 mt-2 pt-2 border-t border-border/60 text-[11px] text-muted-foreground">
              {lead.email && (
                <span className="flex items-center gap-1 min-w-0 truncate">
                  <Mail className="h-3 w-3 shrink-0" />
                  <span className="truncate">{lead.email}</span>
                </span>
              )}
              {location && (
                <span className="flex items-center gap-1 shrink-0">
                  <MapPin className="h-3 w-3" />
                  {location}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

export default LeadCard;
