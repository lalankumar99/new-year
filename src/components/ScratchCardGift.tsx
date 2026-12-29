"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Sparkles } from "lucide-react";

interface ScratchCardGiftProps {
  year: number;
  memberName: string;
  emoji: string;
  badge: string;
  fortuneText: string;
  primaryColor: string;
  accentColor: string;
  onRevealed?: () => void;
}

export default function ScratchCardGift({
  year,
  memberName,
  emoji,
  badge,
  fortuneText,
  primaryColor,
  accentColor,
  onRevealed,
}: ScratchCardGiftProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 520;
    const h = 300;
    canvas.width = w;
    canvas.height = h;

    // Metallic golden foil coating
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#fbbf24");
    grad.addColorStop(0.35, "#fef08a");
    grad.addColorStop(0.65, "#f59e0b");
    grad.addColorStop(1, "#b45309");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal shimmer texture
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 14;
    for (let x = -h; x < w + h; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    // Inner foil border
    ctx.strokeStyle = "rgba(120, 53, 15, 0.35)";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Scratch prompt text on foil
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#451a03";
    ctx.font = "800 32px sans-serif";
    ctx.fillText("SCRATCH HERE ✨", w / 2, h / 2 - 18);

    ctx.fillStyle = "rgba(69, 26, 3, 0.8)";
    ctx.font = "600 18px sans-serif";
    ctx.fillText(
      `${memberName}'s ${year} Lucky Gift`,
      w / 2,
      h / 2 + 24
    );

    setRevealed(false);
    strokeCountRef.current = 0;
  }, [memberName, year]);

  const checkScratchProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 16; // fast sampling
    let total = 0;

    for (let i = 3; i < imgData.length; i += 4 * step) {
      total++;
      if (imgData[i] < 128) cleared++;
    }

    if (total > 0 && cleared / total >= 0.42) {
      setRevealed(true);
      onRevealed?.();
    }
  };

  const scratchAt = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 8 === 0) {
      checkScratchProgress();
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return;
    isDrawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratchAt(e);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || revealed) return;
    scratchAt(e);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    checkScratchProgress();
  };

  const handleInstantReveal = () => {
    setRevealed(true);
    onRevealed?.();
  };

  return (
    <div className="space-y-3">
      <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/20 bg-black/50 shadow-2xl">
        {/* Hidden Prize Layer Underneath */}
        <div className="min-h-[235px] sm:min-h-[250px] flex flex-col items-center justify-center p-5 sm:p-6 text-center">
          <div className="text-4xl mb-2" aria-hidden="true">
            {emoji}
          </div>

          <div
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider mb-2.5"
            style={{
              borderColor: primaryColor,
              color: accentColor,
              backgroundColor: "rgba(0,0,0,0.45)",
            }}
          >
            {badge}
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold text-white mb-2">
            {memberName} — {year} Fortune
          </h3>

          <p className="text-xs sm:text-sm leading-relaxed text-slate-100">
            {fortuneText}
          </p>
        </div>

        {/* Golden Scratch Foil Canvas Overlay */}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`absolute inset-0 h-full w-full touch-none cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
            revealed ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        />
      </div>

      {!revealed && (
        <button
          type="button"
          onClick={handleInstantReveal}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 hover:text-white transition"
        >
          <Sparkles className="h-3 w-3 text-brand-primary" />
          Scratch with finger (or tap here to reveal)
        </button>
      )}
    </div>
  );
}
