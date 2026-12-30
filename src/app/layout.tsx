import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Plus_Jakarta_Sans, Noto_Sans_Devanagari } from "next/font/google";
import { getThemeCssVars, getYearState } from "@/lib/yearEngine";
import SoundToggle from "@/components/SoundToggle";
import InstallAppPrompt from "@/components/InstallAppPrompt";
import "./globals.css";
import "@/styles/festive.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hindi",
  display: "swap",
});

function getMetadataBase(): URL {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");

  try {
    return new URL(raw);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const state = getYearState();
  const baseUrl = getMetadataBase();

  return {
    metadataBase: baseUrl,
    alternates: {
      canonical: "/",
    },
    verification: {
      google: "qmiuroKf1Xy9ijrr8yPOX2bOWNf5dq0rotrcxMCgvFg",
    },
    applicationName: `Happy New Year ${state.displayYear}`,
    title: {
      default: state.seoTitle,
      template: `%s | Happy New Year ${state.displayYear}`,
    },
    description: state.seoDescription,
    manifest: "/manifest.json",
    icons: {
      icon: [
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        { url: "/icon.svg", type: "image/svg+xml" },
      ],
      shortcut: ["/icons/icon-192.png"],
      apple: [
        {
          url: "/icons/apple-touch-icon.png",
          sizes: "180x180",
          type: "image/png",
        },
      ],
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: `New Year ${state.displayYear}`,
    },
    formatDetection: {
      telephone: false,
    },
    keywords: [
      `Happy New Year ${state.displayYear}`,
      `New Year ${state.displayYear} Wishes`,
      `New Year ${state.displayYear} Countdown`,
      `Happy New Year Hindi Shayari ${state.displayYear}`,
      `New Year Greeting Card Maker`,
      `WhatsApp Status Maker ${state.displayYear}`,
    ],
    openGraph: {
      title: state.seoTitle,
      description: state.seoDescription,
      url: baseUrl.toString(),
      type: "website",
      locale: "en_IN",
      siteName: `Happy New Year ${state.displayYear}`,
      images: [
        {
          url: "/api/og",
          width: 1200,
          height: 630,
          alt: state.seoTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: state.seoTitle,
      description: state.seoDescription,
      images: ["/api/og"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  return {
    themeColor: [
      { media: "(prefers-color-scheme: dark)", color: "#07080f" },
      { media: "(prefers-color-scheme: light)", color: "#07080f" },
    ],
    colorScheme: "dark",
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    viewportFit: "cover",
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const state = getYearState();
  const themeVars = getThemeCssVars(state.theme) as CSSProperties;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `Happy New Year ${state.displayYear}`,
    description: state.seoDescription,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "All",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
  };

  return (
    <html
      lang="en"
      style={themeVars}
      className={`${plusJakarta.variable} ${notoDevanagari.variable} dark`}
      suppressHydrationWarning
    >
      <body className="ambient-bg relative min-h-screen font-[family-name:var(--font-sans),var(--font-hindi),sans-serif] text-slate-100 antialiased selection:bg-brand-primary selection:text-black">
        {/* Structured SEO data for Google */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Subtle twinkling starlight & film grain */}
        <div className="starlight-sky" aria-hidden="true" />
        <div className="noise-overlay" aria-hidden="true" />

        {/* Main app content */}
        <div className="relative z-10 flex min-h-screen flex-col">
          {children}
        </div>

        {/* 1-Tap PWA Install Prompt (Bottom-Left) */}
        <InstallAppPrompt />

        {/* Global Floating Celebration Music Controller (Bottom-Right) */}
        <SoundToggle />
      </body>
    </html>
  );
}
