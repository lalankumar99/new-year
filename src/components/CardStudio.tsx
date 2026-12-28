"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Download, Image as ImageIcon, Sparkles, Trash2 } from "lucide-react";
import manifest from "@/data/assets-manifest.json";
import { YEARLY_THEMES } from "@/lib/yearEngine";

interface CardStudioProps {
  year: number;
  defaultThemeId: string;
}

type CardFormat = "square" | "status";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 5);
}

export default function CardStudio({ year, defaultThemeId }: CardStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [format, setFormat] = useState<CardFormat>("status");
  const [name, setName] = useState("");
  const [message, setMessage] = useState(
    `May ${year} bring happiness, good health, and big wins every single day.`
  );
  const [themeId, setThemeId] = useState(defaultThemeId);
  const [frameColor, setFrameColor] = useState(
    manifest.frames[0]?.borderColor ?? "#f59e0b"
  );
  const [stickerEmoji, setStickerEmoji] = useState(
    manifest.stickers[0]?.emoji ?? "✨"
  );
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);

  const activeTheme =
    YEARLY_THEMES.find((t) => t.id === themeId) ?? YEARLY_THEMES[0];

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 1080;
    const h = format === "status" ? 1920 : 1080;
    canvas.width = w;
    canvas.height = h;

    const drawCard = (userImg?: HTMLImageElement) => {
      // Base luxury dark gradient background
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, activeTheme.bg);
      bgGrad.addColorStop(0.5, activeTheme.surface);
      bgGrad.addColorStop(1, activeTheme.bg);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft ambient spotlight glow
      const spot = ctx.createRadialGradient(w / 2, h * 0.34, 40, w / 2, h * 0.34, w * 0.72);
      spot.addColorStop(0, `${activeTheme.primary}55`);
      spot.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);

      // Decorative subtle gold bokeh particles
      for (let i = 0; i < 42; i++) {
        const px = ((i * 197) % (w - 80)) + 40;
        const py = ((i * 313) % (h - 80)) + 40;
        const r = (i % 5) * 2.5 + 2;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? `${activeTheme.accent}33` : `${activeTheme.primary}28`;
        ctx.fill();
      }

      // Outer & inner luxury borders
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = 10;
      ctx.strokeRect(48, 48, w - 96, h - 96);

      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 72, w - 144, h - 144);

      const centerY = format === "status" ? h * 0.5 : h * 0.52;

      // Sticker emblem
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "84px sans-serif";
      ctx.fillText(stickerEmoji, w / 2, format === "status" ? 270 : 165);

      // Optional User Photo inside circular luxury frame
      let titleY = format === "status" ? centerY - 220 : centerY - 125;
      if (userImg) {
        const radius = format === "status" ? 175 : 130;
        const imgCy = format === "status" ? 560 : 350;

        ctx.save();
        ctx.beginPath();
        ctx.arc(w / 2, imgCy, radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        // Cover fit inside circle
        const scale = Math.max(
          (radius * 2) / userImg.width,
          (radius * 2) / userImg.height
        );
        const dw = userImg.width * scale;
        const dh = userImg.height * scale;
        ctx.drawImage(userImg, w / 2 - dw / 2, imgCy - dh / 2, dw, dh);
        ctx.restore();

        // Ring border
        ctx.beginPath();
        ctx.arc(w / 2, imgCy, radius + 6, 0, Math.PI * 2);
        ctx.strokeStyle = frameColor;
        ctx.lineWidth = 10;
        ctx.stroke();

        titleY = format === "status" ? 865 : 555;
      }

      // Main Year Title
      ctx.fillStyle = activeTheme.accent;
      ctx.font = `800 ${format === "status" ? 68 : 54}px sans-serif`;
      ctx.fillText("HAPPY NEW YEAR", w / 2, titleY);

      ctx.fillStyle = activeTheme.primary;
      ctx.font = `800 ${format === "status" ? 185 : 140}px sans-serif`;
      ctx.fillText(String(year), w / 2, titleY + (format === "status" ? 160 : 120));

      // Message text wrapped cleanly
      ctx.fillStyle = "#f1f5f9";
      ctx.font = `500 ${format === "status" ? 42 : 32}px sans-serif`;
      const lines = wrapText(ctx, message.trim() || `Happy New Year ${year}!`, w - 220);
      const lineHeight = format === "status" ? 62 : 46;
      const msgStartY = titleY + (format === "status" ? 320 : 235);

      lines.forEach((line, idx) => {
        ctx.fillText(line, w / 2, msgStartY + idx * lineHeight);
      });

      // Divider line
      const dividerY = format === "status" ? h - 340 : h - 190;
      ctx.fillStyle = `${frameColor}aa`;
      ctx.fillRect(w / 2 - 110, dividerY, 220, 4);

      // Sender name
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 ${format === "status" ? 30 : 24}px sans-serif`;
      ctx.fillText("WARM WISHES FROM", w / 2, dividerY + 55);

      ctx.fillStyle = activeTheme.accent;
      ctx.font = `800 ${format === "status" ? 56 : 42}px sans-serif`;
      ctx.fillText(name.trim() || "Your Name", w / 2, dividerY + 120);
    };

    if (photoDataUrl) {
      const img = new window.Image();
      img.onload = () => drawCard(img);
      img.src = photoDataUrl;
    } else {
      drawCard();
    }
  }, [format, name, message, activeTheme, frameColor, stickerEmoji, photoDataUrl, year]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `happy-new-year-${year}-${format}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Studio Controls */}
      <div className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-brand-primary" />
          <h2 className="text-lg font-bold text-white">Customize Your Card</h2>
        </div>

        {/* Size Format */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Export Size
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFormat("status")}
              className={`rounded-xl py-2.5 text-xs font-bold border transition ${
                format === "status"
                  ? "bg-brand-primary text-black border-brand-primary"
                  : "bg-white/5 text-slate-300 border-white/10"
              }`}
            >
              9:16 Status (HD)
            </button>
            <button
              type="button"
              onClick={() => setFormat("square")}
              className={`rounded-xl py-2.5 text-xs font-bold border transition ${
                format === "square"
                  ? "bg-brand-primary text-black border-brand-primary"
                  : "bg-white/5 text-slate-300 border-white/10"
              }`}
            >
              1:1 Post (HD)
            </button>
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Aapka Naam
          </label>
          <input
            type="text"
            maxLength={32}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Apna naam likhein..."
            className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
          />
        </div>

        {/* Message */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Greeting Message
          </label>
          <textarea
            rows={3}
            maxLength={160}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-brand-primary focus:outline-none"
          />
        </div>

        {/* Optional Photo Upload */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Add Your Photo (Browser Only - Safe)
          </label>
          <div className="flex items-center gap-2">
            <label className="btn-glass flex-1 cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-2">
              <ImageIcon className="h-4 w-4 text-brand-primary" />
              {photoDataUrl ? "Change Photo" : "Choose Photo"}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {photoDataUrl && (
              <button
                type="button"
                onClick={() => setPhotoDataUrl(null)}
                className="btn-glass rounded-xl p-2.5 text-rose-400"
                title="Remove photo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Theme Colors */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Theme Palette
          </label>
          <div className="flex flex-wrap gap-2">
            {YEARLY_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.name}
                onClick={() => setThemeId(t.id)}
                className={`h-8 w-8 rounded-full border-2 transition ${
                  themeId === t.id ? "scale-110 border-white" : "border-white/20"
                }`}
                style={{ background: t.primary }}
              />
            ))}
          </div>
        </div>

        {/* Frame Border Color */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Frame Border
          </label>
          <div className="flex flex-wrap gap-2">
            {manifest.frames.map((frame) => (
              <button
                key={frame.id}
                type="button"
                onClick={() => setFrameColor(frame.borderColor)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition ${
                  frameColor === frame.borderColor
                    ? "border-white bg-white/15 text-white"
                    : "border-white/15 bg-black/20 text-slate-300"
                }`}
              >
                {frame.name.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Stickers */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Top Emblem Sticker
          </label>
          <div className="grid grid-cols-6 gap-2">
            {manifest.stickers.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStickerEmoji(s.emoji)}
                className={`rounded-xl py-2 text-xl border transition ${
                  stickerEmoji === s.emoji
                    ? "border-brand-primary bg-white/15 scale-105"
                    : "border-white/10 bg-black/20 hover:bg-white/5"
                }`}
              >
                {s.emoji}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="btn-premium w-full rounded-2xl py-3.5 text-sm inline-flex items-center justify-center gap-2"
        >
          <Download className="h-4 w-4" />
          Download HD PNG ({format === "status" ? "1080×1920" : "1080×1080"})
        </button>
      </div>

      {/* Live Canvas Preview */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <div className="glass-card rounded-3xl p-4 sm:p-5 w-full flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className={`w-full rounded-2xl shadow-2xl border border-white/10 ${
              format === "status" ? "max-w-[340px]" : "max-w-[460px]"
            }`}
          />
        </div>
        <p className="mt-3 text-xs text-slate-400">
          100% private — your photo never leaves your device.
        </p>
      </div>
    </div>
  );
}
