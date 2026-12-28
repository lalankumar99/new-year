import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { getYearState } from "@/lib/yearEngine";
import TimeCapsule from "@/components/TimeCapsule";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const state = getYearState();
  return {
    title: `New Year ${state.displayYear} Time Capsule & Resolution Locker`,
    description: `Lock your private New Year ${state.displayYear} goals and promises in your browser and download your HD Resolution Certificate.`,
  };
}

export default function CapsulePage() {
  const state = getYearState();

  return (
    <>
      <header className="glass-nav sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
            <Lock className="h-4 w-4 text-brand-primary" />
            <span>
              Time Capsule{" "}
              <span className="text-brand-primary">{state.displayYear}</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 pt-8 pb-20">
        <div className="mb-8 text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-shimmer">
            {state.displayYear} Time Capsule
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Apne naye saal ke secret goals aur promises lock karein aur apna{" "}
            <strong className="text-white">HD Resolution Certificate</strong> download karein.
            Saara data 100% aapke device mein private rehta hai.
          </p>
        </div>

        <TimeCapsule
          year={state.displayYear}
          defaultThemeId={state.theme.id}
        />
      </main>
    </>
  );
}
