import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  FileText,
  Gavel,
  Globe,
  HardDrive,
  Scale,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { getYearState } from "@/lib/yearEngine";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions | Happy New Year Evergreen",
  description:
    "Read the Terms and Conditions governing the use of Happy New Year Evergreen, including acceptable use, URL-encoded wishes, local Time Capsule storage, and intellectual property.",
  alternates: {
    canonical: "https://happy-new-year-mu-ten.vercel.app/terms",
  },
};

export default function TermsPage() {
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
            <Scale className="h-3.5 w-3.5" />
            <span>User Agreement</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Terms &amp; Conditions
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            Welcome to{" "}
            <strong className="text-white">Happy New Year Evergreen</strong> (
            <span className="text-amber-200">
              https://happy-new-year-mu-ten.vercel.app
            </span>
            ). By accessing, browsing, creating a wish link, designing a
            greeting card, or using the Time Capsule on this website, you agree
            to be bound by these Terms &amp; Conditions. Please read them
            carefully before using the platform.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
            <span className="rounded-full border border-white/10 bg-black/30 px-3.5 py-1.5">
              Applies To: {year} Edition &amp; Future Releases
            </span>
            <span className="rounded-full border border-white/10 bg-black/30 px-3.5 py-1.5">
              Usage: Free Personal &amp; Non-Commercial
            </span>
          </div>
        </section>

        {/* Terms Sections */}
        <div className="space-y-8">
          {/* 1. Acceptance */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                1. Acceptance of Terms
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                By visiting or using any page or tool available on Happy New
                Year Evergreen, you confirm that you have read, understood, and
                agreed to comply with these Terms &amp; Conditions along with
                our{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:text-amber-200"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/disclaimer"
                  className="font-medium text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:text-amber-200"
                >
                  Disclaimer
                </Link>
                . If you do not agree with any part of these terms, please
                discontinue use of the website.
              </p>
            </div>
          </section>

          {/* 2. Scope of Service */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
                <Globe className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                2. Description of Services &amp; Seasonal Features
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Happy New Year Evergreen is a free, self-updating celebration
                web utility offering:
              </p>
              <ul className="list-disc space-y-2 pl-5 text-slate-300">
                <li>
                  A live New Year countdown synchronized to India Standard Time
                  (IST / UTC+5:30) and a global timezone celebration tracker.
                </li>
                <li>
                  A URL-encoded Personal Wish &amp; VIP Group Gift Wall
                  generator, including optional playful timing indicators and a
                  seasonal First-Wisher chain.
                </li>
                <li>
                  An interactive Greeting Card Studio (
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                    /studio
                  </code>
                  ), a bilingual Hindi &amp; English Wishes Directory (
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                    /wishes
                  </code>
                  ), and a client-side Time Capsule (
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                    /capsule
                  </code>
                  ).
                </li>
              </ul>
              <p>
                Certain interactive features, such as the seasonal First-Wisher
                race and 1 January celebration effects, activate automatically
                only during designated dates of the year and lock or transition
                automatically afterward.
              </p>
            </div>
          </section>

          {/* 3. Acceptable Use & Prohibited Conduct */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-400/15 text-rose-300">
                <Ban className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                3. Acceptable Use &amp; Prohibited Conduct
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                You agree to use Happy New Year Evergreen strictly for lawful,
                respectful, and personal festive purposes. You must{" "}
                <strong className="text-white">not</strong> use the website or
                its link generator to:
              </p>
              <ul className="list-disc space-y-2 pl-5 text-slate-300">
                <li>
                  Create, encode, or distribute abusive, defamatory, obscene,
                  hateful, threatening, or harassing messages.
                </li>
                <li>
                  Impersonate any real individual, public official, brand, or
                  organization with intent to deceive or mislead recipients.
                </li>
                <li>
                  Embed phishing links, scams, fraudulent claims, malware
                  references, or deceptive promotional spam inside greeting
                  cards or wish URLs.
                </li>
                <li>
                  Attempt to overload, scrape, reverse-engineer, or abuse the
                  website&apos;s dynamic preview endpoint (
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                    /api/og
                  </code>
                  ) or hosting infrastructure using automated bots or scripts.
                </li>
              </ul>
            </div>
          </section>

          {/* 4. User Responsibility for Shared Links */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                <FileText className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                4. Responsibility for User-Generated Wish Links
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Because Happy New Year Evergreen operates on a zero-database
                architecture, custom names, group rosters, and personal messages
                are encoded directly into the shareable URL by the sender&apos;s
                own device. We do not pre-screen, store, monitor, or endorse
                custom text generated by individual visitors.
              </p>
              <p>
                You are solely responsible for the accuracy, appropriateness,
                and legality of any custom message, name, or card you generate
                and share through WhatsApp, SMS, email, or social media. If you
                receive a link containing inappropriate text, please note that
                the text originated solely from the person who created and sent
                that URL, not from the website operator.
              </p>
            </div>
          </section>

          {/* 5. Local Storage & Time Capsule */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-400/15 text-violet-300">
                <HardDrive className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                5. Time Capsule &amp; Local Device Data Responsibility
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                The Lifetime Time Capsule and saved sender preferences rely on
                your browser&apos;s local storage mechanisms (
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                  localStorage
                </code>{" "}
                and{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                  IndexedDB
                </code>
                ). While we include durability helpers, JSON export/import, and
                private restore links, browser updates, private/incognito
                sessions, device resets, or manual cache clearing can erase
                local browser storage.
              </p>
              <p>
                You are responsible for keeping a personal backup of any
                important Time Capsule note using the built-in export tools. We
                cannot recover lost local browser data because we never store a
                copy on our servers.
              </p>
            </div>
          </section>

          {/* 6. Intellectual Property */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                6. Intellectual Property &amp; Personal Sharing License
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                All original website design elements, layout structures, source
                code, visual themes, curated text, and custom graphics on Happy
                New Year Evergreen belong to{" "}
                <strong className="text-white">Lalan Kumar</strong> unless
                otherwise noted.
              </p>
              <p>
                Visitors are granted a free, revocable, non-exclusive license to
                use the website&apos;s tools, copy curated wishes from the
                directory, download cards created in the Card Studio, and share
                generated wish links with friends, family, and communities for
                personal, non-commercial celebration purposes. Republishing the
                entire website, cloning its interface for commercial resale, or
                misrepresenting ownership of the platform is not permitted.
              </p>
            </div>
          </section>

          {/* 7. As-Is & Limitation of Liability */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-400/15 text-rose-300">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                7. Service Availability &amp; Limitation of Liability
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                This website is provided completely free of charge on an{" "}
                <strong className="text-white">&ldquo;as-is&rdquo;</strong> and{" "}
                <strong className="text-white">
                  &ldquo;as-available&rdquo;
                </strong>{" "}
                basis without warranties of any kind, whether express or
                implied. While we strive to keep the platform fast, accurate,
                and online year-round, we do not guarantee uninterrupted
                availability, error-free operation on every browser version, or
                permanent preservation of any specific feature.
              </p>
              <p>
                To the fullest extent permitted by applicable law, the creator
                and maintainer of Happy New Year Evergreen shall not be liable
                for any indirect, incidental, or consequential damages resulting
                from your use of the website, temporary downtime, browser
                incompatibility, or loss of locally stored Time Capsule notes.
              </p>
            </div>
          </section>

          {/* 8. Governing Context & Updates */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
                <Gavel className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                8. Changes to These Terms &amp; Governing Law
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                We reserve the right to revise, update, or modify these Terms
                &amp; Conditions at any time as the platform grows or new
                features are introduced. Updates become effective immediately
                upon posting on this page. Your continued use of Happy New Year
                Evergreen following any revision constitutes acceptance of the
                updated terms.
              </p>
              <p>
                These Terms &amp; Conditions are governed by and construed in
                accordance with the applicable laws of India.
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
              <Link href="/terms" className="text-amber-300">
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
