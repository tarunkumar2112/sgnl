import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const CATEGORY_OPTIONS = [
  { value: "all", label: "All" },
  { value: "hnw", label: "HNW" },
  { value: "family_office", label: "Family Office" },
  { value: "advisor", label: "Advisor" },
  { value: "firm", label: "Firm" },
] as const;

export type CategoryValue = (typeof CATEGORY_OPTIONS)[number]["value"];

interface Props {
  value: CategoryValue;
  onChange: (v: CategoryValue) => void;
  counts?: Record<string, number>;
}

export function CategoryFilterChips({ value, onChange, counts }: Props) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap px-4 py-2 border-b bg-secondary/10">
      {CATEGORY_OPTIONS.map((opt) => {
        const active = value === opt.value;
        const count = counts?.[opt.value];
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={cn(
              "transition-colors rounded-full",
              active ? "" : "opacity-70 hover:opacity-100"
            )}
          >
            <Badge
              variant={active ? "default" : "outline"}
              className="text-[10px] h-6 px-2.5 cursor-pointer gap-1"
            >
              {opt.label}
              {count !== undefined && (
                <span className={cn("text-[9px]", active ? "opacity-80" : "text-muted-foreground")}>
                  {count}
                </span>
              )}
            </Badge>
          </button>
        );
      })}
    </div>
  );
}
