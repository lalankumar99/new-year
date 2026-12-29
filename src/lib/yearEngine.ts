export type SeasonPhase =
  | "celebration" // 1 Jan - 15 Jan: Full celebration & fireworks
  | "resolution"  // 16 Jan - 31 Jan: Time Capsule & goals highlight
  | "countdown"   // 1 Feb - 30 Nov: Evergreen countdown & studio
  | "hype"        // 1 Dec - 30 Dec: Pre-New Year festival mode
  | "finale";     // 31 Dec: Final 24-hour midnight party mode

export interface YearlyTheme {
  id: string;
  name: string;
  tagline: string;
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  surface: string;
  glow: string;
  gradient: string;
  fireworkColors: string[];
}

export interface YearFacts {
  isLeapYear: boolean;
  totalDays: number;
  dayOfYear: number;
  daysRemaining: number;
  percentComplete: number;
  startsOnWeekday: string;
  endsOnWeekday: string;
  weekendsCount: number;
}

export interface GlobalZoneStatus {
  id: string;
  city: string;
  country: string;
  offsetHours: number;
  flag: string;
  hasEnteredNewYear: boolean;
  localTimeLabel: string;
}

export interface YearState {
  currentYear: number;
  targetYear: number;
  displayYear: number;
  phase: SeasonPhase;
  mode: "celebration" | "countdown";
  badgeText: string;
  headline: string;
  subheadline: string;
  targetTimestamp: number;
  theme: YearlyTheme;
  facts: YearFacts;
  seoTitle: string;
  seoDescription: string;
}

// India Standard Time (IST = UTC + 5 hours 30 minutes)
const IST_OFFSET_MS = 5.5 * 3_600_000;

/**
 * Exact UTC timestamp for 1 January 00:00:00 AM IST of any given year
 */
export function getIstNewYearTimestamp(year: number): number {
  return Date.UTC(year, 0, 1, 0, 0, 0, 0) - IST_OFFSET_MS;
}

/**
 * Extract Year, Month (0-11), Date (1-31) in India Standard Time (IST)
 * Works identically on Vercel UTC servers and Indian mobile browsers!
 */
function getIstParts(now: Date = new Date()) {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth(), // 0 = Jan, 11 = Dec
    date: ist.getUTCDate(),   // 1 - 31
    day: ist.getUTCDay(),     // 0 = Sun, 6 = Sat
  };
}

