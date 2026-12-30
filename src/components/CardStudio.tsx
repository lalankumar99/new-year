/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  Check,
  Copy,
  Download,
  Frame,
  Image as ImageIcon,
  Share2,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  User,
} from "lucide-react";
import {
  POSTER_ASPECTS,
  POSTER_QUOTES,
  POSTER_TEMPLATES,
  type PhotoFrameStyle,
  type PosterAspect,
} from "@/data/posterThemes";
import { exportPosterPng, renderPosterToCanvas } from "@/lib/posterEngine";
import { getSavedUserDisplayName, saveUserDisplayName } from "@/lib/linkCodec";

interface CardStudioProps {
  year: number;
  defaultThemeId: string;
}

const FRAME_STYLES: { id: PhotoFrameStyle; label: string }[] = [
  { id: "gold-ring", label: "Gold Ring" },
  { id: "royal-arch", label: "Royal Arch" },
  { id: "soft-card", label: "Soft Card" },
];

const DEFAULT_STUDIO_URL = "https://happy-new-year-mu-ten.vercel.app/studio";

const LIMITS = {
  senderName: 40,
  tagline: 56,
  recipientName: 48,
  headline: 60,
  body: 220,
} as const;

function buildPosterShareCaption(
  year: number,
  headline: string,
  senderName: string,
  studioUrl: string
): string {
  const isHindi = /[\u0900-\u097F]/.test(`${headline} ${senderName}`);
  const cleanSender = senderName.trim();

  if (isHindi) {
    const intro = cleanSender
      ? `✨ ${cleanSender} की तरफ़ से नववर्ष ${year} की हार्दिक शुभकामनाएँ! ✨`
      : `✨ नववर्ष ${year} की हार्दिक शुभकामनाएँ! ✨`;

    return [
      intro,
      "",
      `यह HD पोस्टर मैंने इस फ्री वेब ऐप से सिर्फ 10 सेकंड में बनाया है।`,
      `आप भी अपनी फोटो और नाम के साथ अपना शानदार New Year ${year} पोस्टर ज़रूर ट्राई करें 👇`,
      studioUrl,
    ].join("\n");
  }

  const intro = cleanSender
    ? `✨ Warm New Year ${year} wishes from ${cleanSender}! ✨`
    : `✨ Happy New Year ${year}! ✨`;

  return [
    intro,
    "",
    `I created this HD New Year poster in seconds with this free web app.`,
    `Try making yours with your photo & name here 👇`,
    studioUrl,
  ].join("\n");
}

