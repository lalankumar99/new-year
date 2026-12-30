"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  getCountdownParts,
  getIstNewYearTimestamp,
  type CountdownParts,
} from "@/lib/yearEngine";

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
  const [livePercent, setLivePercent] = useState<number>(percentComplete ?? 0);
  const [parts, setParts] = useState<CountdownParts>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isMidnightWindow: false,
    isComplete: false,
  });

  // Offset (serverTimeMs - deviceTimeMs) so wrong phone clocks still stay accurate to IST
  const serverOffsetMsRef = useRef<number>(0);

  useEffect(() => {
    setMounted(true);
    let cancelled = false;
    let fired = false;

    // Always lock target to exact 1 January 12:00:00 AM IST
    const istTargetTs = getIstNewYearTimestamp(targetYear) || targetTimestamp;
    const activeYear = currentYear ?? targetYear - 1;
    const istStartTs = getIstNewYearTimestamp(activeYear);
    const istEndTs = getIstNewYearTimestamp(activeYear + 1);

    const tick = () => {
      const now = Date.now() + serverOffsetMsRef.current;
      const next = getCountdownParts(istTargetTs, now);
      setParts(next);

      // Update live IST year progress smoothly
      if (istEndTs > istStartTs) {
        const elapsed = Math.max(
          0,
          Math.min(now - istStartTs, istEndTs - istStartTs)
        );
        setLivePercent(
          Number(((elapsed / (istEndTs - istStartTs)) * 100).toFixed(2))
        );
      }

      if (next.isComplete && !fired) {
        fired = true;
        onMidnight?.();
      }
    };

    const syncServerClock = async () => {
      try {
        const t0 = Date.now();
        const res = await fetch("/api/time", {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { serverTimeMs?: number };
        const t1 = Date.now();

        if (typeof data.serverTimeMs === "number" && !cancelled) {
          // Compensate for half of network round-trip latency
          const midpointLocal = t0 + Math.round((t1 - t0) / 2);
          serverOffsetMsRef.current = data.serverTimeMs - midpointLocal;
          tick();
        }
      } catch {
        // Offline or network error: gracefully continue with local clock
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void syncServerClock();
      }
    };

    tick();
    void syncServerClock();

    const timer = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [targetYear, targetTimestamp, currentYear, onMidnight]);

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
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-md">
          <p className="text-sm uppercase tracking-[0.35em] text-amber-300 mb-4">
            Welcome {targetYear} (IST) In
          </p>
          <div className="text-[11rem] sm:text-[15rem] font-extrabold leading-none text-shimmer tabular-nums animate-pulse">
            {parts.seconds}
          </div>
        </div>
      )}

      {/* Midnight Reached Celebration Banner OR Live Countdown Grid */}
      {mounted && parts.isComplete ? (
        <div className="glass-card rounded-3xl border border-amber-300/40 bg-black/50 px-6 py-8 text-center shadow-2xl animate-fade-up">
          <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-500/15 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            <span>New Year Arrived (IST)</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-shimmer glow-text">
            🎉 Happy New Year {targetYear}! 🎉
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-300">
            नव वर्ष {targetYear} की हार्दिक शुभकामनाएँ!
          </p>
        </div>
      ) : (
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
      )}

      {/* Evergreen Live IST Year Progress Bar */}
      {typeof percentComplete === "number" && currentYear && (
        <div className="mt-6 glass-card rounded-2xl px-5 py-4">
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-300 mb-2">
            <span>{currentYear} Progress (India Time)</span>
            <span className="font-bold text-brand-accent tabular-nums">
              {(mounted ? livePercent : percentComplete).toFixed(2)}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.min(100, Math.max(2, mounted ? livePercent : percentComplete))}%`,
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
