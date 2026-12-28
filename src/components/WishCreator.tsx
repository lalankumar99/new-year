"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Gift,
  Link2,
  Share2,
  Sparkles,
  User,
  Users,
  Wand2,
} from "lucide-react";
import wishesHi from "@/data/wishes-hi.json";
import wishesEn from "@/data/wishes-en.json";
import manifest from "@/data/assets-manifest.json";
import { YEARLY_THEMES } from "@/lib/yearEngine";
import { buildWishUrl, type WishLanguage } from "@/lib/linkCodec";

interface WishCreatorProps {
  year: number;
  defaultThemeId: string;
}

interface WishItem {
  id: string;
  category: string;
  lang: string;
  text: string;
}

const ALL_WISHES: WishItem[] = [...wishesHi, ...wishesEn];

const GROUP_PRESETS = [
  "Friends Squad",
  "Family Group",
  "College Group",
  "Besties",
];

export default function WishCreator({ year, defaultThemeId }: WishCreatorProps) {
  const [isGroup, setIsGroup] = useState(false);
  const [fromName, setFromName] = useState("");
  const [toName, setToName] = useState("");
  const [lang, setLang] = useState<WishLanguage>("hi");
  const [themeId, setThemeId] = useState(defaultThemeId);
  const [bgId, setBgId] = useState(manifest.backgrounds[0]?.id ?? "bg-royal-night");
  const [selectedWishId, setSelectedWishId] = useState<string | null>(null);
  const [customMsg, setCustomMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const filteredWishes = useMemo(() => {
    return ALL_WISHES.filter((w) => w.lang === lang).map((w) => ({
      ...w,
      rendered: w.text.replaceAll("{year}", String(year)),
    }));
  }, [lang, year]);

  const defaultWish = filteredWishes[0];
  const activeWishId = customMsg.trim()
    ? undefined
    : selectedWishId && filteredWishes.some((w) => w.id === selectedWishId)
      ? selectedWishId
      : defaultWish?.id;

  const activeMessage = customMsg.trim()
    ? customMsg.trim()
    : filteredWishes.find((w) => w.id === activeWishId)?.rendered ||
      `Happy New Year ${year}!`;

  const activeTheme =
    YEARLY_THEMES.find((t) => t.id === themeId) ?? YEARLY_THEMES[0];

  const activeBg =
    manifest.backgrounds.find((b) => b.id === bgId) ?? manifest.backgrounds[0];

  const resolvedTo = isGroup
    ? toName.trim() || "Everyone"
    : toName.trim() || undefined;

  const shortPreviewUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://your-site.vercel.app";
    return buildWishUrl(origin, {
      from: fromName.trim() || "Your Friend",
      to: resolvedTo,
      msg: activeMessage,
      wishId: activeWishId,
      year,
      themeId,
      bgId,
      lang,
      isGroup,
    });
  }, [fromName, resolvedTo, activeMessage, activeWishId, year, themeId, bgId, lang, isGroup]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortPreviewUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy your personalized New Year link:", shortPreviewUrl);
    }
  };

  const handleWhatsAppShare = () => {
    const sender = fromName.trim() || "Your Friend";
    const groupLabel = toName.trim() || "Group";

    const text = isGroup
      ? `🎁 *${sender}* ne poore *${groupLabel}* ke liye ek *${year} Surprise Gift* bheja hai! 🎉\n\nApna naam daal kar apna *${year}* Lucky Card kholein 👇\n${shortPreviewUrl}`
      : `✨ *${sender}* ne aapke liye ek special *Happy New Year ${year}* wish bheji hai! 🎉\n\nDekhne ke liye click karein 👇\n${shortPreviewUrl}`;

    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="create-wish" className="w-full max-w-4xl mx-auto">
      <div className="flex items-center gap-2 mb-4">
        <Wand2 className="h-5 w-5 text-brand-primary" />
        <h2 className="text-lg sm:text-xl font-bold text-white">
          Create Personalized {year} Wish Link
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Form Controls */}
        <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
          {/* Mode Switcher: Single vs WhatsApp Group */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-black/35 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => {
                setIsGroup(false);
                setToName("");
              }}
              className={`rounded-xl py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                !isGroup
                  ? "bg-brand-primary text-black shadow-md"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Single Person
            </button>
            <button
              type="button"
              onClick={() => {
                setIsGroup(true);
                if (!toName.trim()) setToName("Friends Squad");
              }}
              className={`rounded-xl py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                isGroup
                  ? "bg-brand-primary text-black shadow-md"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              WhatsApp Group 🎁
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Aapka Naam *
              </label>
              <input
                type="text"
                maxLength={40}
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                placeholder="Jaise: Lalan"
                className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {isGroup ? "Group Ka Naam" : "Kiske Liye (Optional)"}
              </label>
              <input
                type="text"
                maxLength={40}
                value={toName}
                onChange={(e) => setToName(e.target.value)}
                placeholder={isGroup ? "Jaise: Friends Squad" : "Jaise: Aman"}
                className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Group Preset Pills */}
          {isGroup && (
            <div className="flex flex-wrap gap-1.5">
              {GROUP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setToName(preset)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition ${
                    toName === preset
                      ? "border-brand-primary bg-white/15 text-white"
                      : "border-white/10 bg-black/25 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          )}

          {/* Language Switcher */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Language / भाषा
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "hi", label: "हिंदी" },
                  { id: "hinglish", label: "Hinglish" },
                  { id: "en", label: "English" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setLang(item.id);
                    setSelectedWishId(null);
                    setCustomMsg("");
                  }}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    lang === item.id
                      ? "bg-brand-primary text-black shadow-md"
                      : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Shayari Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Ready Shayari Chunein (Short Link)
            </label>
            <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
              {filteredWishes.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setSelectedWishId(w.id);
                    setCustomMsg("");
                  }}
                  className={`w-full text-left rounded-xl p-2.5 text-xs leading-relaxed border transition ${
                    !customMsg.trim() && activeWishId === w.id
                      ? "border-brand-primary bg-white/10 text-white"
                      : "border-white/10 bg-black/20 text-slate-300 hover:bg-white/5"
                  }`}
                >
                  {w.rendered}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Message */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Ya Apna Custom Message Likhein
            </label>
            <textarea
              rows={2}
              maxLength={240}
              value={customMsg}
              onChange={(e) => {
                setCustomMsg(e.target.value);
                if (e.target.value.trim()) setSelectedWishId(null);
              }}
              placeholder="Yahan apni pasand ki wish likhein..."
              className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
            />
          </div>

          {/* Theme Color Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Card Theme Color
            </label>
            <div className="flex flex-wrap gap-2">
              {YEARLY_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  title={t.name}
                  onClick={() => setThemeId(t.id)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    themeId === t.id ? "scale-110 border-white" : "border-white/20"
                  }`}
                  style={{ background: t.primary }}
                />
              ))}
            </div>
          </div>

          {/* Background Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Background Style
            </label>
            <div className="grid grid-cols-5 gap-2">
              {manifest.backgrounds.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  title={bg.name}
                  onClick={() => setBgId(bg.id)}
                  className={`h-9 rounded-lg border-2 transition ${
                    bgId === bg.id ? "border-white scale-105" : "border-white/15"
                  }`}
                  style={{ background: bg.fallbackGradient }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Live Preview & Share */}
        <div className="flex flex-col gap-4">
          <div
            className="relative flex-1 min-h-[300px] rounded-3xl p-6 sm:p-8 border border-white/20 flex flex-col items-center justify-center text-center overflow-hidden shadow-2xl"
            style={{ background: activeBg?.fallbackGradient }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(circle at 50% 25%, ${activeTheme.glow}, transparent 65%)`,
              }}
            />

            <div className="relative z-10 max-w-sm">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest border mb-4"
                style={{
                  borderColor: activeTheme.primary,
                  color: activeTheme.accent,
                  backgroundColor: "rgba(0,0,0,0.35)",
                }}
              >
                {isGroup ? (
                  <>
                    <Gift className="h-3 w-3" />
                    Group Gift Mode
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3" />
                    Live Preview
                  </>
                )}
              </span>

              {resolvedTo && (
                <p className="text-sm text-slate-200 mb-1">
                  {isGroup ? "For Everyone in " : "Dear "}
                  <span className="font-bold text-white">{resolvedTo}</span>,
                </p>
              )}

              <h3
                className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4"
                style={{ color: activeTheme.accent }}
              >
                Happy New Year {year}
              </h3>

              <p className="text-sm sm:text-base leading-relaxed text-slate-100/95 mb-5">
                {activeMessage}
              </p>

              <p className="text-xs uppercase tracking-[0.2em] text-slate-300">
                — From{" "}
                <span className="font-bold" style={{ color: activeTheme.secondary }}>
                  {fromName.trim() || "A Friend"}
                </span>
              </p>

              {isGroup && (
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-black/35 border border-white/15 px-3 py-1.5 text-[11px] text-slate-200">
                  <Gift className="h-3.5 w-3.5 text-brand-primary" />
                  Includes Personal {year} Lucky Gift for Every Member
                </div>
              )}
            </div>
          </div>

          {/* Short Link Preview Box */}
          <div className="glass-card rounded-2xl px-4 py-2.5 flex items-center gap-2 text-xs text-slate-300">
            <Link2 className="h-3.5 w-3.5 shrink-0 text-brand-primary" />
            <span className="truncate font-mono text-[11px] text-brand-accent/90">
              {shortPreviewUrl}
            </span>
          </div>

          {/* Share Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="btn-premium rounded-2xl px-5 py-3.5 text-sm inline-flex items-center justify-center gap-2"
            >
              <Share2 className="h-4 w-4" />
              {isGroup ? "Share in WhatsApp Group" : "Share on WhatsApp"}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="btn-glass rounded-2xl px-5 py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  Link Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Wish Link
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
