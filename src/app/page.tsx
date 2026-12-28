import Link from "next/link";
import {
  Bell,
  Calendar,
  Flame,
  Lock,
  Palette,
  Sparkles,
  Wand2,
} from "lucide-react";
import { getYearState } from "@/lib/yearEngine";
import FireworksCanvas from "@/components/FireworksCanvas";
import CountdownTimer from "@/components/CountdownTimer";
import GlobalWave from "@/components/GlobalWave";
import WishCreator from "@/components/WishCreator";
import NotificationManager from "@/components/NotificationManager";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const state = getYearState();

  const fireworksIntensity =
    state.phase === "finale"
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
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl text-black shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${state.theme.primary}, ${state.theme.secondary})`,
              }}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-sm sm:text-base text-white">
              NewYear <span className="text-brand-primary">{state.displayYear}</span>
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
            <a
              href="#notifications"
              className="hover:text-white transition inline-flex items-center gap-1"
            >
              <Bell className="h-3.5 w-3.5" />
              Alerts
            </a>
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
          </nav>

          <a
            href="#create-wish"
            className="btn-premium rounded-full px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Create Wish
          </a>
        </div>

        {/* Mobile Quick Navigation Strip */}
        <div className="md:hidden border-t border-white/10 px-4 py-2 flex items-center gap-2 overflow-x-auto text-[11px] font-semibold text-slate-200">
          <Link
            href="/studio"
            className="shrink-0 rounded-full bg-white/5 border border-white/10 px-3 py-1 inline-flex items-center gap-1"
          >
            <Palette className="h-3 w-3 text-brand-primary" />
            Card Studio
          </Link>
          <Link
            href="/capsule"
            className="shrink-0 rounded-full bg-white/5 border border-white/10 px-3 py-1 inline-flex items-center gap-1"
          >
            <Lock className="h-3 w-3 text-brand-primary" />
            Time Capsule
          </Link>
          <a
            href="#global-wave"
            className="shrink-0 rounded-full bg-white/5 border border-white/10 px-3 py-1"
          >
            World Wave
          </a>
          <a
            href="#notifications"
            className="shrink-0 rounded-full bg-white/5 border border-white/10 px-3 py-1 inline-flex items-center gap-1"
          >
            <Bell className="h-3 w-3 text-brand-primary" />
            1 Jan Alerts
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 px-4 sm:px-6 pt-12 pb-20 space-y-20">
        {/* Hero Section */}
        <section
          id="countdown"
          className="mx-auto max-w-4xl text-center animate-fade-up"
        >
          <div className="inline-flex items-center gap-2 badge-glow rounded-full px-4 py-1.5 text-xs font-semibold text-brand-accent mb-6">
            <Flame className="h-3.5 w-3.5 text-brand-primary" />
            <span>{state.badgeText}</span>
            <span className="text-white/30">•</span>
            <span className="text-slate-300">{state.theme.name} Edition</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08] text-shimmer glow-text">
            {state.headline}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-lg leading-relaxed text-slate-300/90">
            {state.subheadline}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#create-wish"
              className="btn-premium rounded-2xl px-6 py-3.5 text-sm inline-flex items-center gap-2"
            >
              <Wand2 className="h-4 w-4" />
              Make Personalized Wish
            </a>
            <Link
              href="/studio"
              className="btn-glass rounded-2xl px-5 py-3.5 text-sm font-semibold inline-flex items-center gap-2"
            >
              <Palette className="h-4 w-4 text-brand-primary" />
              HD Card Studio
            </Link>
            <Link
              href="/capsule"
              className="btn-glass rounded-2xl px-5 py-3.5 text-sm font-semibold inline-flex items-center gap-2"
            >
              <Lock className="h-4 w-4 text-brand-primary" />
              Time Capsule
            </Link>
          </div>

          {/* Live Countdown + Progress */}
          <div className="mt-12">
            <CountdownTimer
              targetYear={state.targetYear}
              targetTimestamp={state.targetTimestamp}
              percentComplete={state.facts.percentComplete}
              currentYear={state.currentYear}
            />
          </div>

          <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-slate-400">
            Tip: Tap anywhere on screen for instant fireworks
          </p>
        </section>

        {/* Auto-Calculated Year Facts */}
        <section className="mx-auto max-w-4xl">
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
              <div key={stat.label} className="glass-card rounded-2xl p-4 text-center">
                <div className="text-[11px] font-medium text-slate-400 mb-1 flex items-center justify-center gap-1">
                  <Calendar className="h-3 w-3 text-brand-primary" />
                  {stat.label}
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

        {/* Zero-Server Wish Link Creator */}
        <WishCreator
          year={state.displayYear}
          defaultThemeId={state.theme.id}
        />

        {/* Global New Year Timezone Wave */}
        <section id="global-wave">
          <GlobalWave targetYear={state.targetYear} />
        </section>

        {/* Only 1 January Notification Settings */}
        <NotificationManager targetYear={state.targetYear} />
      </main>

      {/* Evergreen Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-black/30 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-3 px-4 py-6 text-xs text-slate-400 sm:px-6">
          <p>
            © {state.currentYear} Happy New Year Evergreen • Auto-updated for{" "}
            <span className="font-semibold text-slate-200">{state.displayYear}</span>
          </p>
          <div className="flex items-center gap-4">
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
      </footer>
    </>
  );
}
