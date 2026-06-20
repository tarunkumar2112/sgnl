import { useState, useMemo } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { US_STATE_PATHS, US_STATE_CENTROIDS } from "@/data/usStateData";

const STATE_NAMES: Record<string, string> = {
  AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",CO:"Colorado",
  CT:"Connecticut",DE:"Delaware",DC:"District of Columbia",FL:"Florida",GA:"Georgia",
  HI:"Hawaii",ID:"Idaho",IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",KY:"Kentucky",
  LA:"Louisiana",ME:"Maine",MD:"Maryland",MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",
  MS:"Mississippi",MO:"Missouri",MT:"Montana",NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",
  NJ:"New Jersey",NM:"New Mexico",NY:"New York",NC:"North Carolina",ND:"North Dakota",
  OH:"Ohio",OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",
  SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",VA:"Virginia",
  WA:"Washington",WV:"West Virginia",WI:"Wisconsin",WY:"Wyoming",
};

interface USMapProps {
  stateData: Array<{
    state: string;
    firms: number;
    wealthAdvisors: number;
    total: number;
  }>;
  maxTotal: number;
}

export function USMap({ stateData, maxTotal }: USMapProps) {
  const [hoveredState, setHoveredState] = useState<string | null>(null);

  const stateMap = useMemo(() => {
    const map = new Map<string, (typeof stateData)[0]>();
    stateData.forEach((s) => map.set(s.state, s));
    return map;
  }, [stateData]);

  const getColor = (abbr: string) => {
    const data = stateMap.get(abbr);
    if (!data || data.total === 0) return "hsl(var(--muted) / 0.25)";
    const intensity = Math.min(data.total / Math.max(maxTotal, 1), 1);
    const alpha = 0.2 + intensity * 0.8;
    return `hsl(var(--primary) / ${alpha.toFixed(2)})`;
  };

  return (
    <div className="relative w-full">
      <svg viewBox="0 0 960 600" className="w-full h-auto" style={{ maxHeight: "500px" }}>
        {Object.entries(US_STATE_PATHS).map(([abbr, path]) => {
          const isHovered = hoveredState === abbr;
          return (
            <Tooltip key={abbr}>
              <TooltipTrigger asChild>
                <path
                  d={path}
                  fill={getColor(abbr)}
                  stroke={isHovered ? "hsl(var(--primary))" : "hsl(var(--border))"}
                  strokeWidth={isHovered ? 2 : 1}
                  className="transition-colors duration-150 cursor-pointer"
                  onMouseEnter={() => setHoveredState(abbr)}
                  onMouseLeave={() => setHoveredState(null)}
                />
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <div className="font-semibold">{STATE_NAMES[abbr] || abbr}</div>
                {(() => {
                  const data = stateMap.get(abbr);
                  return data && data.total > 0 ? (
                    <div className="space-y-0.5 mt-1">
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Firms</span>
                        <span className="font-semibold">{data.firms}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Advisors</span>
                        <span className="font-semibold">{data.wealthAdvisors}</span>
                      </div>
                      <div className="flex justify-between gap-4 border-t border-border pt-0.5 mt-0.5">
                        <span className="text-muted-foreground">Total</span>
                        <span className="font-bold">{data.total}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No client data</p>
                  );
                })()}
              </TooltipContent>
            </Tooltip>
          );
        })}

        {Object.entries(US_STATE_CENTROIDS).map(([abbr, [cx, cy]]) => {
          const data = stateMap.get(abbr);
          if (!data || data.total === 0) return null;
          return (
            <text
              key={`label-${abbr}`}
              x={cx}
              y={cy}
              textAnchor="middle"
              dominantBaseline="central"
              className="pointer-events-none select-none"
              style={{
                fontSize: "10px",
                fontWeight: 700,
                fill: "hsl(var(--primary-foreground))",
              }}
            >
              {data.total}
            </text>
          );
        })}
      </svg>

      <div className="flex items-center justify-center gap-4 mt-2 text-[10px] text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded" style={{ background: "hsl(var(--muted) / 0.25)" }} />
          <span>No clients</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded" style={{ background: "hsl(var(--primary) / 0.3)" }} />
          <span>Low</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded" style={{ background: "hsl(var(--primary) / 0.6)" }} />
          <span>Medium</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded" style={{ background: "hsl(var(--primary))" }} />
          <span>High</span>
        </div>
      </div>
    </div>
  );
}
