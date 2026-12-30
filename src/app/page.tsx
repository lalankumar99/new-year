import Link from "next/link";
import dynamicImport from "next/dynamic";
import {
  Bell,
  BookOpen,
  Calendar,
  Flame,
  Lock,
  Palette,
  Sparkles,
  Wand2,
} from "lucide-react";
import { getYearState } from "@/lib/yearEngine";
import CountdownTimer from "@/components/CountdownTimer";
import { NewYearDayBlast } from "@/components/LateOpenTeaser";

const FireworksCanvas = dynamicImport(
  () => import("@/components/FireworksCanvas"),
  { ssr: false }
);
const WishCreator = dynamicImport(() => import("@/components/WishCreator"));
const GlobalWave = dynamicImport(() => import("@/components/GlobalWave"));
const NotificationManager = dynamicImport(
  () => import("@/components/NotificationManager")
);

export const dynamic = "force-dynamic";

export default function HomePage() {
  const state = getYearState();

  const isGrandNewYearDay =
    state.phase === "celebration" && state.facts.dayOfYear <= 2;

  const fireworksIntensity =
    state.phase === "finale" || isGrandNewYearDay
      ? "finale"
      : state.phase === "celebration"
        ? "celebration"
        : "calm";

  return (
    <>
      {/* Auto-Year themed interactive fireworks (tap anywhere to burst) */}
      <FireworksCanvas
        colors={state.theme.fireworkColors}
        intensity={fireworksIntensity}
        interactive
      />

      {/* Sticky Glass Navigation */}
      <header className="glass-nav sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-extrabold tracking-tight"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl text-black shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${state.theme.primary}, ${state.theme.secondary})`,
              }}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-sm sm:text-base text-white">
              NewYear{" "}
              <span className="text-brand-primary">{state.displayYear}</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-300">
            <a href="#countdown" className="hover:text-white transition">
              Countdown
            </a>
            <a href="#create-wish" className="hover:text-white transition">
              Wish Maker
            </a>
            <a href="#global-wave" className="hover:text-white transition">
              World Wave
            </a>
            <Link
              href="/wishes"
              className="hover:text-brand-accent transition inline-flex items-center gap-1"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Shayari
            </Link>
            <Link
              href="/studio"
              className="hover:text-brand-accent transition inline-flex items-center gap-1"
            >
              <Palette className="h-3.5 w-3.5" />
              Card Studio
            </Link>
            <Link
              href="/capsule"
              className="hover:text-brand-accent transition inline-flex items-center gap-1"
            >
              <Lock className="h-3.5 w-3.5" />
              Time Capsule
            </Link>
            <a
              href="#notifications"
              className="hover:text-white transition inline-flex items-center gap-1"
            >
              <Bell className="h-3.5 w-3.5" />
              Alerts
            </a>
          </nav>

          <a
            href="#create-wish"
            className="btn-premium rounded-full px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Create Wish
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 px-4 sm:px-6 pt-8 sm:pt-14 pb-20 space-y-14 sm:space-y-20">
        {/* Hero Section */}
        <section
          id="countdown"
          className="scroll-mt-24 mx-auto max-w-4xl text-center animate-fade-up"
        >
          <div className="inline-flex items-center gap-2 badge-glow rounded-full px-4 py-1.5 text-[11px] sm:text-xs font-semibold text-brand-accent mb-5">
            <Flame className="h-3.5 w-3.5 shrink-0 text-brand-primary" />
            <span>{state.badgeText}</span>
            <span className="hidden sm:inline text-white/30">•</span>
            <span className="hidden sm:inline text-slate-300">
              {state.theme.name} Edition
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08] text-shimmer glow-text">
            {state.headline}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm sm:text-lg leading-relaxed text-slate-300/90">
            {state.subheadline}
          </p>

          <div className="mx-auto mt-7 max-w-sm sm:max-w-none flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#create-wish"
              className="btn-premium w-full sm:w-auto rounded-2xl px-6 py-3.5 text-sm inline-flex items-center justify-center gap-2"
            >
              <Wand2 className="h-4 w-4" />
              Make Personalized Wish
            </a>

            <div className="grid grid-cols-2 sm:flex w-full sm:w-auto gap-2.5 sm:gap-3">
              <Link
                href="/studio"
                className="btn-glass rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Palette className="h-4 w-4 text-brand-primary shrink-0" />
                <span>Card Studio</span>
              </Link>
              <Link
                href="/capsule"
                className="btn-glass rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Lock className="h-4 w-4 text-brand-primary shrink-0" />
                <span>Time Capsule</span>
              </Link>
            </div>
          </div>

          {/* 1-2 Jan Grand Hindi Celebration Blast OR Live IST Countdown */}
          {isGrandNewYearDay ? (
            <NewYearDayBlast year={state.displayYear} isCelebrationDay />
          ) : (
            <div className="mt-10 sm:mt-12">
              <CountdownTimer
                targetYear={state.targetYear}
                targetTimestamp={state.targetTimestamp}
                percentComplete={state.facts.percentComplete}
                currentYear={state.currentYear}
              />
            </div>
          )}

          <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-slate-400">
            Tip: Tap anywhere on screen for instant fireworks
          </p>
        </section>

        {/* Auto-Calculated Year Facts */}
        <section className="mx-auto max-w-4xl" aria-label="Year statistics">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: `${state.currentYear} Total Days`,
                value: String(state.facts.totalDays),
                sub: state.facts.isLeapYear ? "Leap Year" : "Standard Year",
              },
              {
                label: "Day of Year",
                value: `#${state.facts.dayOfYear}`,
                sub: `${state.facts.daysRemaining} left`,
              },
              {
                label: `${state.currentYear} Started On`,
                value: state.facts.startsOnWeekday.slice(0, 3),
                sub: `Ends ${state.facts.endsOnWeekday}`,
              },
              {
                label: "Weekend Days",
                value: String(state.facts.weekendsCount),
                sub: "Sat & Sun total",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="glass-card rounded-2xl p-4 text-center"
              >
                <div className="text-[11px] font-medium text-slate-400 mb-1 flex items-center justify-center gap-1">
                  <Calendar className="h-3 w-3 shrink-0 text-brand-primary" />
                  <span className="truncate">{stat.label}</span>
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                  {stat.value}
                </div>
                <div className="mt-0.5 text-[11px] text-brand-accent/80">
                  {stat.sub}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Zero-Server Wish Link Creator (with VIP Group & Year-Wise First-Wisher Race) */}
        <div id="create-wish" className="scroll-mt-24">
          <WishCreator
            year={state.displayYear}
            defaultThemeId={state.theme.id}
          />
        </div>

        {/* Global New Year Timezone Wave */}
        <section id="global-wave" className="scroll-mt-24">
          <GlobalWave targetYear={state.targetYear} />
        </section>

        {/* Only 1 January Notification Settings */}
        <div id="notifications" className="scroll-mt-24">
          <NotificationManager targetYear={state.targetYear} />
        </div>
      </main>

      {/* Evergreen Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-black/40 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-7 text-xs text-slate-400 sm:px-6">
          {/* Top Row: Brand & Feature Links */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-center sm:text-left">
              © {state.currentYear} Happy New Year Evergreen • By{" "}
              <Link
                href="/about"
                className="font-semibold text-amber-200 hover:text-amber-100 transition"
              >
                Lalan Kumar
              </Link>{" "}
              • Auto-updated for{" "}
              <span className="font-semibold text-slate-200">
                {state.displayYear}
              </span>
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 font-medium text-slate-300">
              <Link href="/wishes" className="hover:text-white transition">
                Shayari Hub
              </Link>
              <Link href="/studio" className="hover:text-white transition">
                Card Studio
              </Link>
              <Link href="/capsule" className="hover:text-white transition">
                Time Capsule
              </Link>
              <a href="#notifications" className="hover:text-white transition">
                1 Jan Alerts
              </a>
            </div>
          </div>

          {/* Bottom Row: Standard Legal & Info Pages */}
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-[11px] font-medium text-slate-400">
            <Link href="/about" className="hover:text-amber-200 transition">
              About Us
            </Link>
            <Link href="/privacy" className="hover:text-amber-200 transition">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-amber-200 transition">
              Terms &amp; Conditions
            </Link>
            <Link
              href="/disclaimer"
              className="hover:text-amber-200 transition"
            >
              Disclaimer
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
