"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Crown,
  Flame,
  Lock,
  Send,
  Trophy,
} from "lucide-react";
import {
  encodeWishChain,
  getLocalChain,
  getSeasonGateStatus,
  saveLocalChain,
  type ChainEntry,
  type SeasonGateStatus,
} from "@/lib/seasonGate";

interface FirstWisherBoardProps {
  year: number;
  initialChain?: ChainEntry[];
  showJoinButton?: boolean;
  primaryColor?: string;
  accentColor?: string;
}

function getRankMedal(index: number): string {
  if (index === 0) return "🥇";
  if (index === 1) return "🥈";
  if (index === 2) return "🥉";
  return `#${index + 1}`;
}

export default function FirstWisherBoard({
  year,
  initialChain = [],
  showJoinButton = true,
  primaryColor = "#f59e0b",
  accentColor = "#fef08a",
}: FirstWisherBoardProps) {
  const [mounted, setMounted] = useState(false);
  const [gate, setGate] = useState<SeasonGateStatus>(() =>
    getSeasonGateStatus(new Date(), false)
  );
  const [entries, setEntries] = useState<ChainEntry[]>(initialChain);

  useEffect(() => {
    setMounted(true);
    const params = new URLSearchParams(window.location.search);
    const forceLive = params.get("preview") === "live";
    const status = getSeasonGateStatus(new Date(), forceLive);
    setGate(status);

    // Only keep & display leaderboard during the 10-day LIVE window
    if (status.mode === "LIVE") {
      if (initialChain.length > 0) {
        setEntries(initialChain);
        saveLocalChain(year, initialChain);
      } else {
        const saved = getLocalChain(year);
        if (saved.length > 0) setEntries(saved);
      }
    }
  }, [initialChain, year]);

  const joinHref = useMemo(() => {
    if (entries.length === 0) return "/#create-wish";
    return `/?chain=${encodeWishChain(entries)}#create-wish`;
  }, [entries]);

  if (!mounted) return null;

  // 2 Jan - 30 Nov (LATE) OR 1 Dec - 21 Dec (WAIT) => Hide leaderboard & show Season Lock Card
  if (gate.mode !== "LIVE") {
    return (
      <section className="mx-auto mt-6 w-full max-w-xl">
        <div className="glass-card rounded-[2rem] border border-amber-400/25 bg-black/55 p-6 sm:p-7 text-center shadow-2xl">
          <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-200">
            <Lock className="h-3.5 w-3.5" />
            <span>{gate.unlockLabel}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">
            {gate.headline}
          </h2>

          <p className="mx-auto max-w-md text-xs sm:text-sm leading-relaxed text-slate-300 mb-5">
            {gate.subtext}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-amber-200">
              <Clock className="h-3.5 w-3.5" />
              {gate.daysLeft} दिन बाकी
            </span>
            <Link
              href="/capsule"
              className="btn-glass inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Lock {gate.activeYear} Goals
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // LIVE SEASON (22 Dec - 1 Jan): Show First-Wisher Chain Leaderboard
  if (entries.length === 0) return null;

  const nextRank = entries.length + 1;

  return (
    <section className="mx-auto mt-6 w-full max-w-xl">
      <div className="glass-card relative overflow-hidden rounded-[2rem] border border-amber-300/25 bg-black/50 p-5 sm:p-6 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-black/40"
              style={{ color: accentColor }}
            >
              <Trophy className="h-4 w-4" />
            </div>
            <div className="text-left">
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                First-Wisher Race {year}
              </h3>
              <p className="text-[11px] text-slate-400">
                सबसे पहले सरप्राइज़ भेजने वालों की लाइव लिस्ट (1 Jan तक)
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
            <Flame className="h-3 w-3" />
            {entries.length} Shared
          </span>
        </div>

        {/* Ranked Chain List */}
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {entries.map((entry, idx) => {
            const isFirst = idx === 0;
            return (
              <div
                key={`${entry.name}-${entry.time}-${idx}`}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition ${
                  isFirst
                    ? "border-amber-300/45 bg-gradient-to-r from-amber-500/20 via-amber-400/10 to-transparent"
                    : "border-white/10 bg-white/5"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      isFirst
                        ? "bg-amber-400 text-black"
                        : "bg-white/10 text-slate-200"
                    }`}
                  >
                    {getRankMedal(idx)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-xs sm:text-sm font-bold text-white">
                        {entry.name}
                      </p>
                      {isFirst && (
                        <Crown
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: primaryColor }}
                        />
                      )}
                    </div>
                    <p className="truncate text-[11px] text-slate-400">
                      Sent to <span className="text-slate-200">{entry.to}</span>
                    </p>
                  </div>
                </div>

                <span className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-black/40 border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200">
                  <Clock className="h-3 w-3 opacity-80" />
                  {entry.time || "Just now"}
                </span>
              </div>
            );
          })}
        </div>

        {/* Viral Join Next Rank CTA */}
        {showJoinButton && (
          <div className="mt-4 pt-3 border-t border-white/10 text-center">
            <Link
              href={joinHref}
              className="btn-premium w-full rounded-2xl py-3 px-4 text-xs sm:text-sm inline-flex items-center justify-center gap-2"
            >
              <Send className="h-3.5 w-3.5" />
              Join #{nextRank} &amp; Share Your {year} Surprise
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
