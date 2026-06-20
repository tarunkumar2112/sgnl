import { useEffect, useCallback } from "react";
import confetti from "canvas-confetti";

interface WelcomeConfettiProps {
  userName: string;
}

export function useWelcomeConfetti() {
  const fireDollarConfetti = useCallback(() => {
    const duration = 5000;
    const end = Date.now() + duration;

    // Gold / green dollar colors
    const dollarColors = ["#FFD700", "#00C853", "#FFFFFF", "#4CAF50", "#FFC107", "#8BC34A"];

    // First: Big burst from center
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { x: 0.5, y: 0.4 },
      colors: dollarColors,
      shapes: ["circle", "square"],
      scalar: 1.4,
      gravity: 0.8,
      ticks: 300,
    });

    // Side cannons
    setTimeout(() => {
      confetti({
        particleCount: 80,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: dollarColors,
        scalar: 1.2,
        ticks: 250,
      });
      confetti({
        particleCount: 80,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: dollarColors,
        scalar: 1.2,
        ticks: 250,
      });
    }, 300);

    // Continuous firework bursts
    const interval = setInterval(() => {
      if (Date.now() > end) {
        clearInterval(interval);
        return;
      }

      // Random firework burst
      confetti({
        particleCount: 40,
        spread: 70,
        origin: {
          x: 0.2 + Math.random() * 0.6,
          y: 0.2 + Math.random() * 0.3,
        },
        colors: dollarColors,
        shapes: ["circle"],
        scalar: 1 + Math.random() * 0.5,
        gravity: 1.2,
        ticks: 200,
      });
    }, 400);

    // Final big burst
    setTimeout(() => {
      confetti({
        particleCount: 200,
        spread: 160,
        origin: { x: 0.5, y: 0.3 },
        colors: dollarColors,
        shapes: ["circle", "square"],
        scalar: 1.6,
        gravity: 0.6,
        ticks: 400,
      });
    }, duration - 500);

    return () => clearInterval(interval);
  }, []);

  return { fireDollarConfetti };
}

export function WelcomeOverlay({ userName }: WelcomeConfettiProps) {
  const { fireDollarConfetti } = useWelcomeConfetti();

  useEffect(() => {
    const cleanup = fireDollarConfetti();
    return cleanup;
  }, [fireDollarConfetti]);

  return (
    <div className="fixed inset-0 z-[200] pointer-events-none flex items-center justify-center">
      <div className="animate-scale-in text-center pointer-events-auto">
        <div className="bg-card/95 backdrop-blur-lg border rounded-2xl shadow-2xl px-12 py-10 max-w-lg mx-4">
          <div className="text-6xl mb-4">💰</div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 font-display">
            Signl IR
          </h1>
          <div className="h-px bg-gradient-to-r from-transparent via-primary to-transparent my-4" />
          <p className="text-lg font-semibold mb-1">
            Welcome, {userName}!
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your workspace is ready.
            <br />
            <span className="text-primary font-semibold">Let's raise some capital.</span>
          </p>
          <div className="mt-6 flex justify-center gap-2 text-2xl">
            <span className="animate-bounce" style={{ animationDelay: "0ms" }}>💵</span>
            <span className="animate-bounce" style={{ animationDelay: "100ms" }}>💵</span>
            <span className="animate-bounce" style={{ animationDelay: "200ms" }}>💵</span>
            <span className="animate-bounce" style={{ animationDelay: "300ms" }}>💵</span>
            <span className="animate-bounce" style={{ animationDelay: "400ms" }}>💵</span>
          </div>
        </div>
      </div>
    </div>
  );
}
