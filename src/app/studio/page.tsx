import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Palette } from "lucide-react";
import { getYearState } from "@/lib/yearEngine";
import CardStudio from "@/components/CardStudio";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const state = getYearState();
  const title = `HD Poster & Status Studio ${state.displayYear}`;
  const description = `Create custom Happy New Year ${state.displayYear} HD posters, 4:5 portraits, 9:16 WhatsApp status, and 16:9 banners with your name and photo.`;
  const ogImage = "/api/og?mode=studio";

  return {
    title,
    description,
    alternates: {
      canonical: "/studio",
    },
    openGraph: {
      title: `${title} | Happy New Year ${state.displayYear}`,
      description,
      url: "/studio",
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Happy New Year ${state.displayYear}`,
      description,
      images: [ogImage],
    },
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
              Poster Studio{" "}
              <span className="text-brand-primary">{state.displayYear}</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 pt-8 pb-20">
        <div className="mb-8 text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-shimmer">
            HD Poster &amp; Status Studio
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Apna naam, photo aur 10 DSLR scenes lagakar seedha{" "}
            <strong className="text-white">4:5 Portrait</strong>,{" "}
            <strong className="text-white">9:16 WhatsApp Status</strong> ya{" "}
            <strong className="text-white">16:9 HD Banner</strong> download
            karein.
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
