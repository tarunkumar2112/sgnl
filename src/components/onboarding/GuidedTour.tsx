import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Search, Sparkles, FileText, X, ChevronRight, ChevronLeft } from "lucide-react";

type TourStep = {
  targetSelector: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  position: "bottom" | "top" | "left" | "right";
};

const tourSteps: TourStep[] = [
  {
    targetSelector: "[data-tour='global-search']",
    title: "⌘K — Instant RIA Search",
    description: "Press Cmd+K (or Ctrl+K) to instantly search for any RIA firm, advisor, or deal across your entire workspace. It's the fastest way to find what you need.",
    icon: <Search className="h-5 w-5" />,
    position: "bottom",
  },
  {
    targetSelector: "[data-tour='enrich-button']",
    title: "Magic Enrich ✨",
    description: "Click the Enrich button on any Advisor profile to pull their LinkedIn URL, job title, location, and photo via Apollo.io — automatically.",
    icon: <Sparkles className="h-5 w-5" />,
    position: "bottom",
  },
  {
    targetSelector: "[data-tour='collateral-tab']",
    title: "Collateral Tab",
    description: "Send Prism reports and fund materials directly to advisors. Track distributions, ensure compliance sign-off, and manage the entire collateral pipeline.",
    icon: <FileText className="h-5 w-5" />,
    position: "bottom",
  },
];

interface GuidedTourProps {
  onComplete: () => void;
}

export function GuidedTour({ onComplete }: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const step = tourSteps[currentStep];

  const updateTargetRect = useCallback(() => {
    const el = document.querySelector(step.targetSelector);
    if (el) {
      setTargetRect(el.getBoundingClientRect());
    } else {
      setTargetRect(null);
    }
  }, [step.targetSelector]);

  useEffect(() => {
    updateTargetRect();
    const interval = setInterval(updateTargetRect, 500);
    window.addEventListener("resize", updateTargetRect);
    window.addEventListener("scroll", updateTargetRect);
    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", updateTargetRect);
      window.removeEventListener("scroll", updateTargetRect);
    };
  }, [updateTargetRect]);

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const getTooltipStyle = (): React.CSSProperties => {
    if (!targetRect) {
      return {
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      };
    }

    const padding = 16;

    switch (step.position) {
      case "bottom":
        return {
          position: "fixed",
          top: targetRect.bottom + padding,
          left: Math.max(16, Math.min(targetRect.left + targetRect.width / 2 - 180, window.innerWidth - 376)),
        };
      case "top":
        return {
          position: "fixed",
          bottom: window.innerHeight - targetRect.top + padding,
          left: Math.max(16, targetRect.left + targetRect.width / 2 - 180),
        };
      case "right":
        return {
          position: "fixed",
          top: targetRect.top + targetRect.height / 2 - 80,
          left: targetRect.right + padding,
        };
      case "left":
        return {
          position: "fixed",
          top: targetRect.top + targetRect.height / 2 - 80,
          right: window.innerWidth - targetRect.left + padding,
        };
    }
  };

  return (
    <div className="fixed inset-0 z-[99]">
      {/* Overlay with cutout */}
      <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: "none" }}>
        <defs>
          <mask id="tour-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left - 6}
                y={targetRect.top - 6}
                width={targetRect.width + 12}
                height={targetRect.height + 12}
                rx="8"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0" y="0" width="100%" height="100%"
          fill="rgba(0,0,0,0.65)"
          mask="url(#tour-mask)"
          style={{ pointerEvents: "all" }}
          onClick={(e) => e.stopPropagation()}
        />
      </svg>

      {/* Highlight ring */}
      {targetRect && (
        <div
          className="absolute border-2 border-primary rounded-lg pointer-events-none"
          style={{
            top: targetRect.top - 6,
            left: targetRect.left - 6,
            width: targetRect.width + 12,
            height: targetRect.height + 12,
            boxShadow: "0 0 0 4px hsl(var(--primary) / 0.2), 0 0 20px hsl(var(--primary) / 0.15)",
          }}
        >
          <div className="absolute inset-0 rounded-lg animate-pulse border border-primary/40" />
        </div>
      )}

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        style={getTooltipStyle()}
        className="z-[100] w-[360px] animate-scale-in"
      >
        <div className="bg-card border rounded-xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-primary/10 border-b border-primary/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                {step.icon}
              </div>
              <div>
                <p className="text-sm font-semibold">{step.title}</p>
                <p className="text-[10px] text-muted-foreground font-display">
                  Step {currentStep + 1} of {tourSteps.length}
                </p>
              </div>
            </div>
            <button
              onClick={onComplete}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="px-4 py-3">
            <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t bg-secondary/20 flex items-center justify-between">
            {/* Progress dots */}
            <div className="flex items-center gap-1.5">
              {tourSteps.map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i === currentStep
                      ? "bg-primary"
                      : i < currentStep
                      ? "bg-primary/40"
                      : "bg-border"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {currentStep > 0 && (
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={handlePrev}>
                  <ChevronLeft className="h-3 w-3" /> Back
                </Button>
              )}
              <Button size="sm" className="h-7 text-xs gap-1" onClick={handleNext}>
                {currentStep < tourSteps.length - 1 ? (
                  <>Next <ChevronRight className="h-3 w-3" /></>
                ) : (
                  "Let's Go! 🚀"
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
