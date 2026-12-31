"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Gift,
  Link2,
  Lock,
  Share2,
  Sparkles,
  Trash2,
  Trophy,
  User,
  Users,
  Wand2,
} from "lucide-react";
import wishesHi from "@/data/wishes-hi.json";
import wishesEn from "@/data/wishes-en.json";
import manifest from "@/data/assets-manifest.json";
import { YEARLY_THEMES } from "@/lib/yearEngine";
import {
  buildWhatsAppShareMessage,
  buildWishUrl,
  getSavedGroupRoster,
  getSavedUserDisplayName,
  parseGroupMembers,
  saveGroupRoster,
  saveUserDisplayName,
  type WishLanguage,
  type WishPayload,
} from "@/lib/linkCodec";
import {
  appendToWishChain,
  decodeWishChain,
  encodeWishChain,
  getLocalChain,
  getSeasonGateStatus,
  saveLocalChain,
  type ChainEntry,
  type SeasonGateStatus,
} from "@/lib/seasonGate";
import FirstWisherBoard from "@/components/FirstWisherBoard";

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

interface RemoteWisher {
  name: string;
  to?: string;
  istTime: string;
}

const ALL_WISHES: WishItem[] = [...wishesHi, ...wishesEn];

const GROUP_PRESETS = [
  "All Group Members",
  "College Students",
  "Friends Squad",
  "Family Group",
];

