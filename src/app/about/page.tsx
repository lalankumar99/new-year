import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Globe,
  Heart,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { getYearState } from "@/lib/yearEngine";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us | Happy New Year Evergreen",
  description:
    "Learn about Happy New Year Evergreen — an independent, privacy-first, self-updating New Year celebration platform built for India and worldwide users.",
  alternates: {
    canonical: "https://happy-new-year-mu-ten.vercel.app/about",
  },
};

export default function AboutPage() {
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
            <Sparkles className="h-3.5 w-3.5" />
            <span>About Platform</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            About Happy New Year Evergreen
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            Happy New Year Evergreen (
            <span className="text-amber-200">
              happy-new-year-mu-ten.vercel.app
            </span>
            ) is an independent, lightweight, and privacy-first New Year
            celebration web application built to make sharing festive wishes
            simple, memorable, and clutter-free. Designed to automatically adapt
            every single year — {year}, {year + 1}, {year + 2}, and beyond —
            this platform brings together live countdowns, personalized greeting
            links, group surprise walls, custom greeting cards, and private
            on-device time capsules in one fast mobile-first experience.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5">
              <p className="text-xs text-slate-400">Time Standard</p>
              <p className="mt-1 text-sm font-semibold text-white">
                IST (UTC+5:30)
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5">
              <p className="text-xs text-slate-400">Architecture</p>
              <p className="mt-1 text-sm font-semibold text-white">
                Zero-Database
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5">
              <p className="text-xs text-slate-400">Languages</p>
              <p className="mt-1 text-sm font-semibold text-white">
                Hindi &amp; English
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5">
              <p className="text-xs text-slate-400">Access Model</p>
              <p className="mt-1 text-sm font-semibold text-white">
                100% Free &amp; Open
              </p>
            </div>
          </div>
        </section>

        {/* Article Body */}
        <div className="space-y-8">
          {/* 1. Mission & Purpose */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                <Heart className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                1. Our Mission &amp; Why We Built This Platform
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Every December, millions of people search for a clean way to
                send New Year wishes to their family, friends, classmates, and
                WhatsApp groups. Unfortunately, most greeting websites on the
                internet suffer from the same problems: intrusive pop-ups, broken
                layouts on smartphones, slow loading speeds on December 31
                night, mandatory sign-up walls, or outdated pages that still
                display last year&apos;s dates and graphics.
              </p>
              <p>
                Happy New Year Evergreen was created to solve those exact
                problems with a clean, app-like alternative. Our goal is to
                provide a calm, visually refined, and dependable space where
                anyone can craft a personal or group New Year surprise in under
                thirty seconds — without creating an account, without installing
                an app, and without handing over personal contact details to an
                external server.
              </p>
              <p>
                Whether you want to send a heartfelt one-to-one message, launch
                a VIP Group Gift Wall for your college or family group, design a
                downloadable greeting card, or lock away a personal resolution
                for next year, everything is built to work smoothly right inside
                your mobile or desktop browser.
              </p>
            </div>
          </section>

          {/* 2. Evergreen & Zero-Database Technology */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                2. How the Evergreen &amp; Zero-Database Architecture Works
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Unlike traditional seasonal websites that need to be rebuilt
                every December, Happy New Year Evergreen runs on a
                self-contained yearly engine designed for long-term reliability:
              </p>

              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-black/25 p-5">
                  <div className="mb-2 flex items-center gap-2 text-amber-300">
                    <Calendar className="h-4 w-4" />
                    <h3 className="font-semibold text-white">
                      Automatic Yearly Rollover
                    </h3>
                  </div>
                  <p className="text-sm leading-6 text-slate-300">
                    All countdown timers, celebration states, yearly color
                    themes, and greeting metadata automatically synchronize to{" "}
                    <strong className="text-white">
                      India Standard Time (IST / UTC+5:30)
                    </strong>
                    . As each New Year arrives and passes, the platform smoothly
                    transitions into the next year without manual edits.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/25 p-5">
                  <div className="mb-2 flex items-center gap-2 text-emerald-300">
                    <Lock className="h-4 w-4" />
                    <h3 className="font-semibold text-white">
                      URL-Encoded Wishes (No Central DB)
                    </h3>
                  </div>
                  <p className="text-sm leading-6 text-slate-300">
                    When you create a personal wish or a VIP group surprise, the
                    sender name, recipient details, selected theme, and custom
                    message are encoded directly into your shareable link. We do
                    not store your messages in a central cloud database.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/25 p-5">
                  <div className="mb-2 flex items-center gap-2 text-violet-300">
                    <Clock className="h-4 w-4" />
                    <h3 className="font-semibold text-white">
                      Local-First Time Capsule
                    </h3>
                  </div>
                  <p className="text-sm leading-6 text-slate-300">
                    Letters and goals written in the Time Capsule remain on your
                    own device using browser storage technologies (
                    <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                      localStorage
                    </code>{" "}
                    and{" "}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                      IndexedDB
                    </code>
                    ), along with manual JSON backup and restore tools that stay
                    strictly under your control.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/25 p-5">
                  <div className="mb-2 flex items-center gap-2 text-rose-300">
                    <Zap className="h-4 w-4" />
                    <h3 className="font-semibold text-white">
                      Fast Mobile-First Delivery
                    </h3>
                  </div>
                  <p className="text-sm leading-6 text-slate-300">
                    Built with modern Next.js App Router and lightweight styling
                    so pages, dynamic preview cards, and interactive reveals
                    load rapidly on Android and iOS devices even during peak
                    midnight traffic.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Key Features */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-400/15 text-purple-300">
                <Users className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                3. Core Experiences on Happy New Year Evergreen
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Every section of the website is carefully structured to serve a
                clear purpose during the holiday season and throughout the year:
              </p>

              <ul className="space-y-3 pl-1">
                <li className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <strong className="text-white">
                    Live IST Countdown &amp; Global New Year Wave:
                  </strong>{" "}
                  Track the exact days, hours, minutes, and seconds remaining
                  until midnight in India Standard Time, while watching major
                  cities around the world welcome the New Year timezone by
                  timezone.
                </li>
                <li className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <strong className="text-white">
                    Personalized Wish &amp; VIP Group Gift Wall Creator:
                  </strong>{" "}
                  Create individual greeting links or add up to 45 group members
                  to generate a shared surprise wall with ready-to-send WhatsApp
                  formatting, playful late-open timing indicators, and a
                  zero-database First-Wisher viral chain during the active
                  celebration window.
                </li>
                <li className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <strong className="text-white">
                    Greeting Card Studio (/studio):
                  </strong>{" "}
                  Design clean, high-resolution New Year greeting cards with
                  custom names, messages, and curated festive color themes ready
                  to save and share on status updates or group chats.
                </li>
                <li className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <strong className="text-white">
                    Bilingual Wishes Directory (/wishes):
                  </strong>{" "}
                  Browse categorized Hindi and English New Year wishes crafted
                  for family, friends, colleagues, teachers, and loved ones —
                  copyable in a single tap.
                </li>
                <li className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <strong className="text-white">
                    Lifetime Time Capsule (/capsule):
                  </strong>{" "}
                  Write a private note or pledge to your future self, seal it
                  until your chosen future date, and optionally export a backup
                  file so your memories remain safe even if you switch devices.
                </li>
              </ul>
            </div>
          </section>

          {/* 4. Privacy & User Trust */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                4. Privacy, Safety &amp; Transparency First
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Respecting user privacy is not an afterthought here — it is the
                foundation of how the entire site is engineered. You are never
                asked to register with an email address, verify a phone number,
                or link a social media account to use any feature on this
                website.
              </p>
              <p>
                Any saved preferences — such as your display name, saved group
                member roster, or Time Capsule notes — are stored strictly
                inside your own browser. You can clear them at any time directly
                from your browser settings. To understand every detail about
                data handling, browser storage, and third-party hosting, please
                review our{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:text-amber-200"
                >
                  Privacy Policy
                </Link>
                ,{" "}
                <Link
                  href="/terms"
                  className="font-medium text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:text-amber-200"
                >
                  Terms &amp; Conditions
                </Link>
                , and{" "}
                <Link
                  href="/disclaimer"
                  className="font-medium text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:text-amber-200"
                >
                  Disclaimer
                </Link>
                .
              </p>
            </div>
          </section>

          {/* 5. About the Creator */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                <Globe className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                5. Independent Development &amp; Maintenance
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Happy New Year Evergreen is independently conceptualized,
                designed, and maintained by{" "}
                <strong className="text-white">Lalan Kumar</strong> from Bihar,
                India. The project was built with a strong belief that useful,
                joyful web utilities should remain lightweight, accessible on
                everyday smartphones, and respectful of every visitor&apos;s
                time and privacy.
              </p>
              <p>
                Over time, the platform continues to be refined with better
                accessibility, cleaner visual typography, accurate timezone
                handling, and thoughtful seasonal features — while keeping the
                core experience fast, minimal, and free for everyone to enjoy
                year after year.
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
              <Link href="/about" className="text-amber-300">
                About Us
              </Link>
              <Link href="/privacy" className="transition hover:text-amber-300">
                Privacy Policy
              </Link>
              <Link href="/terms" className="transition hover:text-amber-300">
                Terms &amp; Conditions
              </Link>
              <Link
                href="/disclaimer"
                className="transition hover:text-amber-300"
              >
                Disclaimer
              </Link>
            </nav>
          </div>
        </footer>
      </main>
    </div>
  );
}
