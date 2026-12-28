import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Gift, Sparkles, Wand2 } from "lucide-react";
import manifest from "@/data/assets-manifest.json";
import { decodeWishPayload } from "@/lib/linkCodec";
import { YEARLY_THEMES, getYearState } from "@/lib/yearEngine";
import FireworksCanvas from "@/components/FireworksCanvas";
import GroupSurpriseReveal from "@/components/GroupSurpriseReveal";

export const dynamic = "force-dynamic";

interface WishPageProps {
  params: { code: string };
}

export async function generateMetadata({ params }: WishPageProps): Promise<Metadata> {
  const payload = decodeWishPayload(params.code);
  const state = getYearState();

  const year = payload?.year ?? state.displayYear;
  const from = payload?.from ?? "A Friend";
  const groupLabel = payload?.to || "the Whole Group";

  const title = payload?.isGroup
    ? `${from} sent a ${year} Surprise Gift for ${groupLabel}!`
    : `${from} sent you a Happy New Year ${year} Wish!`;

  const description = payload?.isGroup
    ? `Tap to enter your name and reveal your personal ${year} Lucky Gift & Fortune from ${from}!`
    : payload?.msg ||
      `Open this special personalized Happy New Year ${year} greeting card.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: `/api/og?code=${encodeURIComponent(params.code)}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/api/og?code=${encodeURIComponent(params.code)}`],
    },
  };
}

export default function WishPage({ params }: WishPageProps) {
  const payload = decodeWishPayload(params.code);
  const state = getYearState();

  if (!payload) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <div className="glass-card max-w-md rounded-3xl p-8">
          <h1 className="text-2xl font-bold text-white mb-2">
            Wish Link Expired or Invalid
          </h1>
          <p className="text-sm text-slate-300 mb-6">
            Ye link adhura ya galat lag raha hai. Naya Happy New Year{" "}
            {state.displayYear} wish link abhi banayein!
          </p>
          <Link
            href="/"
            className="btn-premium inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Go to Home
          </Link>
        </div>
      </main>
    );
  }

  const theme =
    YEARLY_THEMES.find((t) => t.id === payload.themeId) ?? state.theme;
  const bg =
    manifest.backgrounds.find((b) => b.id === payload.bgId) ??
    manifest.backgrounds[0];

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center px-4 py-14 overflow-hidden"
      style={{ background: bg?.fallbackGradient }}
    >
      {/* Interactive celebration fireworks */}
      <FireworksCanvas
        colors={theme.fireworkColors}
        intensity="celebration"
        interactive
      />

      {/* Ambient radial glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${theme.glow}, transparent 62%)`,
        }}
      />

      {/* Top back link */}
      <div className="fixed top-4 left-4 z-20">
        <Link
          href="/"
          className="btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Home
        </Link>
      </div>

      {/* Personalized Card */}
      <main className="relative z-10 w-full max-w-xl animate-fade-up">
        <div className="glass-card rounded-[2rem] border-white/20 p-7 sm:p-10 text-center shadow-2xl">
          <div
            className="mx-auto mb-5 inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em]"
            style={{
              borderColor: theme.primary,
              color: theme.accent,
              backgroundColor: "rgba(0,0,0,0.35)",
            }}
          >
            {payload.isGroup ? (
              <>
                <Gift className="h-3.5 w-3.5" />
                Group {payload.year} Surprise
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Special {payload.year} Wish
              </>
            )}
          </div>

          {payload.to && (
            <p className="text-sm sm:text-base text-slate-200 mb-2">
              {payload.isGroup ? "For Everyone in " : "Dear "}
              <span className="font-bold text-white">{payload.to}</span>,
            </p>
          )}

          <h1
            className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight mb-6"
            style={{
              color: theme.accent,
              textShadow: `0 0 32px ${theme.glow}`,
            }}
          >
            Happy New Year {payload.year}
          </h1>

          <p className="mx-auto max-w-md text-base sm:text-lg leading-relaxed text-slate-100/95 mb-8">
            “{payload.msg || `Wishing you a joyful and successful ${payload.year}!`}”
          </p>

          <div className="mx-auto mb-8 h-px w-24 bg-white/20" />

          <p className="text-xs uppercase tracking-[0.25em] text-slate-300">
            Warm Wishes From
          </p>
          <p
            className="mt-1 text-2xl sm:text-3xl font-extrabold"
            style={{ color: theme.primary }}
          >
            {payload.from}
          </p>
        </div>

        {/* Interactive Group Gift Reveal Box (only for Group links) */}
        {payload.isGroup && (
          <GroupSurpriseReveal
            year={payload.year}
            senderName={payload.from}
            groupName={payload.to}
            lang={payload.lang}
            primaryColor={theme.primary}
            accentColor={theme.accent}
            glowColor={theme.glow}
          />
        )}

        {/* Create Your Own CTA */}
        <div className="mt-6 text-center">
          <Link
            href="/#create-wish"
            className="btn-premium inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm shadow-xl"
          >
            <Wand2 className="h-4 w-4" />
            Create Your Own {payload.year} Wish
          </Link>
          <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-slate-300/75">
            Tap anywhere on screen for fireworks
          </p>
        </div>
      </main>
    </div>
  );
}
