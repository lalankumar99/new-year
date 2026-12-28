import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Palette } from "lucide-react";
import { getYearState } from "@/lib/yearEngine";
import CardStudio from "@/components/CardStudio";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const state = getYearState();
  return {
    title: `HD Greeting Card & Status Studio ${state.displayYear}`,
    description: `Create custom Happy New Year ${state.displayYear} HD greeting cards and 9:16 WhatsApp status images with your name and photo.`,
  };
}

export default function StudioPage() {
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
            <Palette className="h-4 w-4 text-brand-primary" />
            <span>
              Card Studio{" "}
              <span className="text-brand-primary">{state.displayYear}</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 pt-8 pb-20">
        <div className="mb-8 text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-shimmer">
            HD Card &amp; Status Studio
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Apna naam, photo aur pasandida theme lagakar seedha{" "}
            <strong className="text-white">9:16 WhatsApp Status</strong> ya{" "}
            <strong className="text-white">1:1 Post</strong> HD PNG mein download karein.
          </p>
        </div>

        <CardStudio
          year={state.displayYear}
          defaultThemeId={state.theme.id}
        />
      </main>
    </>
  );
}
