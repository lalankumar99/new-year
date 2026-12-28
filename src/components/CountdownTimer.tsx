"use client";

import { useEffect, useState } from "react";
import { getCountdownParts, type CountdownParts } from "@/lib/yearEngine";

interface CountdownTimerProps {
  targetYear: number;
  targetTimestamp: number;
  percentComplete?: number;
  currentYear?: number;
  onMidnight?: () => void;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export default function CountdownTimer({
  targetYear,
  targetTimestamp,
  percentComplete,
  currentYear,
  onMidnight,
}: CountdownTimerProps) {
  const [mounted, setMounted] = useState(false);
  const [parts, setParts] = useState<CountdownParts>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isMidnightWindow: false,
    isComplete: false,
  });

  useEffect(() => {
    setMounted(true);
    let fired = false;

    const tick = () => {
      const next = getCountdownParts(targetTimestamp, Date.now());
      setParts(next);

      if (next.isComplete && !fired) {
        fired = true;
        onMidnight?.();
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [targetTimestamp, onMidnight]);

  const items = [
    { label: "Days", value: mounted ? pad2(parts.days) : "--" },
    { label: "Hours", value: mounted ? pad2(parts.hours) : "--" },
    { label: "Minutes", value: mounted ? pad2(parts.minutes) : "--" },
    { label: "Seconds", value: mounted ? pad2(parts.seconds) : "--" },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Full-screen last 10 seconds overlay */}
      {mounted && parts.isMidnightWindow && !parts.isComplete && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md">
          <p className="text-sm uppercase tracking-[0.35em] text-amber-300 mb-4">
            Welcome {targetYear} In
          </p>
          <div className="text-[11rem] sm:text-[15rem] font-extrabold leading-none text-shimmer tabular-nums animate-pulse">
            {parts.seconds}
          </div>
        </div>
      )}

      {/* Main Countdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {items.map((item) => (
          <div
            key={item.label}
            className="digit-box rounded-2xl px-4 py-5 sm:py-7 text-center"
          >
            <div className="text-4xl sm:text-6xl font-extrabold tracking-tight text-shimmer tabular-nums glow-text">
              {item.value}
            </div>
            <div className="mt-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-slate-300/80">
              {item.label}
            </div>
          </div>
        ))}
      </div>

      {/* Evergreen Year Progress Bar */}
      {typeof percentComplete === "number" && currentYear && (
        <div className="mt-6 glass-card rounded-2xl px-5 py-4">
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-300 mb-2">
            <span>{currentYear} Progress</span>
            <span className="font-bold text-brand-accent tabular-nums">
              {percentComplete.toFixed(2)}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.min(100, Math.max(2, percentComplete))}%`,
                background:
                  "linear-gradient(90deg, var(--theme-primary), var(--theme-accent))",
                boxShadow: "0 0 18px var(--theme-glow)",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
