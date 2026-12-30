"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, Flame, Sparkles, Volume2, Zap } from "lucide-react";

interface LateOpenTeaserProps {
  senderName: string;
  year: number;
  sentTimestampMs?: number;
}

/**
 * 10+ Minute Late Open Detector on /wish/[code]
 * Reads ?ts=<epochMinutes> from URL and shows a playful Hindi reminder
 */
export function LateOpenTeaser({
  senderName,
  year,
  sentTimestampMs,
}: LateOpenTeaserProps) {
  const [delayMins, setDelayMins] = useState<number | null>(null);

  useEffect(() => {
    let tsMs = sentTimestampMs;
    if (!tsMs && typeof window !== "undefined") {
      const rawTs = new URLSearchParams(window.location.search).get("ts");
      if (rawTs) {
        const parsed = Number(rawTs);
        if (Number.isFinite(parsed) && parsed > 0) {
          tsMs = parsed < 100_000_000_000 ? parsed * 60_000 : parsed;
        }
      }
    }

    if (!tsMs) return;
    const diffMins = Math.floor((Date.now() - tsMs) / 60_000);
    if (diffMins >= 0 && diffMins < 60 * 24 * 30) {
      setDelayMins(diffMins);
    }
  }, [sentTimestampMs]);

  if (delayMins === null) return null;

  // On-time opener (< 10 mins)
  if (delayMins < 10) {
    return (
      <div className="mb-4 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2.5 text-center backdrop-blur-md animate-fade-up">
        <p className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-200">
          <Zap className="h-4 w-4 text-amber-300 shrink-0" />
          <span>बिल्कुल सही समय पर खोला! Happy New Year {year} ✨</span>
        </p>
      </div>
    );
  }

  // Late opener (10+ mins)
  const hours = Math.floor(delayMins / 60);
  const remMins = delayMins % 60;
  const lateLabel =
    hours >= 1
      ? remMins > 0
        ? `${hours} घंटे ${remMins} मिनट लेट`
        : `${hours} घंटे लेट`
      : `${delayMins} मिनट लेट`;

  return (
    <div className="mb-4 rounded-2xl border border-rose-400/40 bg-gradient-to-r from-rose-500/20 via-amber-500/15 to-rose-500/20 px-4 py-3.5 text-center shadow-lg backdrop-blur-md animate-fade-up">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/25 border border-rose-300/35 px-3 py-0.5 text-[11px] font-bold tracking-wide text-rose-200 mb-1.5">
        <Clock className="h-3.5 w-3.5" />
        <span>आप {lateLabel} हैं</span>
      </div>
      <p className="text-xs sm:text-sm leading-relaxed text-amber-100">
        {hours >= 1 ? (
          <>
            <strong className="text-white">{senderName}</strong> काफी देर से इंतज़ार कर रहे थे...
            देर से ही सही, फिर भी दिल से{" "}
            <strong className="text-amber-300">Happy New Year {year}!</strong> 🎆
          </>
        ) : (
          <>
            <strong className="text-white">{senderName}</strong> ने{" "}
            <strong className="text-rose-200">{delayMins} मिनट पहले</strong> ही विश भेजा था और आप
            अब देख रहे हैं... फिर भी दिल से{" "}
            <strong className="text-amber-300">Happy New Year {year}!</strong> ✨
          </>
        )}
      </p>
    </div>
  );
}

interface NewYearDayBlastProps {
  year: number;
  isCelebrationDay: boolean;
}

/**
 * 1 January Grand Hindi Celebration Banner + Multi-Burst Firework Audio
 */
export function NewYearDayBlast({ year, isCelebrationDay }: NewYearDayBlastProps) {
  const isPlayingRef = useRef(false);
  const [needsTap, setNeedsTap] = useState(false);

  const playFireworkBurst = () => {
    if (isPlayingRef.current) return;
    isPlayingRef.current = true;
    setNeedsTap(false);

    const offsets = [0, 360, 780, 1280];
    offsets.forEach((delay, idx) => {
      window.setTimeout(() => {
        try {
          const audio = new Audio(
            idx === 3 ? "/audio/midnight-bell.mp3" : "/audio/firework.mp3"
          );
          audio.volume = idx === 3 ? 0.55 : 0.72;
          const p = audio.play();
          if (p) {
            p.catch(() => {
              if (idx === 0) {
                isPlayingRef.current = false;
                setNeedsTap(true);
              }
            });
          }
        } catch {
          // Ignore browser autoplay restrictions
        }
      }, delay);
    });

    window.setTimeout(() => {
      isPlayingRef.current = false;
    }, 2400);
  };

  useEffect(() => {
    if (!isCelebrationDay || typeof window === "undefined") return;

    const key = `hny_jan1_blast_${year}`;
    if (window.sessionStorage.getItem(key) === "1") return;
    window.sessionStorage.setItem(key, "1");

    playFireworkBurst();

    const unlockOnGesture = () => {
      playFireworkBurst();
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
    };
    window.addEventListener("pointerdown", unlockOnGesture, { once: true });
    window.addEventListener("keydown", unlockOnGesture, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
    };
  }, [isCelebrationDay, year]);

  if (!isCelebrationDay) return null;

  return (
    <div className="mx-auto mt-8 max-w-3xl glass-card rounded-3xl border border-amber-300/40 bg-gradient-to-br from-amber-500/20 via-black/55 to-emerald-500/20 p-6 sm:p-8 text-center shadow-2xl animate-fade-up">
      <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-500/15 px-4 py-1 text-xs font-bold tracking-[0.16em] text-amber-200">
        <Flame className="h-3.5 w-3.5 text-amber-300" />
        <span>1 जनवरी • नव वर्ष {year}</span>
      </div>

      <h2 className="text-3xl sm:text-5xl font-extrabold text-shimmer glow-text mb-2.5">
        नव वर्ष {year} की हार्दिक शुभकामनाएँ
      </h2>

      <p className="mx-auto max-w-lg text-xs sm:text-sm leading-relaxed text-slate-200/90 mb-5">
        नई उम्मीदें, नई खुशियाँ और ढेर सारी कामयाबी आपके नाम।
      </p>

      <button
        type="button"
        onClick={playFireworkBurst}
        className="btn-premium inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm"
      >
        {needsTap ? (
          <>
            <Volume2 className="h-4 w-4" />
            साउंड चालू करें 🎆
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            आतिशबाज़ी चलाएँ 🎆
          </>
        )}
      </button>
    </div>
  );
}
