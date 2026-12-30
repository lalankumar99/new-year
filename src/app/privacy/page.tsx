import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  Database,
  EyeOff,
  FileCheck,
  Globe,
  HardDrive,
  Link2,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { getYearState } from "@/lib/yearEngine";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy | Happy New Year Evergreen",
  description:
    "Read the Privacy Policy for Happy New Year Evergreen. Learn how our zero-database, local-first architecture protects your wishes, group lists, and Time Capsule notes.",
  alternates: {
    canonical: "https://happy-new-year-mu-ten.vercel.app/privacy",
  },
};

export default function PrivacyPolicyPage() {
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
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Privacy &amp; Data Protection</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Privacy Policy
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            At{" "}
            <strong className="text-white">Happy New Year Evergreen</strong> (
            <span className="text-amber-200">
              https://happy-new-year-mu-ten.vercel.app
            </span>
            ), protecting your privacy is built directly into the architecture
            of the website. This Privacy Policy explains clearly what data is
            never collected, how URL-encoded wishes and local device storage
            work, what standard technical information is processed by web
            hosting infrastructure, and how you stay in full control of your
            data.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
            <span className="rounded-full border border-white/10 bg-black/30 px-3.5 py-1.5">
              Effective Season: {year} Edition
            </span>
            <span className="rounded-full border border-white/10 bg-black/30 px-3.5 py-1.5">
              Storage Model: Local-First &amp; Zero-Database
            </span>
            <span className="rounded-full border border-white/10 bg-black/30 px-3.5 py-1.5">
              Account Required: None
            </span>
          </div>
        </section>

        {/* Policy Sections */}
        <div className="space-y-8">
          {/* 1. Zero Account & Information We Do Not Collect */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                <EyeOff className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                1. Personal Information We Do Not Collect
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Happy New Year Evergreen is designed to operate without user
                accounts or a centralized user database. When you visit or use
                this website, we do <strong className="text-white">not</strong>{" "}
                ask for, collect, or store any of the following on a backend
                server:
              </p>

              <ul className="list-disc space-y-2 pl-5 text-slate-300">
                <li>
                  No sign-up details such as email addresses, phone numbers,
                  usernames, or passwords.
                </li>
                <li>
                  No access to your device contacts, photo gallery, microphone,
                  camera, or GPS location.
                </li>
                <li>
                  No centralized server storage of your custom New Year wishes,
                  friend names, group member lists, or Time Capsule letters.
                </li>
                <li>
                  No sale, rental, or commercial brokerage of visitor personal
                  information to third parties.
                </li>
              </ul>
            </div>
          </section>

          {/* 2. URL-Encoded Wishes & Shared Links */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                <Link2 className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                2. How Personalized Wish Links &amp; Group Surprises Work
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                When you generate a personal greeting link or a VIP Group Gift
                Wall on this website, the information you type — such as your
                sender name, recipient or group title, optional member names,
                chosen theme, message text, send timestamp parameter (
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                  ?ts=
                </code>
                ), or First-Wisher chain parameter (
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                  ?chain=
                </code>
                ) — is encoded directly inside the generated web URL.
              </p>
              <p>
                Because the wish payload lives inside the link itself rather
                than in a database,{" "}
                <strong className="text-white">
                  anyone who receives or opens that exact link can view the
                  names and greeting text encoded inside it
                </strong>
                . Additionally, when you share a wish link on platforms like
                WhatsApp, Telegram, or social media, those apps may fetch our
                dynamic preview image endpoint (
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                  /api/og
                </code>
                ) to render a link preview card using the public title and
                sender name from the URL.
              </p>
              <p>
                For your own safety, please avoid putting sensitive personal
                data — such as home addresses, phone numbers, financial details,
                or private passwords — inside any public or shareable wish link.
              </p>
            </div>
          </section>

          {/* 3. Local Device Storage */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
                <HardDrive className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                3. Local Browser Storage (localStorage &amp; IndexedDB)
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                To deliver a convenient, app-like experience without requiring
                an account, certain features save preferences locally inside
                your own web browser:
              </p>

              <ul className="space-y-3">
                <li className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <strong className="text-white">
                    Remembered Name &amp; Group Roster:
                  </strong>{" "}
                  Your display name and saved group member list are stored in
                  your browser&apos;s{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                    localStorage
                  </code>{" "}
                  so you do not have to retype them every time you create a
                  wish.
                </li>
                <li className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <strong className="text-white">
                    Lifetime Time Capsule Vault:
                  </strong>{" "}
                  Notes, resolutions, and unlock dates created in{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                    /capsule
                  </code>{" "}
                  are stored strictly on your device using{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                    localStorage
                  </code>{" "}
                  and mirrored to browser{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                    IndexedDB
                  </code>{" "}
                  for durability. If you choose to export a JSON backup file or
                  generate a private{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
                    #vault=
                  </code>{" "}
                  restore link, that data remains purely client-side (URL hash
                  fragments are never transmitted to web servers).
                </li>
                <li className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <strong className="text-white">
                    Local First-Wisher Chain Cache:
                  </strong>{" "}
                  Your recent seasonal wish-chain entries may be cached locally
                  in your browser for quick viewing during the active New Year
                  celebration window.
                </li>
              </ul>

              <p>
                None of this local browser storage is automatically uploaded to
                us. Clearing your browser site data or uninstalling your browser
                will remove locally stored items unless you saved a manual
                backup.
              </p>
            </div>
          </section>

          {/* 4. Notifications & Audio */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-400/15 text-violet-300">
                <Bell className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                4. Optional Browser Notifications &amp; Service Worker
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                The homepage offers an optional countdown notification feature
                that uses your browser&apos;s standard Notification API and
                Service Worker capabilities to remind you near midnight on New
                Year&apos;s Eve.
              </p>
              <p>
                This permission is strictly opt-in and only activates if you
                explicitly click to enable it and approve your browser&apos;s
                permission prompt. You can revoke notification permission at any
                time from your browser&apos;s Site Settings menu without
                affecting any other feature of the website.
              </p>
            </div>
          </section>

          {/* 5. Hosting & Technical Server Logs */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-400/15 text-rose-300">
                <Database className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                5. Web Hosting, Edge Infrastructure &amp; Standard Logs
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Happy New Year Evergreen is hosted on{" "}
                <strong className="text-white">Vercel</strong>. Like virtually
                every website on the internet, the hosting and content delivery
                network (CDN) infrastructure automatically processes standard,
                transient technical request metadata in order to serve pages
                securely, prevent abuse or DDoS attacks, and generate dynamic
                social preview images.
              </p>
              <p>
                This standard network metadata may temporarily include your IP
                address, browser type, operating system, requested URL path,
                referring URL, and timestamp. Such infrastructure logs are
                governed by the hosting provider&apos;s security and privacy
                practices and are not used by us to build personal profiles or
                track individual visitors across other websites.
              </p>
            </div>
          </section>

          {/* 6. Cookies & Third-Party Services */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                <Globe className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                6. Cookies, External Links &amp; Third-Party Sharing
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Our core application does not set invasive first-party
                advertising or cross-site tracking cookies. However, if you use
                the built-in sharing buttons to open WhatsApp or another
                messaging or social media application, your interactions inside
                those external apps are governed strictly by those third
                parties&apos; own privacy policies and terms of service.
              </p>
              <p>
                If we introduce privacy-respecting analytics or third-party
                advertising services in the future to support free hosting
                costs, those providers may use standard cookies or device
                identifiers as described in their respective privacy policies,
                and we will update this page clearly before or upon activation.
              </p>
            </div>
          </section>

          {/* 7. Children's Privacy */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                <UserCheck className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                7. Children&apos;s Privacy
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Happy New Year Evergreen is a general-audience, family-friendly
                celebration website suitable for visitors of all ages. Because
                the website has no account registration, no public comment
                forums, and no backend user database, we do not knowingly
                collect or store personally identifiable information from
                children under the age of 13 (or the applicable digital consent
                age in your jurisdiction).
              </p>
            </div>
          </section>

          {/* 8. Your Control & Updates */}
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
                <FileCheck className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                8. Your Rights, Data Deletion &amp; Policy Updates
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
              <p>
                Because your saved preferences and Time Capsule notes live
                exclusively on your own device, you have immediate and complete
                control over deleting them:
              </p>
              <ol className="list-decimal space-y-2 pl-5 text-slate-300">
                <li>
                  Open your browser&apos;s{" "}
                  <strong className="text-white">
                    Site Settings / Privacy &amp; Security
                  </strong>{" "}
                  panel for{" "}
                  <span className="text-amber-200">
                    happy-new-year-mu-ten.vercel.app
                  </span>
                  .
                </li>
                <li>
                  Select{" "}
                  <strong className="text-white">
                    Clear Site Data / Delete Browsing Data
                  </strong>{" "}
                  (including local storage and IndexedDB).
                </li>
                <li>
                  Disable notifications if you previously enabled them. All
                  locally stored information is removed immediately.
                </li>
              </ol>
              <p>
                We may update this Privacy Policy periodically as new features
                are added or technical standards evolve. Any updates take effect
                immediately once published on this page. Continued use of the
                website after changes are posted indicates your acceptance of
                the updated policy.
              </p>
            </div>
          </section>

          {/* Security Note */}
          <section className="rounded-3xl border border-emerald-400/20 bg-emerald-400/[0.05] p-6">
            <div className="flex items-start gap-3">
              <Lock className="mt-1 h-5 w-5 shrink-0 text-emerald-300" />
              <p className="text-sm leading-6 text-slate-200">
                <strong className="text-white">Quick Summary:</strong> No login
                required, no server database of your personal wishes or Time
                Capsule notes, and full local control on your own device. By
                using this website, you also agree to our{" "}
                <Link
                  href="/terms"
                  className="font-medium text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:text-amber-200"
                >
                  Terms &amp; Conditions
                </Link>{" "}
                and{" "}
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
              <Link href="/privacy" className="text-amber-300">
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
