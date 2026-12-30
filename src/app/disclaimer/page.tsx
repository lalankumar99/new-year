import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  ExternalLink,
  HardDrive,
  Info,
  MessageSquareWarning,
  Sparkles,
  VolumeX,
} from "lucide-react";
import { getYearState } from "@/lib/yearEngine";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Disclaimer | Happy New Year Evergreen",
  description:
    "Read the official Disclaimer for Happy New Year Evergreen regarding entertainment purpose, user-generated wish links, IST countdown accuracy, local storage, and third-party platforms.",
  alternates: {
    canonical: "https://happy-new-year-mu-ten.vercel.app/disclaimer",
  },
};

export default function DisclaimerPage() {
  const state = getYearState();
  const year = state.displayYear;

  return (
    <div className="min-h-screen bg-[#07080f] text-slate-100">
      {/* Top Navigation */}
      <header className="glass-nav sticky top-0 z-30 border-b border-white/10 bg-[#07080f]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-slate-200 transition hover:border-amber-400/40 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 text-amber-300" />
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center gap-2 text-sm font-semibold tracking-wide text-amber-200">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>Happy New Year {year}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero Header */}
        <section className="mb-10 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 sm:p-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Important Notice</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Disclaimer
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            The information, interactive tools, countdown timers, greeting
            templates, and celebration features published on{" "}
            <strong className="text-white">Happy New Year Evergreen</strong> (
            <span className="text-amber-200">
              https://happy-new-year-mu-ten.vercel.app
            </span>
            ) are provided in good faith for general festive enjoyment and
            personal sharing. Please review this Disclaimer carefully to
            understand the scope and limitations of the platform.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
            <span className="rounded-full border border-white/10 bg-black/30 px-3.5 py-1.5">
              Purpose: Personal Celebration &amp; Entertainment
            </span>
            <span className="rounded-full border border-white/10 bg-black/30 px-3.5 py-1.5">
              Independent Non-Affiliated Project
            </span>
          </div>
        </section>

        {/* Disclaimer Sections */}
        <div className="space-y-8">
          {/* 1. General Entertainment Purpose */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                <Info className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                1. General Celebration &amp; Entertainment Purpose
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                All interactive features on this website — including scratch-card
                fortunes, playful late-open timing messages, First-Wisher
                seasonal chains, curated New Year quotes, and motivational
                prompts — are created strictly for light-hearted entertainment,
                creativity, and social celebration.
              </p>
              <p>
                Nothing displayed on Happy New Year Evergreen should be
                interpreted as factual prediction, astrology, financial advice,
                medical guidance, legal counsel, or professional consultation of
                any kind.
              </p>
            </div>
          </section>

          {/* 2. User-Generated Wish Links */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-400/15 text-rose-300">
                <MessageSquareWarning className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                2. User-Generated Wish Links &amp; Custom Text
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Personalized wish pages (
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                  /wish/[code]
                </code>
                ) dynamically decode the sender name, recipient name, group
                member roster, and custom message directly from the URL shared
                by a user. Because no central database stores or pre-moderates
                individual links,{" "}
                <strong className="text-white">
                  the website operator does not author, verify, or endorse any
                  custom text entered by visitors
                </strong>
                .
              </p>
              <p>
                Any views, jokes, names, or statements appearing inside a
                customized wish link belong exclusively to the individual who
                created and distributed that link.
              </p>
            </div>
          </section>

          {/* 3. Timezone & Countdown Accuracy */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
                <Clock className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                3. Countdown &amp; Timezone Synchronization Accuracy
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                The live New Year countdown and seasonal date windows on Happy
                New Year Evergreen are calculated using{" "}
                <strong className="text-white">
                  India Standard Time (IST / UTC+5:30)
                </strong>
                . Real-time browser countdown ticking relies on your own
                device&apos;s system clock.
              </p>
              <p>
                If your smartphone or computer clock is manually adjusted or out
                of sync with automatic network time, the displayed countdown or
                late-open elapsed time may vary accordingly. We make no
                guarantee that browser-based countdown timers will match atomic
                or broadcast reference clocks to the exact millisecond.
              </p>
            </div>
          </section>

          {/* 4. Local Browser Storage */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-400/15 text-violet-300">
                <HardDrive className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                4. Local Storage &amp; Time Capsule Persistence
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Features such as the Lifetime Time Capsule (
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                  /capsule
                </code>
                ) and saved sender/group preferences rely entirely on local
                browser storage (
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                  localStorage
                </code>{" "}
                and{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                  IndexedDB
                </code>
                ). While we provide export and backup tools for your
                convenience, we cannot guarantee permanent retention of local
                browser data across device resets, browser reinstalls, storage
                eviction by mobile operating systems, or incognito sessions.
              </p>
            </div>
          </section>

          {/* 5. Third-Party Platforms & Trademarks */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                <ExternalLink className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                5. External Platforms &amp; Non-Affiliation Notice
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Happy New Year Evergreen is an independent web project created
                and maintained by{" "}
                <strong className="text-white">Lalan Kumar</strong>. Any
                references to third-party messaging services, browsers, or
                hosting platforms — such as WhatsApp, Android, iOS, or Vercel —
                are used strictly to describe compatibility or provide sharing
                convenience.
              </p>
              <p>
                All third-party product names, logos, and trademarks remain the
                property of their respective owners. This website is not
                affiliated with, endorsed by, or officially connected to
                WhatsApp, Meta Platforms, Google, or Vercel.
              </p>
            </div>
          </section>

          {/* 6. Visual Effects & Audio Comfort */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                <VolumeX className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                6. Interactive Visuals, Audio &amp; Updates
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Interactive celebration pages on this website may include
                animated fireworks canvases and optional festive audio effects.
                Visitors who prefer a quieter experience can mute audio at any
                time using the on-screen sound toggle or their device volume
                controls. Informational and legal pages intentionally omit audio
                and particle animations for comfortable reading.
              </p>
              <p>
                We reserve the right to modify or update this Disclaimer at any
                time without prior notice. Please also review our{" "}
                <Link
                  href="/about"
                  className="font-medium text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:text-amber-200"
                >
                  About Us
                </Link>
                ,{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:text-amber-200"
                >
                  Privacy Policy
                </Link>
                , and{" "}
                <Link
                  href="/terms"
                  className="font-medium text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:text-amber-200"
                >
                  Terms &amp; Conditions
                </Link>{" "}
                pages for complete details.
              </p>
            </div>
          </section>
        </div>

        {/* Footer Navigation */}
        <footer className="mt-12 border-t border-white/10 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-slate-400">
              © {year} Happy New Year Evergreen · Crafted by Lalan Kumar
            </p>

            <nav
              aria-label="Legal and Information Pages"
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-300"
            >
              <Link href="/" className="transition hover:text-amber-300">
                Home
              </Link>
              <Link href="/about" className="transition hover:text-amber-300">
                About Us
              </Link>
              <Link href="/privacy" className="transition hover:text-amber-300">
                Privacy Policy
              </Link>
              <Link href="/terms" className="transition hover:text-amber-300">
                Terms &amp; Conditions
              </Link>
              <Link href="/disclaimer" className="text-amber-300">
                Disclaimer
              </Link>
            </nav>
          </div>
        </footer>
      </main>
    </div>
  );
}
