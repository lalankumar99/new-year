import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, Lock, Palette, Sparkles, Wand2 } from "lucide-react";
import wishesHi from "@/data/wishes-hi.json";
import wishesEn from "@/data/wishes-en.json";
import { getYearState } from "@/lib/yearEngine";
import WishesDirectory, { type DirectoryWish } from "@/components/WishesDirectory";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const state = getYearState();
  const year = state.displayYear;

  const title = `Happy New Year ${year} by Lalan Kumar | Wishes, Hindi Shayari & Status`;
  const description = `Official Happy New Year ${year} website by Lalan Kumar. Explore Hindi, Hinglish & English shayari, personalized short WhatsApp wish links, group scratch card gifts, HD card studio, and time capsule.`;

  return {
    title,
    description,
    authors: [{ name: "Lalan Kumar" }],
    creator: "Lalan Kumar",
    alternates: {
      canonical: "/wishes",
    },
    keywords: [
      "Happy New Year by Lalan Kumar",
      `Happy New Year ${year} by Lalan Kumar`,
      `Happy New Year ${year} Hindi Shayari`,
      `New Year ${year} WhatsApp Status`,
      `New Year ${year} Wishes`,
      "Happy New Year Card Studio",
    ],
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: "/api/og",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
  };
}

export default function WishesHubPage() {
  const state = getYearState();
  const year = state.displayYear;

  const allWishes: DirectoryWish[] = [...wishesHi, ...wishesEn].map((w) => ({
    ...w,
    text: w.text.replaceAll("{year}", String(year)),
  }));

  const faqs = [
    {
      q: `What is Happy New Year ${year} by Lalan Kumar?`,
      a: `Happy New Year ${year} by Lalan Kumar is a free, evergreen New Year celebration web app featuring a live countdown, personalized short WhatsApp wish links, interactive group scratch card gifts, HD 9:16 card studio, and a private time capsule.`,
    },
    {
      q: `How do I create a personalized Happy New Year ${year} WhatsApp link?`,
      a: `Open the Wish Maker on the homepage, enter your name and your friend's or WhatsApp group's name, pick a Hindi, Hinglish, or English shayari, and tap Share on WhatsApp to send a short personalized link.`,
    },
    {
      q: `Does this website update automatically every year?`,
      a: `Yes. Built with an evergreen Auto-Year Engine by Lalan Kumar, the countdown, themes, Hindi/English shayari, and greeting cards automatically update for every upcoming New Year.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: `Happy New Year ${year} by Lalan Kumar`,
        description: `Complete directory of Happy New Year ${year} Hindi, Hinglish, and English wishes, shayari, and interactive tools created by Lalan Kumar.`,
        author: {
          "@type": "Person",
          name: "Lalan Kumar",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="glass-nav sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
            <BookOpen className="h-4 w-4 text-brand-primary" />
            <span>
              Wishes Hub{" "}
              <span className="text-brand-primary">{year}</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6 pt-10 pb-20 space-y-12">
        {/* SEO Hero */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 badge-glow rounded-full px-4 py-1.5 text-xs font-semibold text-brand-accent">
            <Sparkles className="h-3.5 w-3.5 text-brand-primary" />
            <span>Created by Lalan Kumar</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-shimmer">
            Happy New Year {year} by Lalan Kumar
          </h1>

          <p className="mx-auto max-w-2xl text-sm sm:text-base leading-relaxed text-slate-300">
            Search and copy the best <strong className="text-white">Happy New Year {year}</strong>{" "}
            Hindi shayari, Hinglish status, and English wishes—or build your own
            personalized WhatsApp wish link, Group Scratch Card, HD Greeting Card,
            and Time Capsule.
          </p>
        </section>

        {/* All Site Tools Directory */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            href="/#create-wish"
            className="glass-card card-interactive rounded-2xl p-4 flex items-center gap-3"
          >
            <Wand2 className="h-5 w-5 text-brand-primary shrink-0" />
            <div>
              <div className="text-sm font-bold text-white">Wish &amp; Group Maker</div>
              <div className="text-xs text-slate-400">Short link + Scratch Gift</div>
            </div>
          </Link>

          <Link
            href="/studio"
            className="glass-card card-interactive rounded-2xl p-4 flex items-center gap-3"
          >
            <Palette className="h-5 w-5 text-brand-primary shrink-0" />
            <div>
              <div className="text-sm font-bold text-white">HD Card Studio</div>
              <div className="text-xs text-slate-400">9:16 Status &amp; 1:1 Post PNG</div>
            </div>
          </Link>

          <Link
            href="/capsule"
            className="glass-card card-interactive rounded-2xl p-4 flex items-center gap-3"
          >
            <Lock className="h-5 w-5 text-brand-primary shrink-0" />
            <div>
              <div className="text-sm font-bold text-white">{year} Time Capsule</div>
              <div className="text-xs text-slate-400">Lock goals &amp; certificate</div>
            </div>
          </Link>
        </section>

        {/* Interactive Searchable Wishes Directory */}
        <WishesDirectory year={year} wishes={allWishes} />

        {/* Crawlable FAQ Section for Google Rich Results */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            About Happy New Year {year} by Lalan Kumar
          </h2>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <div key={faq.q} className="glass-card rounded-2xl p-5 space-y-1.5">
                <h3 className="text-sm sm:text-base font-bold text-brand-accent">
                  {faq.q}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
