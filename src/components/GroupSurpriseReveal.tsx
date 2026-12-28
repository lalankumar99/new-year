"use client";

import { useState } from "react";
import { Gift, RotateCcw, Share2, Sparkles } from "lucide-react";
import fortunes from "@/data/fortunes.json";
import type { WishLanguage } from "@/lib/linkCodec";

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
  const [revealedName, setRevealedName] = useState<string | null>(null);

  const fortune = revealedName
    ? pickFortuneForName(revealedName, year)
    : null;

  const fortuneText = fortune
    ? fortune[lang].replaceAll("{year}", String(year))
    : "";

  const handleReveal = () => {
    const clean = memberName.trim();
    if (!clean) return;
    setRevealedName(clean);
  };

  const handleShareResult = () => {
    if (!fortune || !revealedName) return;
    const currentUrl =
      typeof window !== "undefined" ? window.location.href : "";
    const text = `${fortune.emoji} *${revealedName}* ka *${year} Lucky Card*: *${fortune.badge}*!\n\n“${fortuneText}”\n\n🎁 ${senderName} ke is group gift mein apna *${year}* luck check karo 👇\n${currentUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div
      className="mt-6 rounded-3xl border border-white/15 bg-black/35 p-5 sm:p-6 text-center backdrop-blur-md"
      style={{ boxShadow: `0 16px 40px -18px ${glowColor}` }}
    >
      {!revealedName ? (
        <div className="space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-slate-200">
            <Gift className="h-3.5 w-3.5" style={{ color: primaryColor }} />
            <span>
              {groupName ? `${groupName} Surprise` : "Group Member Surprise"}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-white">
            Apna {year} Lucky Gift Kholein 🎁
          </h2>

          <p className="text-xs sm:text-sm text-slate-300">
            Apna naam likhein aur dekhein{" "}
            <strong className="text-white">{year}</strong> aapke liye kya special lekar aa raha hai!
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
            <input
              type="text"
              maxLength={32}
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleReveal();
              }}
              placeholder="Apna naam likhein..."
              className="flex-1 rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-white/40 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleReveal}
              className="btn-premium rounded-xl px-5 py-2.5 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
            >
              <Sparkles className="h-4 w-4" />
              Open Gift
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 animate-fade-up">
          <div className="text-4xl" aria-hidden="true">
            {fortune?.emoji}
          </div>

          <div
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold uppercase tracking-wider"
            style={{
              borderColor: primaryColor,
              color: accentColor,
              backgroundColor: "rgba(0,0,0,0.4)",
            }}
          >
            {fortune?.badge}
          </div>

          <h3 className="text-xl sm:text-2xl font-extrabold text-white">
            {revealedName} — Your {year} Fortune
          </h3>

          <p className="mx-auto max-w-md text-sm sm:text-base leading-relaxed text-slate-100">
            {fortuneText}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleShareResult}
              className="btn-premium rounded-xl px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <Share2 className="h-4 w-4" />
              Share Result in Group
            </button>
            <button
              type="button"
              onClick={() => {
                setRevealedName(null);
                setMemberName("");
              }}
              className="btn-glass rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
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
