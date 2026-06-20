import React from "react";

/* ── Signal Bars SVG (shared) ── */
const SignalBars = ({ width = 78, height = 58 }: { width?: number; height?: number }) => (
  <svg width={width} height={height} viewBox="0 0 78 58" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="0" y="23" width="5" height="12" rx="2.5" fill="hsl(var(--muted-foreground))" opacity="0.35" />
    <rect x="9" y="18" width="5" height="22" rx="2.5" fill="hsl(var(--muted-foreground))" opacity="0.5" />
    <rect x="18" y="12" width="5" height="34" rx="2.5" fill="hsl(var(--muted-foreground))" opacity="0.65" />
    <rect x="27" y="6" width="5" height="46" rx="2.5" fill="hsl(var(--muted-foreground))" opacity="0.8" />
    <rect x="36" y="0" width="6" height="58" rx="3" fill="hsl(var(--primary))" />
    <rect x="46" y="6" width="5" height="46" rx="2.5" fill="hsl(var(--muted-foreground))" opacity="0.8" />
    <rect x="55" y="12" width="5" height="34" rx="2.5" fill="hsl(var(--muted-foreground))" opacity="0.65" />
    <rect x="64" y="18" width="5" height="22" rx="2.5" fill="hsl(var(--muted-foreground))" opacity="0.5" />
    <rect x="73" y="23" width="5" height="12" rx="2.5" fill="hsl(var(--muted-foreground))" opacity="0.35" />
  </svg>
);

/* ── SGNL. Wordmark with primary dot ── */
const SgnlWordmark = ({ fontSize = 28 }: { fontSize?: number }) => {
  const dotSize = Math.max(4, fontSize * 0.14);
  return (
    <div className="flex items-baseline" style={{ gap: fontSize * 0.04 }}>
      <span
        className="text-foreground font-brand"
        style={{
          fontSize,
          fontWeight: 700,
          letterSpacing: "-0.03em",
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
          backgroundColor: "hsl(var(--primary))",
        }}
      />
    </div>
  );
};

/* ── Tagline ── */
const Tagline = ({ fontSize = 10 }: { fontSize?: number }) => (
  <div
    className="text-muted-foreground font-body uppercase"
    style={{
      fontSize,
      fontWeight: 400,
      letterSpacing: "0.32em",
      lineHeight: 1,
    }}
  >
    Detect <span className="opacity-60">·</span> Connect <span className="opacity-60">·</span> Convert
  </div>
);

/* ── Full logo: bars + wordmark + tagline ── */
interface SignalLogoFullProps {
  className?: string;
  scale?: number;
  showTagline?: boolean;
}

export function SignalLogoFull({ className = "", scale = 1, showTagline = true }: SignalLogoFullProps) {
  const barHeight = Math.round(34 * scale);
  const barWidth = Math.round((78 / 58) * barHeight);
  const wordmarkSize = Math.round(28 * scale);
  const taglineSize = Math.round(10 * scale);

  return (
    <div className={`flex flex-col items-start ${className}`} style={{ gap: 6 * scale }}>
      <div className="flex items-center" style={{ gap: 10 * scale }}>
        <SignalBars width={barWidth} height={barHeight} />
        <SgnlWordmark fontSize={wordmarkSize} />
      </div>
      {showTagline && (
        <div style={{ paddingLeft: 2 }}>
          <Tagline fontSize={taglineSize} />
        </div>
      )}
    </div>
  );
}

/* ── Primary header logo (compact) ── */
export function SignalLogoPrimary({ className = "", showTagline = true }: { className?: string; showTagline?: boolean }) {
  return <SignalLogoFull className={className} scale={0.95} showTagline={showTagline} />;
}

/* ── Icon only (nav collapsed, favicon, etc.) ── */
interface SignalIconProps {
  size?: number;
  className?: string;
}

export function SignalIcon({ size = 40, className = "" }: SignalIconProps) {
  const h = size;
  const w = Math.round((78 / 58) * h);
  return (
    <div className={className}>
      <SignalBars width={w} height={h} />
    </div>
  );
}
