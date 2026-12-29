"use client";

import { useEffect, useRef, useState } from "react";
import { Music, Volume2, VolumeX } from "lucide-react";

type MusicTrack = "calm" | "party";

const SOUND_KEY = "hny_sound_enabled";
const TRACK_KEY = "hny_music_track";

export default function SoundToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [track, setTrack] = useState<MusicTrack>("calm");

  useEffect(() => {
    setMounted(true);
    const savedTrack = window.localStorage.getItem(TRACK_KEY);
    if (savedTrack === "party" || savedTrack === "calm") {
      setTrack(savedTrack);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const playTrack = (selectedTrack: MusicTrack) => {
    const src =
      selectedTrack === "party"
        ? "/audio/party-vibe.mp3"
        : "/audio/celebration.mp3";

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = selectedTrack === "party" ? 0.34 : 0.38;
    audio.play().catch(() => {});
    audioRef.current = audio;
  };

  const handleToggleSound = () => {
    const next = !enabled;
    setEnabled(next);
    window.localStorage.setItem(SOUND_KEY, next ? "true" : "false");

    if (next) {
      playTrack(track);
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const handleSwitchTrack = () => {
    const nextTrack: MusicTrack = track === "calm" ? "party" : "calm";
    setTrack(nextTrack);
    window.localStorage.setItem(TRACK_KEY, nextTrack);
    if (enabled) {
      playTrack(nextTrack);
    }
  };

  if (!mounted) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
      {enabled && (
        <button
          type="button"
          onClick={handleSwitchTrack}
          className="btn-glass rounded-full px-3.5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 shadow-xl"
          title="Switch music vibe"
        >
          <Music className="h-3.5 w-3.5 text-brand-primary" />
          <span>{track === "party" ? "Party Vibe" : "Calm Luxury"}</span>
        </button>
      )}

      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={enabled ? "Mute celebration audio" : "Play celebration audio"}
        className={`rounded-full p-3 shadow-xl transition inline-flex items-center justify-center ${
          enabled
            ? "btn-premium"
            : "btn-glass text-slate-200"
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
