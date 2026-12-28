"use client";

import { useEffect, useState } from "react";
import {
  Download,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Sparkles,
  Trash2,
  Unlock,
} from "lucide-react";
import { YEARLY_THEMES } from "@/lib/yearEngine";

interface TimeCapsuleProps {
  year: number;
  defaultThemeId: string;
}

interface CapsuleItem {
  id: string;
  author: string;
  category: string;
  goal: string;
  year: number;
  createdAt: string;
  unlockDate: string; // YYYY-MM-DD
}

const STORAGE_KEY = "hny_time_capsules_v1";

const CATEGORIES = [
  "Career & Study",
  "Health & Fitness",
  "Money & Savings",
  "Personal Growth",
  "Family & Love",
];

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 6);
}

export default function TimeCapsule({ year, defaultThemeId }: TimeCapsuleProps) {
  const [mounted, setMounted] = useState(false);
  const [capsules, setCapsules] = useState<CapsuleItem[]>([]);
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [goal, setGoal] = useState("");
  const [unlockMode, setUnlockMode] = useState<"nextYear" | "midYear">("nextYear");
  const [peekingIds, setPeekingIds] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState("");

  const theme =
    YEARLY_THEMES.find((t) => t.id === defaultThemeId) ?? YEARLY_THEMES[0];

  useEffect(() => {
    setMounted(true);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CapsuleItem[];
        if (Array.isArray(parsed)) setCapsules(parsed);
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  const persist = (next: CapsuleItem[]) => {
    setCapsules(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota issues
    }
  };

  const handleLockCapsule = () => {
    const cleanGoal = goal.trim();
    if (!cleanGoal) {
      setNotice("Pehle apna goal ya secret promise likhein.");
      return;
    }

    const unlockDate =
      unlockMode === "midYear" ? `${year}-07-01` : `${year + 1}-01-01`;

    const item: CapsuleItem = {
      id: `cap-${Date.now()}`,
      author: author.trim() || "Me",
      category,
      goal: cleanGoal.slice(0, 320),
      year,
      createdAt: new Date().toISOString().slice(0, 10),
      unlockDate,
    };

    persist([item, ...capsules]);
    setGoal("");
    setNotice(`Time Capsule ${unlockDate} tak lock ho gaya!`);
  };

  const handleDelete = (id: string) => {
    persist(capsules.filter((c) => c.id !== id));
  };

  const togglePeek = (id: string) => {
    setPeekingIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(capsules, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `new-year-${year}-time-capsules.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCertificate = (item: CapsuleItem) => {
    const canvas = document.createElement("canvas");
    const w = 1080;
    const h = 1350;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, theme.bg);
    bg.addColorStop(0.5, theme.surface);
    bg.addColorStop(1, theme.bg);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Ambient glow
    const glow = ctx.createRadialGradient(w / 2, 340, 40, w / 2, 340, 620);
    glow.addColorStop(0, `${theme.primary}44`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Luxury borders
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 10;
    ctx.strokeRect(48, 48, w - 96, h - 96);

    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(72, 72, w - 144, h - 144);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Header
    ctx.fillStyle = theme.accent;
    ctx.font = "700 30px sans-serif";
    ctx.fillText(`TIME CAPSULE • ${item.year}`, w / 2, 170);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 66px sans-serif";
    ctx.fillText("RESOLUTION PLEDGE", w / 2, 255);

    ctx.fillStyle = theme.primary;
    ctx.font = "700 32px sans-serif";
    ctx.fillText(item.category.toUpperCase(), w / 2, 335);

    // Divider
    ctx.fillStyle = `${theme.primary}99`;
    ctx.fillRect(w / 2 - 120, 390, 240, 4);

    // Goal text
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "500 42px sans-serif";
    const lines = wrapLines(ctx, `“${item.goal}”`, w - 220);
    const startY = 540;
    lines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, startY + idx * 64);
    });

    // Footer metadata
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 28px sans-serif";
    ctx.fillText(`SEALED BY: ${item.author.toUpperCase()}`, w / 2, h - 255);

    ctx.fillStyle = theme.accent;
    ctx.font = "700 30px sans-serif";
    ctx.fillText(`UNLOCK DATE: ${item.unlockDate}`, w / 2, h - 190);

    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.font = "500 22px sans-serif";
    ctx.fillText("Happy New Year Evergreen • 100% Private Local Capsule", w / 2, h - 115);

    const a = document.createElement("a");
    a.download = `resolution-${item.year}-${item.id}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  const todayIso = mounted ? new Date().toISOString().slice(0, 10) : "2000-01-01";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Create & Lock Form */}
      <div className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-brand-primary" />
          <h2 className="text-lg font-bold text-white">
            Lock a {year} Promise
          </h2>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Aapka Naam
          </label>
          <input
            type="text"
            maxLength={36}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Jaise: Lalan"
            className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Goal Category
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                  category === cat
                    ? "bg-brand-primary text-black border-brand-primary"
                    : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Apna Secret Goal ya Letter Likhein *
          </label>
          <textarea
            rows={4}
            maxLength={320}
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder={`Is saal ${year} mein main kya achieve karna chahta hoon...`}
            className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Kab Unlock Ho?
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setUnlockMode("nextYear")}
              className={`rounded-xl py-2.5 text-xs font-bold border transition ${
                unlockMode === "nextYear"
                  ? "bg-brand-primary text-black border-brand-primary"
                  : "bg-white/5 text-slate-300 border-white/10"
              }`}
            >
              1 Jan {year + 1}
            </button>
            <button
              type="button"
              onClick={() => setUnlockMode("midYear")}
              className={`rounded-xl py-2.5 text-xs font-bold border transition ${
                unlockMode === "midYear"
                  ? "bg-brand-primary text-black border-brand-primary"
                  : "bg-white/5 text-slate-300 border-white/10"
              }`}
            >
              1 July {year}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLockCapsule}
          className="btn-premium w-full rounded-2xl py-3.5 text-sm inline-flex items-center justify-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Seal &amp; Lock Time Capsule
        </button>

        {notice && <p className="text-xs text-brand-accent">{notice}</p>}
      </div>

      {/* Saved Capsules Vault */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-brand-primary" />
            <h2 className="text-lg font-bold text-white">
              Your Sealed Vault ({mounted ? capsules.length : 0})
            </h2>
          </div>

          {mounted && capsules.length > 0 && (
            <button
              type="button"
              onClick={handleExportBackup}
              className="btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5 text-brand-primary" />
              Backup JSON
            </button>
          )}
        </div>

        {mounted && capsules.length === 0 && (
          <div className="glass-card rounded-3xl p-8 text-center">
            <Lock className="mx-auto h-8 w-8 text-slate-500 mb-3" />
            <p className="text-sm text-slate-300">
              Abhi koi Time Capsule lock nahi hai. Apna pehla {year} goal lock karein—ye
              100% aapke device mein private rahega.
            </p>
          </div>
        )}

        <div className="space-y-3">
          {mounted &&
            capsules.map((item) => {
              const isUnlocked = todayIso >= item.unlockDate;
              const isVisible = isUnlocked || Boolean(peekingIds[item.id]);

              return (
                <div
                  key={item.id}
                  className="glass-card rounded-2xl p-5 space-y-3 border-white/15"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isUnlocked ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                          <Unlock className="h-3 w-3" />
                          Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                          <Lock className="h-3 w-3" />
                          Opens {item.unlockDate}
                        </span>
                      )}
                      <span className="text-xs font-semibold text-slate-300">
                        {item.category}
                      </span>
                    </div>

                    <span className="text-[11px] text-slate-400">
                      By {item.author}
                    </span>
                  </div>

                  <p
                    className={`text-sm leading-relaxed transition ${
                      isVisible
                        ? "text-slate-100"
                        : "select-none blur-sm text-slate-400"
                    }`}
                  >
                    {item.goal}
                  </p>

                  <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {!isUnlocked && (
                        <button
                          type="button"
                          onClick={() => togglePeek(item.id)}
                          className="btn-glass rounded-xl px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          {isVisible ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              Hide
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              Peek
                            </>
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDownloadCertificate(item)}
                        className="btn-glass rounded-xl px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Download className="h-3.5 w-3.5 text-brand-primary" />
                        Certificate PNG
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="rounded-xl p-1.5 text-slate-400 hover:text-rose-400 transition"
                      title="Delete capsule"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
