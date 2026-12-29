"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Link2,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
} from "lucide-react";
import { YEARLY_THEMES } from "@/lib/yearEngine";
import {
  getSavedUserDisplayName,
  requestPersistentStorage,
  saveUserDisplayName,
} from "@/lib/linkCodec";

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
const IDB_NAME = "hny_lifetime_vault_db";
const IDB_STORE = "capsules";
const IDB_KEY = "all_capsules";

const CATEGORIES = [
  "Career & Study",
  "Health & Fitness",
  "Money & Savings",
  "Personal Growth",
  "Family & Love",
];

// --- IndexedDB Mirror Helpers (Extra safety layer beyond localStorage) ---
function openVaultDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function saveToIndexedDb(items: CapsuleItem[]): Promise<void> {
  const db = await openVaultDb();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(items, IDB_KEY);
  } catch {
    // Ignore IDB errors in restricted modes
  }
}

async function loadFromIndexedDb(): Promise<CapsuleItem[] | null> {
  const db = await openVaultDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => {
        resolve(Array.isArray(req.result) ? (req.result as CapsuleItem[]) : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function mergeCapsules(primary: CapsuleItem[], incoming: CapsuleItem[]): CapsuleItem[] {
  const seen = new Set<string>();
  const merged: CapsuleItem[] = [];
  for (const item of [...primary, ...incoming]) {
    if (!item || !item.id || !item.goal) continue;
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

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
  const [unlockMode, setUnlockMode] = useState<"nextYear" | "midYear" | "twoYears">(
    "nextYear"
  );
  const [peekingIds, setPeekingIds] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const theme =
    YEARLY_THEMES.find((t) => t.id === defaultThemeId) ?? YEARLY_THEMES[0];

  const persist = (next: CapsuleItem[]) => {
    setCapsules(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      requestPersistentStorage();
    } catch {
      // Ignore quota issues
    }
    void saveToIndexedDb(next);
  };

  useEffect(() => {
    setMounted(true);
    requestPersistentStorage();

    const savedName = getSavedUserDisplayName();
    if (savedName) setAuthor(savedName);

    const initVault = async () => {
      let localList: CapsuleItem[] = [];
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CapsuleItem[];
          if (Array.isArray(parsed)) localList = parsed;
        }
      } catch {
        // Ignore corrupt localStorage
      }

      const idbList = (await loadFromIndexedDb()) || [];
      let combined = mergeCapsules(localList, idbList);

      // Check if opened via Private Magic Vault Restore Link (#vault=...)
      if (typeof window !== "undefined" && window.location.hash.startsWith("#vault=")) {
        try {
          const encoded = window.location.hash.slice(7);
          const jsonStr = decodeURIComponent(escape(window.atob(encoded)));
          const restored = JSON.parse(jsonStr) as CapsuleItem[];
          if (Array.isArray(restored) && restored.length > 0) {
            combined = mergeCapsules(restored, combined);
            setNotice(`✅ ${restored.length} Time Capsule(s) Magic Link se restore ho gaye!`);
            window.history.replaceState(null, "", window.location.pathname);
          }
        } catch {
          // Ignore malformed hash
        }
      }

      if (combined.length > 0) {
        setCapsules(combined);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(combined));
        } catch {
          // Ignore
        }
        void saveToIndexedDb(combined);
      }
    };

    void initVault();
  }, []);

  const handleAuthorChange = (val: string) => {
    setAuthor(val);
    if (val.trim()) saveUserDisplayName(val);
  };

  const handleLockCapsule = () => {
    const cleanGoal = goal.trim();
    if (!cleanGoal) {
      setNotice("Pehle apna goal ya secret promise likhein.");
      return;
    }

    const unlockDate =
      unlockMode === "midYear"
        ? `${year}-07-01`
        : unlockMode === "twoYears"
          ? `${year + 2}-01-01`
          : `${year + 1}-01-01`;

    const item: CapsuleItem = {
      id: `cap-${Date.now()}`,
      author: author.trim() || "Lalan Kumar",
      category,
      goal: cleanGoal.slice(0, 320),
      year,
      createdAt: new Date().toISOString().slice(0, 10),
      unlockDate,
    };

    persist([item, ...capsules]);
    setGoal("");
    setNotice(`🔒 Time Capsule ${unlockDate} tak permanently save & lock ho gaya!`);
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
    setNotice("✅ Backup JSON download ho gaya!");
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as CapsuleItem[];
        if (Array.isArray(parsed)) {
          const merged = mergeCapsules(parsed, capsules);
          persist(merged);
          setNotice(`✅ ${parsed.length} capsule(s) backup se restore ho gaye!`);
        }
      } catch {
        setNotice("Galat JSON file hai. Sahi backup file chunein.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleCopyMagicVaultLink = async () => {
    if (capsules.length === 0 || typeof window === "undefined") return;
    try {
      const encoded = window.btoa(
        unescape(encodeURIComponent(JSON.stringify(capsules)))
      );
      const magicUrl = `${window.location.origin}/capsule#vault=${encoded}`;
      await navigator.clipboard.writeText(magicUrl);
      setLinkCopied(true);
      setNotice(
        "🔗 Private Vault Link copy ho gaya! Isse apne WhatsApp 'Message Yourself' mein save kar lein — naye phone par bhi data wapas aa jaayega."
      );
      window.setTimeout(() => setLinkCopied(false), 2600);
    } catch {
      setNotice("Link copy nahi ho paya, Backup JSON use karein.");
    }
  };

  const handleDownloadCertificate = (item: CapsuleItem) => {
    const canvas = document.createElement("canvas");
    const w = 1080;
    const h = 1350;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, theme.bg);
    bg.addColorStop(0.5, theme.surface);
    bg.addColorStop(1, theme.bg);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w / 2, 340, 40, w / 2, 340, 620);
    glow.addColorStop(0, `${theme.primary}44`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 10;
    ctx.strokeRect(48, 48, w - 96, h - 96);

    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(72, 72, w - 144, h - 144);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = theme.accent;
    ctx.font = "700 30px sans-serif";
    ctx.fillText(`TIME CAPSULE • ${item.year}`, w / 2, 170);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 66px sans-serif";
    ctx.fillText("RESOLUTION PLEDGE", w / 2, 255);

    ctx.fillStyle = theme.primary;
    ctx.font = "700 32px sans-serif";
    ctx.fillText(item.category.toUpperCase(), w / 2, 335);

    ctx.fillStyle = `${theme.primary}99`;
    ctx.fillRect(w / 2 - 120, 390, 240, 4);

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "500 42px sans-serif";
    const lines = wrapLines(ctx, `“${item.goal}”`, w - 220);
    const startY = 540;
    lines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, startY + idx * 64);
    });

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
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-brand-primary" />
            <h2 className="text-lg font-bold text-white">
              Lock a {year} Promise
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
            <ShieldCheck className="h-3 w-3" />
            Auto-Saved
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Aapka Naam
          </label>
          <input
            type="text"
            maxLength={36}
            value={author}
            onChange={(e) => handleAuthorChange(e.target.value)}
            placeholder="Jaise: Lalan Kumar"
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
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setUnlockMode("midYear")}
              className={`rounded-xl py-2.5 text-xs font-bold border transition ${
                unlockMode === "midYear"
                  ? "bg-brand-primary text-black border-brand-primary"
                  : "bg-white/5 text-slate-300 border-white/10"
              }`}
            >
              1 Jul {year}
            </button>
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
              onClick={() => setUnlockMode("twoYears")}
              className={`rounded-xl py-2.5 text-xs font-bold border transition ${
                unlockMode === "twoYears"
                  ? "bg-brand-primary text-black border-brand-primary"
                  : "bg-white/5 text-slate-300 border-white/10"
              }`}
            >
              1 Jan {year + 2}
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

        {notice && <p className="text-xs leading-relaxed text-brand-accent">{notice}</p>}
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

          {mounted && (
            <div className="flex flex-wrap items-center gap-2">
              {capsules.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleCopyMagicVaultLink}
                    className="btn-glass rounded-xl px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    {linkCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Vault Link Copied
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5 text-brand-primary" />
                        Vault Link
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="btn-glass rounded-xl px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5 text-brand-primary" />
                    Backup
                  </button>
                </>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportBackup}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-glass rounded-xl px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Upload className="h-3.5 w-3.5 text-emerald-400" />
                Restore
              </button>
            </div>
          )}
        </div>

        {mounted && capsules.length === 0 && (
          <div className="glass-card rounded-3xl p-8 text-center">
            <Lock className="mx-auto h-8 w-8 text-slate-500 mb-3" />
            <p className="text-sm text-slate-300">
              Abhi koi Time Capsule lock nahi hai. Apna pehla {year} goal lock karein — ye
              localStorage + IndexedDB mein permanently safe rahega.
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
