"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw, Sparkles } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("App Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#07080f] text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07080f]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-slate-200 transition hover:border-amber-400/40 hover:bg-white/10 hover:text-white"
          >
            <Home className="h-4 w-4 text-amber-300" />
            <span>Home</span>
          </Link>

          <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>Error 500</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-7 sm:p-10 text-center shadow-2xl">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-400/10 text-rose-300">
            <AlertTriangle className="h-7 w-7" />
          </div>

          <p className="text-6xl sm:text-7xl font-black tracking-tight bg-gradient-to-b from-rose-200 via-amber-300 to-amber-500 bg-clip-text text-transparent">
            500
          </p>

          <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-white">
            कुछ तकनीकी गड़बड़ हो गई
          </h1>

          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300">
            पेज लोड करते समय कोई अस्थायी समस्या आ गई है। नीचे{" "}
            <strong className="text-white">Try Again</strong> दबाकर दोबारा कोशिश
            करें या होमपेज पर वापस जाएँ।
          </p>

          {error?.digest && (
            <p className="mt-4 inline-block rounded-full border border-white/10 bg-black/30 px-3.5 py-1 text-[11px] font-mono text-slate-400">
              Ref ID: {error.digest}
            </p>
          )}

          {/* Actions */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 px-5 py-3 text-sm font-bold text-black transition hover:brightness-105"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Try Again</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-amber-400/40 hover:bg-white/10"
            >
              <Home className="h-4 w-4 text-amber-300" />
              <span>Go to Home</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
