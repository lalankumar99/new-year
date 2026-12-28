import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Plus_Jakarta_Sans, Noto_Sans_Devanagari } from "next/font/google";
import { getThemeCssVars, getYearState } from "@/lib/yearEngine";
import "./globals.css";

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

export async function generateMetadata(): Promise<Metadata> {
  const state = getYearState();

  return {
    title: {
      default: state.seoTitle,
      template: `%s | Happy New Year ${state.displayYear}`,
    },
    description: state.seoDescription,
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
      type: "website",
      locale: "en_IN",
      siteName: `Happy New Year ${state.displayYear}`,
    },
    twitter: {
      card: "summary_large_image",
      title: state.seoTitle,
      description: state.seoDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const state = getYearState();
  return {
    themeColor: state.theme.bg,
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const state = getYearState();
  const themeVars = getThemeCssVars(state.theme) as CSSProperties;

  return (
    <html
      lang="en"
      style={themeVars}
      className={`${plusJakarta.variable} ${notoDevanagari.variable}`}
      suppressHydrationWarning
    >
      <body className="ambient-bg relative min-h-screen font-[family-name:var(--font-sans),var(--font-hindi),sans-serif] text-slate-100 antialiased">
        {/* Pure CSS ultra-subtle grain overlay */}
        <div className="noise-overlay" aria-hidden="true" />

        {/* Main app content */}
        <div className="relative z-10 flex min-h-screen flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
