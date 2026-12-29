"use client";

import { useState } from "react";
import { Gift, RotateCcw, Share2, Sparkles } from "lucide-react";
import fortunes from "@/data/fortunes.json";
import type { WishLanguage } from "@/lib/linkCodec";
import ScratchCardGift from "@/components/ScratchCardGift";

interface GroupSurpriseRevealProps {
  year: number;
  senderName: string;
  groupName?: string;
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
  lang,
  primaryColor,
  accentColor,
  glowColor,
}: GroupSurpriseRevealProps) {
  const [memberName, setMemberName] = useState("");
  const [activeName, setActiveName] = useState<string | null>(null);
  const [isScratched, setIsScratched] = useState(false);

  const fortune = activeName ? pickFortuneForName(activeName, year) : null;
  const fortuneText = fortune
    ? fortune[lang].replaceAll("{year}", String(year))
    : "";

  const handleOpenCard = () => {
    const clean = memberName.trim();
    if (!clean) return;
    setIsScratched(false);
    setActiveName(clean);
  };

  const handleReset = () => {
    setActiveName(null);
    setMemberName("");
    setIsScratched(false);
  };

  const handleShareResult = () => {
    if (!fortune || !activeName) return;
    const currentUrl =
      typeof window !== "undefined" ? window.location.href : "";
    const text = `${fortune.emoji} *${activeName}* ne scratch kiya apna *${year} Lucky Card*: *${fortune.badge}*!\n\n“${fortuneText}”\n\n🎁 ${senderName} ke is group surprise mein apna *${year}* scratch card kholo 👇\n${currentUrl}`;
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
              {groupName ? `${groupName} Gift Box` : "Group Surprise Box"}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            Scratch Your {year} Lucky Card 🎁
          </h2>

          <p className="mx-auto max-w-sm text-xs sm:text-sm leading-relaxed text-slate-300">
            Apna naam daalein aur golden card scratch karke dekhein{" "}
            <strong className="text-white">{year}</strong> mein aapko kya gift milne wala hai!
          </p>

          <div className="mx-auto flex max-w-md flex-col sm:flex-row gap-2.5 pt-1">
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
              Get Card
            </button>
          </div>
        </div>
      ) : (
        <div className="relative z-10 space-y-4 animate-fade-up">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-200">
            <Sparkles className="h-3 w-3" style={{ color: accentColor }} />
            <span>
              {isScratched
                ? `${activeName}'s ${year} Gift Unlocked!`
                : `Scratch the Gold Foil Below`}
            </span>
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

          {/* Action buttons appear cleanly once scratched (plus reset anytime) */}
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
              Try Another Name
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