export const YEARLY_THEMES: YearlyTheme[] = [
  {
    id: "royal-gold",
    name: "Royal Gold",
    tagline: "Timeless Luxury & Champagne Spark",
    primary: "#f59e0b",
    secondary: "#fbbf24",
    accent: "#fef08a",
    bg: "#09070d",
    surface: "#16111f",
    glow: "rgba(245, 158, 11, 0.35)",
    gradient: "from-amber-400 via-yellow-200 to-amber-500",
    fireworkColors: ["#f59e0b", "#fde047", "#ffffff", "#fb923c", "#facc15"],
  },
  {
    id: "neon-cosmic",
    name: "Neon Cosmic",
    tagline: "Electric Midnight & Aurora Vibes",
    primary: "#a855f7",
    secondary: "#ec4899",
    accent: "#38bdf8",
    bg: "#070614",
    surface: "#121029",
    glow: "rgba(168, 85, 247, 0.38)",
    gradient: "from-purple-400 via-pink-400 to-sky-400",
    fireworkColors: ["#a855f7", "#ec4899", "#38bdf8", "#f0abfc", "#ffffff"],
  },
  {
    id: "emerald-luxury",
    name: "Emerald Luxury",
    tagline: "Fresh Beginnings & Golden Dawn",
    primary: "#10b981",
    secondary: "#34d399",
    accent: "#fde68a",
    bg: "#050d0b",
    surface: "#0d1f1a",
    glow: "rgba(16, 185, 129, 0.35)",
    gradient: "from-emerald-300 via-teal-200 to-amber-300",
    fireworkColors: ["#10b981", "#34d399", "#fde68a", "#5eead4", "#ffffff"],
  },
  {
    id: "crimson-spark",
    name: "Crimson Spark",
    tagline: "Bold Passion & Warm Festival Fire",
    primary: "#f43f5e",
    secondary: "#fb923c",
    accent: "#fef08a",
    bg: "#0f0508",
    surface: "#1f0d13",
    glow: "rgba(244, 63, 94, 0.35)",
    gradient: "from-rose-400 via-orange-300 to-yellow-200",
    fireworkColors: ["#f43f5e", "#fb923c", "#fef08a", "#fda4af", "#ffffff"],
  },
  {
    id: "arctic-platinum",
    name: "Arctic Platinum",
    tagline: "Crystal Night & Diamond Horizon",
    primary: "#38bdf8",
    secondary: "#818cf8",
    accent: "#f8fafc",
    bg: "#050a14",
    surface: "#0f172a",
    glow: "rgba(56, 189, 248, 0.35)",
    gradient: "from-sky-300 via-indigo-200 to-white",
    fireworkColors: ["#38bdf8", "#818cf8", "#e0f2fe", "#c4b5fd", "#ffffff"],
  },
];

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const GLOBAL_NEW_YEAR_ZONES = [
  { id: "kiribati", city: "Kiritimati", country: "Kiribati", offsetHours: 14, flag: "🇰🇮" },
  { id: "sydney", city: "Sydney", country: "Australia", offsetHours: 11, flag: "🇦🇺" },
  { id: "tokyo", city: "Tokyo", country: "Japan", offsetHours: 9, flag: "🇯🇵" },
  { id: "india", city: "New Delhi", country: "India", offsetHours: 5.5, flag: "🇮🇳" },
  { id: "dubai", city: "Dubai", country: "UAE", offsetHours: 4, flag: "🇦🇪" },
  { id: "london", city: "London", country: "UK", offsetHours: 0, flag: "🇬🇧" },
  { id: "nyc", city: "New York", country: "USA", offsetHours: -5, flag: "🇺🇸" },
  { id: "honolulu", city: "Honolulu", country: "USA", offsetHours: -10, flag: "🇺🇸" },
];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getThemeForYear(year: number): YearlyTheme {
  const index = Math.abs(year) % YEARLY_THEMES.length;
  return YEARLY_THEMES[index];
}

export function getThemeCssVars(theme: YearlyTheme): Record<string, string> {
  return {
    "--theme-primary": theme.primary,
    "--theme-secondary": theme.secondary,
    "--theme-accent": theme.accent,
    "--theme-bg": theme.bg,
    "--theme-surface": theme.surface,
    "--theme-glow": theme.glow,
  };
}

export function getYearFacts(now: Date = new Date()): YearFacts {
  const { year } = getIstParts(now);
  const leap = isLeapYear(year);
  const totalDays = leap ? 366 : 365;

  const startOfYear = getIstNewYearTimestamp(year);
  const endOfYear = getIstNewYearTimestamp(year + 1);
  const currentTs = now.getTime();

  const elapsedMs = Math.max(0, Math.min(currentTs - startOfYear, endOfYear - startOfYear));
  const dayOfYear = Math.min(totalDays, Math.floor(elapsedMs / 86_400_000) + 1);
  const daysRemaining = Math.max(0, totalDays - dayOfYear);
  const percentComplete = Number(((elapsedMs / (endOfYear - startOfYear)) * 100).toFixed(2));

  const jan1Day = new Date(Date.UTC(year, 0, 1)).getUTCDay();
  const dec31Day = new Date(Date.UTC(year, 11, 31)).getUTCDay();

  let weekendsCount = 0;
  for (let d = 0; d < totalDays; d++) {
    const day = (jan1Day + d) % 7;
    if (day === 0 || day === 6) weekendsCount++;
  }

  return {
    isLeapYear: leap,
    totalDays,
    dayOfYear,
    daysRemaining,
    percentComplete,
    startsOnWeekday: WEEKDAYS[jan1Day],
    endsOnWeekday: WEEKDAYS[dec31Day],
    weekendsCount,
  };
}

export function getSeasonPhase(now: Date = new Date()): SeasonPhase {
  const { month, date } = getIstParts(now); // 100% India Standard Time

  if (month === 0 && date <= 15) return "celebration";
  if (month === 0 && date > 15) return "resolution";
  if (month === 11 && date === 31) return "finale";
  if (month === 11) return "hype";
  return "countdown";
}

