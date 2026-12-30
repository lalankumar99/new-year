"use client";

import { useEffect, useState } from "react";
import { Clock, Flame, Sparkles, Volume2, Zap } from "lucide-react";

interface LateOpenTeaserProps {
  senderName: string;
  year: number;
  sentTimestampMs?: number;
}

/**
 * Playful 10+ Minute Late Detector on /wish/[code]
 * Reads ?ts=<epochMinutes> from URL and teases friends who open late!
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
          // Support both epoch-minutes (compact) and epoch-ms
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

  // Fast opener (< 10 mins)
  if (delayMins < 10) {
    return (
      <div className="mb-4 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-center backdrop-blur-md animate-fade-up">
        <p className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-200">
          <Zap className="h-4 w-4 text-amber-300 shrink-0" />
          <span>
            {delayMins === 0
              ? "सुपरफास्ट! तुरंत गिफ्ट खोल लिया — सच्चे दोस्त हो! 🎉"
              : `सुपरफास्ट! सिर्फ़ ${delayMins} मिनट में गिफ्ट खोल लिया! ⚡`}
          </span>
        </p>
      </div>
    );
  }

  // Late opener (10+ mins) -> Teasing guilt-trip + still Happy New Year!
  const hours = Math.floor(delayMins / 60);
  const remMins = delayMins % 60;
  const lateLabel =
    hours >= 1
      ? remMins > 0
        ? `${hours} घंटे ${remMins} मिनट लेट`
        : `${hours} घंटे लेट`
      : `${delayMins} मिनट लेट`;

  return (
    <div className="mb-4 rounded-2xl border border-rose-400/45 bg-gradient-to-r from-rose-500/20 via-amber-500/15 to-rose-500/20 px-4 py-3.5 text-center shadow-lg backdrop-blur-md animate-fade-up">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/25 border border-rose-300/40 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-rose-200 mb-1.5">
        <Clock className="h-3.5 w-3.5" />
        <span>😏 आप {lateLabel} हो गए!</span>
      </div>
      <p className="text-xs sm:text-sm leading-relaxed text-amber-100">
        {hours >= 1 ? (
          <>
            इतना इंतज़ार करवाया यार! <strong className="text-white">{senderName}</strong> कब का याद
            करके बैठ गया था... खैर, देर आए दुरुस्त आए — फिर भी दिल से{" "}
            <strong className="text-amber-300">Happy New Year {year}!</strong> 🎆😅
          </>
        ) : (
          <>
            <strong className="text-white">{senderName}</strong> ने तुम्हें{" "}
            <strong className="text-rose-200">{delayMins} मिनट पहले</strong> ही याद किया था और तुम
            अभी देख रहे हो... चलो कोई बात नहीं, फिर भी दिल से{" "}
            <strong className="text-amber-300">Happy New Year {year}!</strong> 🎉❤️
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
 * 1 January Rapid "Phat-Phat-Phat" Firework Audio Blast + Grand Welcome Banner
 * Triggers rapid multi-burst fireworks sound on first visit of 1 January!
 */
export function NewYearDayBlast({ year, isCelebrationDay }: NewYearDayBlastProps) {
  const [blasted, setBlasted] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  const fireRapidPhatPhat = () => {
    if (blasted) return;
    setBlasted(true);
    setNeedsTap(false);

    const offsets = [0, 380, 820, 1350];
    offsets.forEach((delay, idx) => {
      window.setTimeout(() => {
        try {
          const audio = new Audio(
            idx === 3 ? "/audio/midnight-bell.mp3" : "/audio/firework.mp3"
          );
          audio.volume = idx === 3 ? 0.55 : 0.72;
          const playPromise = audio.play();
          if (playPromise) {
            playPromise.catch(() => {
              if (idx === 0) {
                setBlasted(false);
                setNeedsTap(true);
              }
            });
          }
        } catch {
          // Ignore audio play restrictions
        }
      }, delay);
    });
  };

  useEffect(() => {
    if (!isCelebrationDay || typeof window === "undefined") return;

    const key = `hny_jan1_blast_${year}`;
    const alreadyPlayed = window.sessionStorage.getItem(key) === "1";
    if (alreadyPlayed) return;

    window.sessionStorage.setItem(key, "1");
    fireRapidPhatPhat();

    const unlockOnGesture = () => {
      fireRapidPhatPhat();
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
    };
    window.addEventListener("pointerdown", unlockOnGesture, { once: true });
    window.addEventListener("keydown", unlockOnGesture, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("keydown", unlockOnGesture);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCelebrationDay, year]);

  if (!isCelebrationDay) return null;

  return (
    <div className="mx-auto mt-8 max-w-3xl glass-card rounded-3xl border border-amber-300/45 bg-gradient-to-br from-amber-500/20 via-black/55 to-emerald-500/20 p-6 sm:p-8 text-center shadow-2xl animate-fade-up">
      <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-500/20 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.2em] text-amber-200">
        <Flame className="h-3.5 w-3.5 text-amber-300" />
        <span>1 January Grand Celebration</span>
      </div>

      <h2 className="text-3xl sm:text-5xl font-extrabold text-shimmer glow-text mb-2">
        🎉 नव वर्ष {year} की हार्दिक शुभकामनाएँ! 🎉
      </h2>

      <p className="mx-auto max-w-xl text-xs sm:text-sm text-slate-200/95 mb-4">
        नया साल {year} आ चुका है! स्क्रीन पर कहीं भी टैप करें और आतिशबाज़ी के साथ जश्न मनाएँ!
      </p>

      <button
        type="button"
        onClick={() => {
          setBlasted(false);
          window.setTimeout(fireRapidPhatPhat, 20);
        }}
        className="btn-premium inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm"
      >
        {needsTap ? (
          <>
            <Volume2 className="h-4 w-4" />
            Tap for पटाखा Blast Sound! 🎆
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            फट-फट पटाखा धमाका चलाएँ 🎆
          </>
        )}
      </button>
    </div>
  );
}
