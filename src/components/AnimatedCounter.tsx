import { useEffect, useRef, useState } from "react";

interface AnimatedCounterProps {
  end: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  abbreviate?: boolean;
}

function formatNumber(n: number): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function abbreviateNumber(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return formatNumber(n);
}

export const AnimatedCounter = ({
  end,
  duration = 1500,
  prefix = "",
  suffix = "",
  abbreviate = false,
}: AnimatedCounterProps) => {
  const [display, setDisplay] = useState("0");
  const rafRef = useRef<number>();

  useEffect(() => {
    if (end <= 0) {
      setDisplay("0");
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(eased * end);
      setDisplay(abbreviate ? abbreviateNumber(current) : formatNumber(current));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [end, duration, abbreviate]);

  return (
    <span>
      {prefix}{display}{suffix}
    </span>
  );
};
