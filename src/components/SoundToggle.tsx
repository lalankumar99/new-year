"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Music, Sparkles, Volume2, VolumeX } from "lucide-react";

type MusicTrack = "calm" | "party";

const MUTED_KEY = "hny_sound_user_muted";
const TRACK_KEY = "hny_music_track";
const SILENT_ROUTES = ["/about", "/privacy", "/terms", "/disclaimer"];

function playOneShot(src: string, volume = 0.45) {
  try {
    const sfx = new Audio(src);
    sfx.volume = volume;
    sfx.play().catch(() => {});
  } catch {
    // Ignore audio errors
  }
}

export default function SoundToggle() {
  const pathname = usePathname();
  const isSilentPage = SILENT_ROUTES.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`)
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const enabledRef = useRef(false);
  const trackRef = useRef<MusicTrack>("calm");
  const lastTapRef = useRef(0);

  const [mounted, setMounted] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [track, setTrack] = useState<MusicTrack>("calm");

  const startTrack = async (selectedTrack: MusicTrack): Promise<boolean> => {
    const src =
      selectedTrack === "party"
        ? "/audio/party-vibe.mp3"
        : "/audio/celebration.mp3";

    try {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(src);
      audio.loop = true;
      audio.volume = selectedTrack === "party" ? 0.32 : 0.36;
      audioRef.current = audio;

      await audio.play();
      enabledRef.current = true;
      setEnabled(true);
      return true;
    } catch {
      enabledRef.current = false;
      setEnabled(false);
      return false;
    }
  };

  useEffect(() => {
    setMounted(true);

    // Completely disable background music, tap fireworks, and SFX on legal/info pages
    if (isSilentPage) {
      enabledRef.current = false;
      setEnabled(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      return;
    }

    const savedTrack = window.localStorage.getItem(TRACK_KEY);
    const initialTrack: MusicTrack =
      savedTrack === "party" || savedTrack === "calm" ? savedTrack : "calm";
    trackRef.current = initialTrack;
    setTrack(initialTrack);

    const userMuted = window.localStorage.getItem(MUTED_KEY) === "true";

    // Unlock audio on very first touch/click if browser blocks direct autoplay
    const unlockOnFirstGesture = () => {
      if (window.localStorage.getItem(MUTED_KEY) === "true") {
        removeUnlockListeners();
        return;
      }
      if (!enabledRef.current) {
        startTrack(trackRef.current).then((ok) => {
          if (ok) removeUnlockListeners();
        });
      } else {
        removeUnlockListeners();
      }
    };

    const removeUnlockListeners = () => {
      window.removeEventListener("pointerdown", unlockOnFirstGesture);
      window.removeEventListener("touchstart", unlockOnFirstGesture);
      window.removeEventListener("keydown", unlockOnFirstGesture);
    };

    if (!userMuted) {
      // 1) Try immediate autoplay on load
      startTrack(initialTrack).then((started) => {
        // 2) If browser blocked autoplay, auto-start on very first tap anywhere
        if (!started) {
          window.addEventListener("pointerdown", unlockOnFirstGesture, {
            passive: true,
          });
          window.addEventListener("touchstart", unlockOnFirstGesture, {
            passive: true,
          });
          window.addEventListener("keydown", unlockOnFirstGesture, {
            passive: true,
          });
        }
      });
    }

    // Play firework.mp3 on background taps & scratch-pop.mp3 on button clicks
    const handlePointerDown = (e: PointerEvent) => {
      if (!enabledRef.current) return;
      const now = Date.now();
      if (now - lastTapRef.current < 260) return;
      lastTapRef.current = now;

      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-sound-control]")) return;

      if (target?.closest("button, a")) {
        playOneShot("/audio/scratch-pop.mp3", 0.35);
      } else {
        playOneShot("/audio/firework.mp3", 0.42);
      }
    };

    const onReveal = () => {
      if (enabledRef.current) playOneShot("/audio/reveal.mp3", 0.55);
    };
    const onMidnight = () => {
      if (enabledRef.current) playOneShot("/audio/midnight-bell.mp3", 0.7);
    };
    const onTick = () => {
      if (enabledRef.current) playOneShot("/audio/countdown-tick.mp3", 0.45);
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("hny:reveal", onReveal);
    window.addEventListener("hny:midnight", onMidnight);
    window.addEventListener("hny:tick", onTick);

    return () => {
      removeUnlockListeners();
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("hny:reveal", onReveal);
      window.removeEventListener("hny:midnight", onMidnight);
      window.removeEventListener("hny:tick", onTick);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [isSilentPage]);

  const handleToggleSound = () => {
    if (enabled) {
      enabledRef.current = false;
      setEnabled(false);
      window.localStorage.setItem(MUTED_KEY, "true");
      if (audioRef.current) audioRef.current.pause();
    } else {
      window.localStorage.setItem(MUTED_KEY, "false");
      playOneShot("/audio/reveal.mp3", 0.48);
      startTrack(trackRef.current);
    }
  };

  const handleSwitchTrack = () => {
    const nextTrack: MusicTrack = track === "calm" ? "party" : "calm";
    trackRef.current = nextTrack;
    setTrack(nextTrack);
    window.localStorage.setItem(TRACK_KEY, nextTrack);
    if (enabled) {
      playOneShot("/audio/scratch-pop.mp3", 0.35);
      startTrack(nextTrack);
    }
  };

  const handleBellChime = () => {
    if (enabled) {
      playOneShot("/audio/midnight-bell.mp3", 0.65);
    }
  };

  if (!mounted || isSilentPage) return null;

  return (
    <div
      data-sound-control="true"
      className="fixed bottom-4 right-4 z-40 flex items-center gap-2"
    >
      {enabled && (
        <>
          <button
            type="button"
            onClick={handleBellChime}
            className="btn-glass rounded-full p-2.5 text-brand-accent shadow-xl"
            title="Play Midnight Bell"
            aria-label="Play Midnight Bell"
          >
            <Sparkles className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleSwitchTrack}
            className="btn-glass rounded-full px-3.5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 shadow-xl"
            title="Switch music vibe"
          >
            <Music className="h-3.5 w-3.5 text-brand-primary" />
            <span>{track === "party" ? "Party Vibe" : "Calm Luxury"}</span>
          </button>
        </>
      )}

      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={
          enabled ? "Mute celebration audio" : "Play celebration audio"
        }
        className={`rounded-full p-3 shadow-xl transition inline-flex items-center justify-center ${
          enabled ? "btn-premium" : "btn-glass text-slate-200"
        }`}
      >
        {enabled ? (
          <Volume2 className="h-4 w-4" />
        ) : (
          <VolumeX className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
