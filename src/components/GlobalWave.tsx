"use client";

import { useEffect, useState } from "react";
import { Globe, Sparkles, Clock } from "lucide-react";
import { getGlobalNewYearWave, type GlobalZoneStatus } from "@/lib/yearEngine";

interface GlobalWaveProps {
  targetYear: number;
}

export default function GlobalWave({ targetYear }: GlobalWaveProps) {
  const [zones, setZones] = useState<GlobalZoneStatus[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const update = () => {
      setZones(getGlobalNewYearWave(targetYear, Date.now()));
    };
    update();
    const timer = window.setInterval(update, 15_000);
    return () => window.clearInterval(timer);
  }, [targetYear]);

  const enteredCount = zones.filter((z) => z.hasEnteredNewYear).length;

  return (
    <section className="w-full max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-brand-primary" />
          <h2 className="text-lg sm:text-xl font-bold text-white">
            Global New Year {targetYear} Wave
          </h2>
        </div>
        {mounted && (
          <span className="badge-glow rounded-full px-3 py-1 text-xs font-semibold text-brand-accent">
            {enteredCount} / {zones.length} Celebrating
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(mounted ? zones : []).map((zone) => (
          <div
            key={zone.id}
            className={`glass-card rounded-2xl p-3.5 transition-all duration-300 ${
              zone.hasEnteredNewYear
                ? "border-brand-primary/60 shadow-[0_0_24px_-8px_var(--theme-glow)]"
                : "opacity-85"
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xl" aria-hidden="true">
                {zone.flag}
              </span>
              {zone.hasEnteredNewYear ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  <Sparkles className="h-2.5 w-2.5" />
                  LIVE
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                  <Clock className="h-2.5 w-2.5" />
                  SOON
                </span>
              )}
            </div>

            <div className="font-semibold text-sm text-white truncate">
              {zone.city}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {zone.country}
            </div>

            <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-slate-400">Local</span>
              <span className="font-bold text-brand-accent tabular-nums">
                {zone.localTimeLabel}
              </span>
            </div>
          </div>
        ))}

        {!mounted &&
          Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="glass-card h-28 rounded-2xl animate-pulse bg-white/5"
            />
          ))}
      </div>
    </section>
  );
}