export default function WishCreator({ year, defaultThemeId }: WishCreatorProps) {
  const [mounted, setMounted] = useState(false);
  const [gate, setGate] = useState<SeasonGateStatus>(() =>
    getSeasonGateStatus(new Date(), false)
  );
  const [chainEntries, setChainEntries] = useState<ChainEntry[]>([]);
  const [globalCount, setGlobalCount] = useState<number>(0);
  const [isGroup, setIsGroup] = useState(false);
  const [fromName, setFromName] = useState("");
  const [toName, setToName] = useState("");
  const [membersInput, setMembersInput] = useState("");
  const [lang, setLang] = useState<WishLanguage>("hi");
  const [themeId, setThemeId] = useState(defaultThemeId);
  const [bgId, setBgId] = useState(manifest.backgrounds[0]?.id ?? "bg-royal-night");
  const [selectedWishId, setSelectedWishId] = useState<string | null>(null);
  const [customMsg, setCustomMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("https://happy-new-year-mu-ten.vercel.app");

  // Auto-restore saved sender name, group roster, season gate & global First-Wisher list
  useEffect(() => {
    setMounted(true);
    let cancelled = false;

    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
      const params = new URLSearchParams(window.location.search);
      const forceLive = params.get("preview") === "live";
      setGate(getSeasonGateStatus(new Date(), forceLive));

      const incomingChain = decodeWishChain(params.get("chain"));
      if (incomingChain.length > 0) {
        setChainEntries(incomingChain);
      } else {
        const localChain = getLocalChain(year);
        if (localChain.length > 0) setChainEntries(localChain);
      }
    }

    const savedName = getSavedUserDisplayName();
    if (savedName) setFromName(savedName);

    const savedRoster = getSavedGroupRoster();
    if (savedRoster) setMembersInput(savedRoster);

    // Load global count & wishers from Upstash Redis
    fetch(`/api/wishers?year=${year}`, { method: "GET", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            totalCount?: number;
            wishers?: RemoteWisher[];
          } | null
        ) => {
          if (cancelled || !data?.ok) return;
          if (typeof data.totalCount === "number") {
            setGlobalCount(data.totalCount);
          }
          if (Array.isArray(data.wishers) && data.wishers.length > 0) {
            const remoteChain: ChainEntry[] = data.wishers.map((w) => ({
              name: w.name,
              to: w.to || "Friends & Family",
              time: w.istTime || "Just now",
            }));
            setChainEntries((prev) => (prev.length > 0 ? prev : remoteChain));
          }
        }
      )
      .catch(() => {
        // Offline fallback handled cleanly
      });

    return () => {
      cancelled = true;
    };
  }, [year]);

  const parsedMembers = useMemo(
    () => (isGroup ? parseGroupMembers(membersInput) : []),
    [isGroup, membersInput]
  );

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
    ? toName.trim() || "All Group Members"
    : toName.trim() || undefined;

  const wishPayload: WishPayload = useMemo(
    () => ({
      from: fromName.trim() || "Lalan Kumar",
      to: resolvedTo,
      msg: activeMessage,
      wishId: activeWishId,
      year,
      themeId,
      bgId,
      lang,
      isGroup,
      members: parsedMembers.length > 0 ? parsedMembers : undefined,
    }),
    [
      fromName,
      resolvedTo,
      activeMessage,
      activeWishId,
      year,
      themeId,
      bgId,
      lang,
      isGroup,
      parsedMembers,
    ]
  );

  const shortPreviewUrl = useMemo(
    () => buildWishUrl(origin, wishPayload),
    [origin, wishPayload]
  );

  const saveWisherGlobally = (sender: string, target: string) => {
    fetch("/api/wishers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        name: sender,
        to: target,
        year,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            totalCount?: number;
            wishers?: RemoteWisher[];
          } | null
        ) => {
          if (!data?.ok) return;
          if (typeof data.totalCount === "number") {
            setGlobalCount(data.totalCount);
          }
          if (Array.isArray(data.wishers) && data.wishers.length > 0) {
            const remoteChain: ChainEntry[] = data.wishers.map((w) => ({
              name: w.name,
              to: w.to || "Friends & Family",
              time: w.istTime || "Just now",
            }));
            setChainEntries(remoteChain);
            saveLocalChain(year, remoteChain.slice(0, 30));
          }
        }
      )
      .catch(() => {
        // Ignore network errors — local chain already saved
      });
  };

  const buildTrackedShareUrl = (): string => {
    const targetLabel =
      wishPayload.to || (wishPayload.isGroup ? "All Group Members" : "Friend");

    const updatedChain = appendToWishChain(
      chainEntries,
      wishPayload.from,
      targetLabel
    );
    setChainEntries(updatedChain);
    saveLocalChain(year, updatedChain);

    // Save to Upstash Redis so every device sees this wisher live
    saveWisherGlobally(wishPayload.from, targetLabel);

    const encodedChain = encodeWishChain(updatedChain.slice(0, 15));
    const sentEpochMins = Math.floor(Date.now() / 60_000);
    return `${shortPreviewUrl}?chain=${encodedChain}&ts=${sentEpochMins}`;
  };

  const handleFromNameChange = (val: string) => {
    setFromName(val);
    if (val.trim()) saveUserDisplayName(val);
  };

  const handleMembersChange = (val: string) => {
    setMembersInput(val);
    saveGroupRoster(val);
  };

  const handleCopy = async () => {
    const finalUrl = buildTrackedShareUrl();
    try {
      await navigator.clipboard.writeText(finalUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy your personalized New Year link:", finalUrl);
    }
  };

  const handleWhatsAppShare = () => {
    const finalUrl = buildTrackedShareUrl();
    const text = buildWhatsAppShareMessage(finalUrl, wishPayload);
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  // Year-Wise Season Lock (Jan 2 - Dec 21): Show LATE / WAIT card instead of Wish Creator
  if (mounted && gate.mode !== "LIVE") {
    return (
      <section className="w-full max-w-3xl mx-auto">
        <div className="glass-card rounded-[2rem] border border-amber-400/25 bg-black/50 p-7 sm:p-10 text-center shadow-2xl">
          <div className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-amber-200">
            <Lock className="h-3.5 w-3.5" />
            <span>{gate.unlockLabel}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
            {gate.headline}
          </h2>

          <p className="mx-auto max-w-lg text-sm sm:text-base leading-relaxed text-slate-300 mb-6">
            {gate.subtext}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-xs sm:text-sm font-bold text-amber-200">
              <Clock className="h-4 w-4" />
              अगला सीज़न: {gate.daysLeft} दिन बाकी
            </span>
            <Link
              href="/capsule"
              className="btn-premium inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-xs sm:text-sm"
            >
              Lock {gate.activeYear} Goals
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const displayRaceCount = Math.max(globalCount, chainEntries.length);

  return (
    <section className="w-full max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Wand2 className="h-5 w-5 text-brand-primary" />
          <h2 className="text-lg sm:text-xl font-bold text-white">
            Create Personalized {year} Wish Link
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-200">
          <Trophy className="h-3.5 w-3.5" />
          {displayRaceCount > 0
            ? `Join #${displayRaceCount + 1} in First-Wisher Race`
            : `Be #1 First Wisher • 1 Jan तक Live`}
        </span>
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
                if (!toName.trim()) setToName("All Group Members");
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
                onChange={(e) => handleFromNameChange(e.target.value)}
                placeholder="Jaise: Lalan Kumar"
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
                placeholder={isGroup ? "Jaise: College Students" : "Jaise: Aman"}
                className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Group Preset Pills + VIP Student/Friend Roster */}
          {isGroup && (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-black/25 p-3.5">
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

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-amber-200">
                    Saare Friends / Students ke Naam (VIP Gift Wall)
                  </label>
                  {membersInput.trim() && (
                    <button
                      type="button"
                      onClick={() => handleMembersChange("")}
                      className="inline-flex items-center gap-1 text-[11px] text-rose-300 hover:text-rose-200"
                    >
                      <Trash2 className="h-3 w-3" />
                      Clear
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={membersInput}
                  onChange={(e) => handleMembersChange(e.target.value)}
                  placeholder="Comma se naam likhein: Aman, Rohit, Priya, Neha, Ankush..."
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    {parsedMembers.length > 0
                      ? `✅ ${parsedMembers.length} members add ho gaye (Auto-saved)`
                      : "Khali chhodne par bhi koi apna naam daal kar gift khol sakega"}
                  </span>
                  <span>Max 45</span>
                </div>

                {parsedMembers.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                    {parsedMembers.map((member) => (
                      <span
                        key={member}
                        className="rounded-full bg-amber-400/15 border border-amber-300/30 px-2.5 py-0.5 text-[11px] font-medium text-amber-100"
                      >
                        🎁 {member}
                      </span>
                    ))}
                  </div>
                )}
              </div>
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
                    {parsedMembers.length > 0
                      ? `VIP Group (${parsedMembers.length} Members)`
                      : "Group Gift Mode"}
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
                  {fromName.trim() || "Lalan Kumar"}
                </span>
              </p>

              {isGroup && (
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-black/35 border border-white/15 px-3 py-1.5 text-[11px] text-slate-200">
                  <Gift className="h-3.5 w-3.5 text-brand-primary" />
                  {parsedMembers.length > 0
                    ? `${parsedMembers.length} Members tap karke apna Personal Gift kholenge`
                    : `Includes Personal ${year} Lucky Gift for Every Member`}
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

      {/* Live Global First-Wisher Board (visible across all devices) */}
      <FirstWisherBoard
        year={year}
        initialChain={chainEntries}
        showJoinButton={false}
        primaryColor={activeTheme.primary}
        accentColor={activeTheme.accent}
      />
    </section>
  );
}