export function getYearState(now: Date = new Date()): YearState {
  const { year: currentYear } = getIstParts(now);
  const phase = getSeasonPhase(now);
  const isCelebration = phase === "celebration";

  const targetYear = currentYear + 1;
  const displayYear = isCelebration ? currentYear : currentYear + 1;
  const theme = getThemeForYear(displayYear);
  const facts = getYearFacts(now);

  // Exact 1 January 12:00:00 AM India Standard Time (IST)
  const targetTimestamp = getIstNewYearTimestamp(targetYear);

  const copyByPhase: Record<
    SeasonPhase,
    { badgeText: string; headline: string; subheadline: string }
  > = {
    celebration: {
      badgeText: `Celebrating ${displayYear} • IST`,
      headline: `Happy New Year ${displayYear}`,
      subheadline: `Wishing you joy, success, and unforgettable moments all year long.`,
    },
    resolution: {
      badgeText: `Fresh Start ${currentYear}`,
      headline: `Make ${currentYear} Yours`,
      subheadline: `Lock your goals in the Time Capsule and count down to ${targetYear}.`,
    },
    countdown: {
      badgeText: `${facts.daysRemaining} Days to ${targetYear}`,
      headline: `Countdown to ${targetYear}`,
      subheadline: `${facts.percentComplete}% of ${currentYear} is complete. Create wishes and greeting cards anytime.`,
    },
    hype: {
      badgeText: `New Year ${targetYear} Festival Season`,
      headline: `Welcome ${targetYear} Soon`,
      subheadline: `Create your personalized ${targetYear} WhatsApp wish link and HD greeting card now.`,
    },
    finale: {
      badgeText: `Final Hours of ${currentYear}`,
      headline: `Almost ${targetYear}`,
      subheadline: `Stay here for the live last-10-second fireworks & midnight celebration!`,
    },
  };

  const copy = copyByPhase[phase];

  return {
    currentYear,
    targetYear,
    displayYear,
    phase,
    mode: isCelebration ? "celebration" : "countdown",
    badgeText: copy.badgeText,
    headline: copy.headline,
    subheadline: copy.subheadline,
    targetTimestamp,
    theme,
    facts,
    seoTitle: `Happy New Year ${displayYear} | Live Countdown, Wishes & Card Studio`,
    seoDescription: `Celebrate Happy New Year ${displayYear} with custom greeting cards, WhatsApp status studio, live fireworks countdown, global timezone tracker, and personalized wishes.`,
  };
}

export function getGlobalNewYearWave(
  targetYear: number,
  nowTimestamp: number = Date.now()
): GlobalZoneStatus[] {
  const utcMidnightTs = Date.UTC(targetYear, 0, 1, 0, 0, 0, 0);

  return GLOBAL_NEW_YEAR_ZONES.map((zone) => {
    const offsetMs = zone.offsetHours * 3_600_000;
    const zoneMidnightUtc = utcMidnightTs - offsetMs;
    const hasEnteredNewYear = nowTimestamp >= zoneMidnightUtc;

    const zoneNow = new Date(nowTimestamp + offsetMs);
    const hh = String(zoneNow.getUTCHours()).padStart(2, "0");
    const mm = String(zoneNow.getUTCMinutes()).padStart(2, "0");

    return {
      ...zone,
      hasEnteredNewYear,
      localTimeLabel: `${hh}:${mm}`,
    };
  });
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isMidnightWindow: boolean;
  isComplete: boolean;
}

export function getCountdownParts(
  targetTimestamp: number,
  nowTimestamp: number = Date.now()
): CountdownParts {
  const diff = Math.max(0, targetTimestamp - nowTimestamp);

  if (diff === 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isMidnightWindow: false,
      isComplete: true,
    };
  }

  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff / 3_600_000) % 24);
  const minutes = Math.floor((diff / 60_000) % 60);
  const seconds = Math.floor((diff / 1_000) % 60);

  return {
    days,
    hours,
    minutes,
    seconds,
    isMidnightWindow: diff <= 10_000,
    isComplete: false,
  };
}
