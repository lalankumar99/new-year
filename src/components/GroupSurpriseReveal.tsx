"use client";

import { useEffect, useMemo, useState } from "react";
import { Gift, RotateCcw, Search, Share2, Sparkles, UserCheck } from "lucide-react";
import fortunes from "@/data/fortunes.json";
import {
  getSavedUserDisplayName,
  saveUserDisplayName,
  type WishLanguage,
} from "@/lib/linkCodec";
import ScratchCardGift from "@/components/ScratchCardGift";

interface GroupSurpriseRevealProps {
  year: number;
  senderName: string;
  groupName?: string;
  members?: string[];
  lang: WishLanguage;
  primaryColor: string;
  accentColor: string;
  glowColor: string;
}

interface FortuneItem {
  id: string;
  badge: string;
  emoji: string;
  hi: string;
  hinglish: string;
  en: string;
}

const FORTUNE_LIST: FortuneItem[] = fortunes;

function pickFortuneForName(name: string, year: number): FortuneItem {
  const key = `${name.trim().toLowerCase()}-${year}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return FORTUNE_LIST[hash % FORTUNE_LIST.length];
}

export default function GroupSurpriseReveal({
  year,
  senderName,
  groupName,
  members = [],
  lang,
  primaryColor,
  accentColor,
  glowColor,
}: GroupSurpriseRevealProps) {
  const [memberName, setMemberName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeName, setActiveName] = useState<string | null>(null);
  const [autoDetected, setAutoDetected] = useState(false);
  const [isScratched, setIsScratched] = useState(false);

  // Auto-open with saved name from phone browser (survives closing site)
  useEffect(() => {
    const saved = getSavedUserDisplayName();
    if (saved) {
      setActiveName(saved);
      setAutoDetected(true);
    }
  }, []);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => m.toLowerCase().includes(q));
  }, [members, searchQuery]);

  const fortune = activeName ? pickFortuneForName(activeName, year) : null;
  const fortuneText = fortune
    ? fortune[lang].replaceAll("{year}", String(year))
    : "";

  const selectNameAndOpen = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    saveUserDisplayName(clean);
    setIsScratched(false);
    setAutoDetected(false);
    setActiveName(clean);
  };

  const handleOpenCard = () => {
    selectNameAndOpen(memberName);
  };

  const handleReset = () => {
    setActiveName(null);
    setAutoDetected(false);
    setMemberName("");
    setSearchQuery("");
    setIsScratched(false);
  };

  const handleShareResult = () => {
    if (!fortune || !activeName) return;
    const currentUrl =
      typeof window !== "undefined" ? window.location.href : "";
    const groupTitle = groupName || "All Group Members";
    const text =
      `${fortune.emoji} *${activeName}* ne scratch kiya apna *${year} Lucky Gift*: *${fortune.badge}*!\n\n` +
      `“${fortuneText}”\n\n` +
      `🎁 *${senderName}* to share *${groupTitle}* — Click to open our surprise 👇\n${currentUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div
      className="luxury-border relative mt-6 overflow-hidden rounded-[2rem] border border-white/15 bg-black/45 p-5 sm:p-7 text-center backdrop-blur-xl"
      style={{ boxShadow: `0 22px 50px -18px ${glowColor}` }}
    >
      {/* Subtle top glow accent */}
      <div
        className="pointer-events-none absolute -top-20 left-1/2 h-40 w-72 -translate-x-1/2 rounded-full blur-3xl opacity-35"
        style={{ background: primaryColor }}
      />

      {!activeName ? (
        <div className="relative z-10 space-y-4">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-100">
            <Gift className="h-3.5 w-3.5" style={{ color: primaryColor }} />
            <span>
              {groupName ? `${groupName} Gift Box` : "All Group Members Gift Box"}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            {members.length > 0
              ? `Apna Naam Tap Karein & ${year} Gift Kholein 🎁`
              : `Scratch Your ${year} Lucky Card 🎁`}
          </h2>

          <p className="mx-auto max-w-sm text-xs sm:text-sm leading-relaxed text-slate-300">
            <strong className="text-white">{senderName}</strong> ne sabhi group members ke liye personal{" "}
            <strong className="text-white">{year}</strong> Golden Scratch Surprise bheja hai!
          </p>

          {/* VIP Group Member Gift Wall */}
          {members.length > 0 && (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-black/35 p-3.5 text-left">
              {members.length > 8 && (
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Apna naam search karein..."
                    className="w-full rounded-xl border border-white/15 bg-black/50 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                {filteredMembers.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => selectNameAndOpen(name)}
                    className="group flex items-center justify-center gap-1.5 rounded-xl border border-amber-300/25 bg-gradient-to-br from-amber-500/15 via-white/5 to-emerald-500/10 px-3 py-2.5 text-xs sm:text-sm font-bold text-amber-100 transition hover:scale-[1.03] hover:border-amber-300 hover:bg-amber-400/20 active:scale-95"
                  >
                    <Gift
                      className="h-3.5 w-3.5 shrink-0 transition group-hover:rotate-12"
                      style={{ color: accentColor }}
                    />
                    <span className="truncate">{name}</span>
                  </button>
                ))}
              </div>

              {filteredMembers.length === 0 && (
                <p className="text-center text-xs text-slate-400 py-2">
                  Naam list mein nahi mila? Niche apna naam likh kar gift kholein 👇
                </p>
              )}
            </div>
          )}

          {/* Open Fallback Input (Works for anyone even if not in list) */}
          <div className="pt-1">
            {members.length > 0 && (
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Ya apna naam yahan likhein
              </p>
            )}
            <div className="mx-auto flex max-w-md flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                maxLength={32}
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleOpenCard();
                }}
                placeholder="Apna naam likhein..."
                className="flex-1 rounded-2xl border border-white/15 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={handleOpenCard}
                className="btn-premium rounded-2xl px-6 py-3 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
              >
                <Sparkles className="h-4 w-4" />
                Open My Gift
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 space-y-4 animate-fade-up">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-200">
              <Sparkles className="h-3 w-3" style={{ color: accentColor }} />
              <span>
                {isScratched
                  ? `${activeName}'s ${year} Gift Unlocked!`
                  : `Welcome ${activeName}! Scratch Gold Foil`}
              </span>
            </div>

            {autoDetected && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-200">
                <UserCheck className="h-3 w-3" />
                Auto-Saved Name
              </span>
            )}
          </div>

          {fortune && (
            <ScratchCardGift
              year={year}
              memberName={activeName}
              emoji={fortune.emoji}
              badge={fortune.badge}
              fortuneText={fortuneText}
              primaryColor={primaryColor}
              accentColor={accentColor}
              onRevealed={() => setIsScratched(true)}
            />
          )}

          {/* Action buttons appear cleanly once scratched (plus switch name anytime) */}
          <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
            {isScratched && (
              <button
                type="button"
                onClick={handleShareResult}
                className="btn-premium rounded-2xl px-5 py-3 text-xs sm:text-sm inline-flex items-center justify-center gap-2 animate-fade-up"
              >
                <Share2 className="h-4 w-4" />
                Share Result in Group
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="btn-glass rounded-2xl px-4 py-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {members.length > 0 ? "Switch / Pick Another Name" : "Try Another Name"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
