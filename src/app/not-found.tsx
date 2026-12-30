import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass, Home, Palette, Sparkles, Wand2 } from "lucide-react";

export const metadata: Metadata = {
  title: "404 — Page Not Found | Happy New Year Evergreen",
  description:
    "The page or wish link you are looking for could not be found on Happy New Year Evergreen.",
};

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#07080f] text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07080f]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-slate-200 transition hover:border-amber-400/40 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 text-amber-300" />
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>Error 404</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-7 sm:p-10 text-center shadow-2xl">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
            <Compass className="h-7 w-7" />
          </div>

          <p className="text-6xl sm:text-7xl font-black tracking-tight bg-gradient-to-b from-amber-100 via-amber-400 to-amber-600 bg-clip-text text-transparent">
            404
          </p>

          <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-white">
            यह पेज नहीं मिला
          </h1>

          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300">
            लगता है यह लिंक पुराना हो गया है, गलत टाइप हुआ है, या यह पेज हटा
            दिया गया है। आप नीचे से सीधे होमपेज या अपने पसंदीदा टूल पर जा सकते
            हैं।
          </p>

          {/* Primary Actions */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 px-5 py-3 text-sm font-bold text-black transition hover:brightness-105"
            >
              <Home className="h-4 w-4" />
              <span>Go to Home</span>
            </Link>

            <Link
              href="/studio"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-amber-400/40 hover:bg-white/10"
            >
              <Palette className="h-4 w-4 text-amber-300" />
              <span>Poster Studio</span>
            </Link>
          </div>

          {/* Quick Secondary Links */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-xs font-medium text-slate-400">
            <Link
              href="/#create-wish"
              className="inline-flex items-center gap-1 hover:text-amber-200 transition"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>Wish Maker</span>
            </Link>
            <Link href="/wishes" className="hover:text-amber-200 transition">
              Shayari Hub
            </Link>
            <Link href="/capsule" className="hover:text-amber-200 transition">
              Time Capsule
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
