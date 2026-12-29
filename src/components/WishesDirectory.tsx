"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Search, Share2 } from "lucide-react";

export interface DirectoryWish {
  id: string;
  category: string;
  lang: string;
  text: string;
}

interface WishesDirectoryProps {
  year: number;
  wishes: DirectoryWish[];
}

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "classic", label: "Classic" },
  { id: "friends", label: "Friends" },
  { id: "family", label: "Family" },
  { id: "love", label: "Love" },
  { id: "motivation", label: "Motivation" },
  { id: "spiritual", label: "Spiritual" },
  { id: "short", label: "Short Status" },
];

const LANGS = [
  { id: "all", label: "All Languages" },
  { id: "hi", label: "हिंदी" },
  { id: "hinglish", label: "Hinglish" },
  { id: "en", label: "English" },
];

export default function WishesDirectory({ year, wishes }: WishesDirectoryProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [lang, setLang] = useState("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wishes.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (lang !== "all" && item.lang !== lang) return false;
      if (q) {
        return (
          item.text.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.lang.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [wishes, query, category, lang]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      window.prompt("Copy this New Year wish:", text);
    }
  };

  const handleWhatsApp = (text: string) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const msg = `✨ ${text}\n\n🎉 Create your own Happy New Year ${year} card:\n${origin}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="space-y-6">
      {/* Live Search + Filters */}
      <div className="glass-card rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search Happy New Year ${year} Hindi shayari, friends, family, status...`}
            className="w-full rounded-2xl border border-white/15 bg-black/40 pl-11 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-primary focus:outline-none"
          />
        </div>

        {/* Language Pills */}
        <div className="flex flex-wrap gap-2">
          {LANGS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLang(item.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold border transition ${
                lang === item.id
                  ? "bg-brand-primary text-black border-brand-primary"
                  : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition ${
                category === cat.id
                  ? "border-brand-primary bg-white/15 text-white"
                  : "border-white/10 bg-black/25 text-slate-300 hover:bg-white/10"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <p className="text-xs text-slate-400 px-1">
        Showing <strong className="text-white">{filtered.length}</strong> Happy New
        Year {year} wishes
      </p>

      {/* Wishes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="glass-card card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="mb-2.5 flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400">
                <span className="font-bold text-brand-accent">{item.category}</span>
                <span>
                  {item.lang === "hi"
                    ? "हिंदी"
                    : item.lang === "hinglish"
                      ? "Hinglish"
                      : "English"}
                </span>
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-slate-100">
                {item.text}
              </p>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleWhatsApp(item.text)}
                className="btn-premium flex-1 rounded-xl py-2 text-xs inline-flex items-center justify-center gap-1.5"
              >
                <Share2 className="h-3.5 w-3.5" />
                WhatsApp
              </button>
              <button
                type="button"
                onClick={() => handleCopy(item.id, item.text)}
                className="btn-glass flex-1 rounded-xl py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