export default function CardStudio({ year }: CardStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [templateId, setTemplateId] = useState<string>(POSTER_TEMPLATES[0].id);
  const [aspect, setAspect] = useState<PosterAspect>("portrait");

  const [headline, setHeadline] = useState<string>(POSTER_QUOTES[0].headline);
  const [body, setBody] = useState<string>(POSTER_QUOTES[0].body);
  const [senderName, setSenderName] = useState<string>("");
  const [tagline, setTagline] = useState<string>("");
  const [recipientName, setRecipientName] = useState<string>("");

  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoFrame, setPhotoFrame] = useState<PhotoFrameStyle>("gold-ring");
  const [photoZoom, setPhotoZoom] = useState<number>(1.08);
  const [photoOffsetY, setPhotoOffsetY] = useState<number>(0);
  const [showFrameBorder, setShowFrameBorder] = useState<boolean>(true);

  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [shareFeedback, setShareFeedback] = useState<string>("");
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);

  const activeTemplate =
    POSTER_TEMPLATES.find((t) => t.id === templateId) ?? POSTER_TEMPLATES[0];

  const verticalTemplates = POSTER_TEMPLATES.filter(
    (t) => t.orientation === "vertical"
  );
  const wideTemplates = POSTER_TEMPLATES.filter(
    (t) => t.orientation === "wide"
  );

  // Load saved user display name automatically
  useEffect(() => {
    const saved = getSavedUserDisplayName();
    if (saved) setSenderName(saved);
  }, []);

  // Re-render HD Canvas whenever any setting changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    setIsRendering(true);

    const timer = window.setTimeout(async () => {
      if (cancelled) return;
      try {
        await renderPosterToCanvas(canvas, {
          template: activeTemplate,
          aspect,
          year,
          headline,
          body,
          senderName: senderName || "Your Name",
          tagline,
          recipientName,
          userPhotoUrl: photoDataUrl,
          photoFrame,
          photoZoom,
          photoOffsetY,
          showFrameBorder,
        });
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    activeTemplate,
    aspect,
    year,
    headline,
    body,
    senderName,
    tagline,
    recipientName,
    photoDataUrl,
    photoFrame,
    photoZoom,
    photoOffsetY,
    showFrameBorder,
  ]);

  const getStudioUrl = () =>
    typeof window !== "undefined" && window.location.origin.startsWith("http")
      ? `${window.location.origin}/studio`
      : DEFAULT_STUDIO_URL;

  const handleSelectTemplate = (id: string) => {
    const found = POSTER_TEMPLATES.find((t) => t.id === id);
    if (!found) return;
    setTemplateId(found.id);
    if (found.orientation === "wide" && aspect !== "wide") {
      setAspect("wide");
    } else if (found.orientation === "vertical" && aspect === "wide") {
      setAspect("portrait");
    }
  };

  const handleSenderChange = (val: string) => {
    setSenderName(val);
    if (val.trim()) saveUserDisplayName(val.trim());
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
        setPhotoZoom(1.08);
        setPhotoOffsetY(0);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    exportPosterPng(canvas, `happy-new-year-${year}-${aspect}.png`);
  };

  const handleCopyCaption = async () => {
    const caption = buildPosterShareCaption(
      year,
      headline,
      senderName,
      getStudioUrl()
    );
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      window.setTimeout(() => setCopiedCaption(false), 2200);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleSharePoster = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const shareCaption = buildPosterShareCaption(
      year,
      headline,
      senderName,
      getStudioUrl()
    );

    // Silent clipboard backup in case a messaging app strips text alongside file attachments
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareCaption).catch(() => {});
    }

    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png", 1.0)
      );

      if (blob) {
        const file = new File([blob], `happy-new-year-${year}-${aspect}.png`, {
          type: "image/png",
        });

        if (
          typeof navigator !== "undefined" &&
          navigator.share &&
          navigator.canShare &&
          navigator.canShare({ files: [file] })
        ) {
          await navigator.share({
            title: `Happy New Year ${year} Poster`,
            text: shareCaption,
            files: [file],
          });
          setShareFeedback("Shared with Link!");
          return;
        }
      }

      // Desktop / unsupported browser fallback: save HD PNG + open WhatsApp with caption & link
      handleDownload();
      const waUrl = `https://wa.me/?text=${encodeURIComponent(shareCaption)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      setShareFeedback("PNG Saved + Link Ready!");
    } catch {
      // User cancelled share sheet
    } finally {
      window.setTimeout(() => setShareFeedback(""), 2400);
    }
  };

  const aspectInfo = POSTER_ASPECTS[aspect];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Live HD Poster Preview (Top on mobile, Sticky Right on desktop) */}
      <div className="order-1 lg:order-2 lg:col-span-7 lg:sticky lg:top-24 flex flex-col items-center">
        <div className="glass-card rounded-3xl p-4 sm:p-5 w-full flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-semibold text-amber-200 inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Live HD Preview
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {isRendering
                ? "Rendering..."
                : `${aspectInfo.width} × ${aspectInfo.height} PNG`}
            </span>
          </div>

          <div className="w-full flex items-center justify-center rounded-2xl bg-black/40 p-2 sm:p-3 border border-white/10">
            <canvas
              ref={canvasRef}
              className={`w-full h-auto rounded-xl shadow-2xl transition-opacity duration-150 ${
                isRendering ? "opacity-80" : "opacity-100"
              } ${
                aspect === "status"
                  ? "max-w-[300px] sm:max-w-[330px]"
                  : aspect === "portrait"
                    ? "max-w-[380px] sm:max-w-[420px]"
                    : "max-w-full"
              }`}
            />
          </div>

          {/* Primary Action Buttons right under Preview */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
            <button
              type="button"
              onClick={handleDownload}
              className="btn-premium w-full rounded-2xl py-3.5 px-4 text-sm font-bold inline-flex items-center justify-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download HD PNG
            </button>

            <button
              type="button"
              onClick={handleSharePoster}
              className="btn-glass w-full rounded-2xl py-3.5 px-4 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 border border-amber-400/30 hover:border-amber-400/60"
            >
              {shareFeedback ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>{shareFeedback}</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4 text-amber-300" />
                  <span>Share Poster + Link</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Copy Caption + App Link */}
          <button
            type="button"
            onClick={handleCopyCaption}
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-amber-200 transition"
          >
            {copiedCaption ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">
                  Caption + App Link Copied!
                </span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-amber-300" />
                <span>Copy Share Caption &amp; App Link</span>
              </>
            )}
          </button>
        </div>

        <p className="mt-3 text-center text-xs text-slate-400">
          100% Private — आपकी फोटो और टेक्स्ट सिर्फ आपके फोन पर प्रोसेस होते हैं।
        </p>
      </div>

      {/* Studio Controls */}
      <div className="order-2 lg:order-1 lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-brand-primary" />
            <h2 className="text-lg font-bold text-white">Pro Poster Studio</h2>
          </div>
          <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            10 HD Scenes
          </span>
        </div>

        {/* 1. Export Size */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            1. Poster Size
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(POSTER_ASPECTS) as PosterAspect[]).map((key) => {
              const cfg = POSTER_ASPECTS[key];
              const active = aspect === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAspect(key)}
                  className={`rounded-xl py-2.5 px-2 text-center border transition ${
                    active
                      ? "bg-brand-primary text-black border-brand-primary font-extrabold shadow-lg"
                      : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 font-semibold"
                  }`}
                >
                  <div className="text-xs">{cfg.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Background Photo Templates */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-300">
            2. Choose DSLR Background
          </label>

          {/* 6 Vertical */}
          <div>
            <p className="text-[11px] text-slate-400 mb-1.5">
              Vertical Posters (4:5 &amp; 9:16 Status)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {verticalTemplates.map((tpl) => {
                const selected = tpl.id === templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl.id)}
                    className={`group relative overflow-hidden rounded-xl border-2 transition text-left ${
                      selected
                        ? "border-amber-400 ring-2 ring-amber-400/40 scale-[1.02]"
                        : "border-white/10 hover:border-white/30"
                    }`}
                  >
                    <img
                      src={tpl.imageSrc}
                      alt={tpl.name}
                      loading="lazy"
                      className="h-24 w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-1.5 py-1">
                      <p className="truncate text-[10px] font-semibold text-white">
                        {tpl.name}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Widescreen */}
          <div>
            <p className="text-[11px] text-slate-400 mb-1.5">
              Widescreen Banners (16:9 HD)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {wideTemplates.map((tpl) => {
                const selected = tpl.id === templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl.id)}
                    className={`group relative overflow-hidden rounded-xl border-2 transition text-left ${
                      selected
                        ? "border-amber-400 ring-2 ring-amber-400/40 scale-[1.02]"
                        : "border-white/10 hover:border-white/30"
                    }`}
                  >
                    <img
                      src={tpl.imageSrc}
                      alt={tpl.name}
                      loading="lazy"
                      className="h-16 w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-2 py-1">
                      <p className="truncate text-[10px] font-semibold text-white">
                        {tpl.name}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. User Photo (Crafto Style) */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-black/25 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5">
              <ImageIcon className="h-4 w-4 text-amber-300" />
              3. Your Photo (Crafto Style)
            </span>
            {photoDataUrl && (
              <button
                type="button"
                onClick={() => setPhotoDataUrl(null)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>

          <label className="btn-glass w-full cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-2 border border-white/15 hover:border-amber-400/40">
            <ImageIcon className="h-4 w-4 text-brand-primary" />
            {photoDataUrl ? "Change Portrait Photo" : "Upload Your Photo"}
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>

          {photoDataUrl && (
            <div className="space-y-3 pt-1">
              {/* Frame Shape */}
              <div className="grid grid-cols-3 gap-1.5">
                {FRAME_STYLES.map((fs) => (
                  <button
                    key={fs.id}
                    type="button"
                    onClick={() => setPhotoFrame(fs.id)}
                    className={`rounded-lg py-1.5 text-[11px] font-semibold border transition ${
                      photoFrame === fs.id
                        ? "border-amber-400 bg-amber-400/15 text-amber-200"
                        : "border-white/10 bg-white/5 text-slate-300"
                    }`}
                  >
                    {fs.label}
                  </button>
                ))}
              </div>

              {/* Zoom & Face Y Position */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Sliders className="h-3 w-3 text-amber-300" />
                    Photo Zoom
                  </span>
                  <span className="tabular-nums">{photoZoom.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={2}
                  step={0.05}
                  value={photoZoom}
                  onChange={(e) => setPhotoZoom(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />

                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span>Face Position (Up / Down)</span>
                  <span className="tabular-nums">
                    {Math.round(photoOffsetY * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={-0.5}
                  max={0.5}
                  step={0.05}
                  value={photoOffsetY}
                  onChange={(e) => setPhotoOffsetY(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* 4. Nameplate Details */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <User className="h-3.5 w-3.5 text-amber-300" />
            <span>4. Name &amp; Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <input
                type="text"
                maxLength={LIMITS.senderName}
                value={senderName}
                onChange={(e) => handleSenderChange(e.target.value)}
                placeholder="Aapka Naam (e.g. Lalan Kumar)"
                className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
              />
              <div className="mt-1 text-right text-[10px] text-slate-500 tabular-nums">
                {senderName.length}/{LIMITS.senderName}
              </div>
            </div>

            <div>
              <input
                type="text"
                maxLength={LIMITS.tagline}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="City / Tagline (Optional)"
                className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
              />
              <div className="mt-1 text-right text-[10px] text-slate-500 tabular-nums">
                {tagline.length}/{LIMITS.tagline}
              </div>
            </div>
          </div>

          <div>
            <input
              type="text"
              maxLength={LIMITS.recipientName}
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Kiske liye? (Optional — e.g. Mere Sabhi Pyare Dosto Ke Liye)"
              className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
            />
            <div className="mt-1 text-right text-[10px] text-slate-500 tabular-nums">
              {recipientName.length}/{LIMITS.recipientName}
            </div>
          </div>
        </div>

        {/* 5. Quick Shayari Presets & Custom Text */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <Type className="h-3.5 w-3.5 text-amber-300" />
            <span>5. Poster Headline &amp; Shayari</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {POSTER_QUOTES.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setHeadline(q.headline);
                  setBody(q.body);
                }}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-200 transition hover:border-amber-400/50 hover:bg-amber-400/10"
              >
                {q.label}
              </button>
            ))}
          </div>

          <div>
            <input
              type="text"
              maxLength={LIMITS.headline}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Poster Headline..."
              className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm font-semibold text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
            />
            <div className="mt-1 text-right text-[10px] text-slate-500 tabular-nums">
              {headline.length}/{LIMITS.headline}
            </div>
          </div>

          <div>
            <textarea
              rows={3}
              maxLength={LIMITS.body}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Apni shayari ya greeting message likhein..."
              className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
            />
            <div className="mt-1 text-right text-[10px] text-slate-500 tabular-nums">
              {body.length}/{LIMITS.body}
            </div>
          </div>

          {/* Subtle Editorial Border Toggle */}
          <label className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-3.5 py-2.5 text-xs text-slate-300 cursor-pointer">
            <span className="inline-flex items-center gap-2">
              <Frame className="h-3.5 w-3.5 text-amber-300" />
              Subtle Gold Editorial Border
            </span>
            <input
              type="checkbox"
              checked={showFrameBorder}
              onChange={(e) => setShowFrameBorder(e.target.checked)}
              className="h-4 w-4 accent-amber-400"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
