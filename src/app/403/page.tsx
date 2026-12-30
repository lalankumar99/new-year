import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Home, ShieldBan, Sparkles, Wand2 } from "lucide-react";

export const metadata: Metadata = {
  title: "403 — Access Denied | Happy New Year Evergreen",
  description:
    "You do not have permission to access this resource on Happy New Year Evergreen.",
};

export default function ForbiddenPage() {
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
            <span>Error 403</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-7 sm:p-10 text-center shadow-2xl">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
            <ShieldBan className="h-7 w-7" />
          </div>

          <p className="text-6xl sm:text-7xl font-black tracking-tight bg-gradient-to-b from-amber-100 via-orange-300 to-rose-500 bg-clip-text text-transparent">
            403
          </p>

          <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-white">
            एक्सेस की अनुमति नहीं है
          </h1>

          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300">
            आप जिस पेज या लिंक को खोलने की कोशिश कर रहे हैं, वह सुरक्षित या
            प्रतिबंधित है। कृपया होमपेज पर वापस जाएँ और उपलब्ध टूल्स का उपयोग
            करें।
          </p>

          {/* Actions */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 px-5 py-3 text-sm font-bold text-black transition hover:brightness-105"
            >
              <Home className="h-4 w-4" />
              <span>Go to Home</span>
            </Link>

            <Link
              href="/#create-wish"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-amber-400/40 hover:bg-white/10"
            >
              <Wand2 className="h-4 w-4 text-amber-300" />
              <span>Create Wish</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
