interface SignlBrandProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function SignlBrand({ size = "md", showTagline = true }: SignlBrandProps) {
  const sizeMap = {
    sm: { waveH: 28, textSize: 18, gap: 6, tagSize: 7 },
    md: { waveH: 40, textSize: 26, gap: 10, tagSize: 9 },
    lg: { waveH: 52, textSize: 34, gap: 14, tagSize: 11 },
  };
  const s = sizeMap[size];

  // Waveform bar heights (symmetric, taller in center)
  const bars = [3, 6, 10, 16, 22, 28, 34, 28, 22, 16, 10, 6, 3];
  const barWidth = s.waveH * 0.065;
  const barGap = barWidth * 0.7;
  const waveWidth = bars.length * (barWidth + barGap) - barGap;
  const centerIdx = Math.floor(bars.length / 2);

  // Flat approach lines
  const lineLen = barWidth * 3;

  const dotSize = s.textSize * 0.22;

  return (
    <div className="flex flex-col" style={{ gap: showTagline ? s.tagSize * 0.4 : 0 }}>
      <div className="flex items-center" style={{ gap: s.gap }}>
        {/* Waveform icon */}
        <svg
          viewBox={`0 0 ${waveWidth + lineLen * 2 + barGap * 4} ${s.waveH}`}
          fill="none"
          style={{ height: s.waveH, width: "auto" }}
        >
          {/* Left flat line */}
          <line
            x1={0}
            y1={s.waveH / 2}
            x2={lineLen}
            y2={s.waveH / 2}
            stroke="hsl(var(--foreground))"
            strokeWidth={barWidth * 0.6}
            strokeLinecap="round"
          />
          {/* Bars */}
          {bars.map((h, i) => {
            const maxH = s.waveH * 0.92;
            const barH = (h / 34) * maxH;
            const x = lineLen + barGap * 2 + i * (barWidth + barGap);
            const y = (s.waveH - barH) / 2;
            const isCenter = i === centerIdx;
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                rx={barWidth / 2}
                fill={isCenter ? "hsl(var(--signal))" : "hsl(var(--foreground))"}
                opacity={isCenter ? 1 : 0.85}
              />
            );
          })}
          {/* Right flat line */}
          <line
            x1={lineLen + barGap * 2 + waveWidth + barGap * 2}
            y1={s.waveH / 2}
            x2={lineLen + barGap * 2 + waveWidth + barGap * 2 + lineLen}
            y2={s.waveH / 2}
            stroke="hsl(var(--foreground))"
            strokeWidth={barWidth * 0.6}
            strokeLinecap="round"
          />
          {/* Small dots at line ends */}
          <circle cx={lineLen + barGap * 0.5} cy={s.waveH / 2} r={barWidth * 0.35} fill="hsl(var(--foreground))" />
          <circle cx={lineLen + barGap * 2 + waveWidth + barGap * 1.5} cy={s.waveH / 2} r={barWidth * 0.35} fill="hsl(var(--foreground))" />
        </svg>

        {/* SGNL text + blue dot */}
        <div className="flex items-baseline" style={{ gap: s.textSize * 0.06 }}>
          <span
            className="text-foreground font-brand"
            style={{
              fontWeight: 700,
              fontSize: s.textSize,
              letterSpacing: "-0.02em",
              lineHeight: 1,
            }}
          >
            SGNL
          </span>
          <span
            className="inline-block rounded-full shrink-0"
            style={{
              width: dotSize,
              height: dotSize,
              backgroundColor: "hsl(var(--signal))",
              marginBottom: s.textSize * 0.08,
            }}
          />
        </div>
      </div>

      {showTagline && (
        <div
          className="flex items-center font-semibold uppercase text-muted-foreground/80"
          style={{
            fontSize: s.tagSize,
            letterSpacing: s.tagSize * 0.35,
            paddingLeft: 2,
            gap: s.tagSize * 0.5,
          }}
        >
          <span>Detect</span>
          <span className="text-signal/50">·</span>
          <span>Connect</span>
          <span className="text-signal/50">·</span>
          <span>Convert</span>
        </div>
      )}
    </div>
  );
}

export function SignlPulseIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      {/* Mini waveform */}
      {[4, 7, 11, 16, 20, 16, 11, 7, 4].map((h, i) => {
        const barW = 1.6;
        const gap = 0.8;
        const x = 1.5 + i * (barW + gap);
        const y = (24 - h) / 2;
        const isCenter = i === 4;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={barW}
            height={h}
            rx={0.8}
            fill={isCenter ? "hsl(var(--signal))" : "currentColor"}
          />
        );
      })}
    </svg>
  );
}
