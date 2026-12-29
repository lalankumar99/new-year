export type SeasonGateMode = "LIVE" | "WAIT" | "LATE";

export interface SeasonGateStatus {
  mode: SeasonGateMode;
  activeYear: number;       // Jis New Year ka celebration/intezaar chal raha hai
  headline: string;
  subtext: string;
  unlockLabel: string;
  daysLeft: number;
  isTestingOverride: boolean;
}

export interface ChainEntry {
  name: string;   // Kisne share kiya (e.g. Lalan Kumar)
  to: string;     // Kisko share kiya (e.g. Friends Squad / Aman)
  time: string;   // Kitne baje share kiya (e.g. 11:42 AM)
}

const MAX_CHAIN_ITEMS = 15;
const LOCAL_CHAIN_KEY = "hny_first_wisher_chain_v1";

/**
 * Year-Wise 10-Day Active Festival Window:
 * - Dec 22 to Jan 1  => LIVE (Wish Maker + First-Wisher Race ON)
 * - Jan 2 to Nov 30  => LATE ("Aap late ho chuke hain, agle saal December ka intezaar karein")
 * - Dec 1 to Dec 21  => WAIT ("Thoda wait karein, 22 December ko khulega")
 *
 * Pro Tip: Testing ke liye URL mein ?preview=live lagakar kabhi bhi LIVE mode test kar sakte hain.
 */
export function getSeasonGateStatus(
  now: Date = new Date(),
  forceLive = false
): SeasonGateStatus {
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1 - 12
  const day = now.getDate();

  // Active Festival Year logic: Jan 1 belongs to current year; Dec belongs to next year
  const isJanFirst = month === 1 && day === 1;
  const isLateDecLive = month === 12 && day >= 22;
  const isEarlyDecWait = month === 12 && day < 22;

  if (forceLive || isLateDecLive || isJanFirst) {
    const activeYear = isJanFirst ? year : year + 1;
    return {
      mode: "LIVE",
      activeYear,
      headline: `🔥 Happy New Year ${activeYear} Live Race!`,
      subtext: `1 जनवरी तक सबसे पहले सरप्राइज़ भेजें और #1 First-Wisher लिस्ट में अपना नाम दर्ज करें।`,
      unlockLabel: `1 Jan ${activeYear} तक चालू`,
      daysLeft: 0,
      isTestingOverride: forceLive && !(isLateDecLive || isJanFirst),
    };
  }

  if (isEarlyDecWait) {
    const activeYear = year + 1;
    const unlockDate = new Date(year, 11, 22, 0, 0, 0);
    const daysLeft = Math.max(
      1,
      Math.ceil((unlockDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    );
    return {
      mode: "WAIT",
      activeYear,
      headline: `⏳ थोड़ा वेट करें — New Year ${activeYear} आ रहा है!`,
      subtext: `First-Wisher सरप्राइज़ और गिफ्ट लिंक 22 दिसंबर से खुलेंगे। अभी ${daysLeft} दिन बाकी हैं!`,
      unlockLabel: `22 Dec ${year} को खुलेगा`,
      daysLeft,
      isTestingOverride: false,
    };
  }

  // Jan 2 to Nov 30 => LATE MODE
  const nextYear = year + 1;
  const nextDecUnlock = new Date(year, 11, 22, 0, 0, 0);
  const daysLeft = Math.max(
    1,
    Math.ceil((nextDecUnlock.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  );

  return {
    mode: "LATE",
    activeYear: nextYear,
    headline: `⏰ आप लेट हो चुके हैं!`,
    subtext: `${year} का New Year सरप्राइज़ 1 जनवरी तक ही था। अब अगले साल (${nextYear}) की तैयारी कीजिए — नया सरप्राइज़ दिसंबर में खुलेगा!`,
    unlockLabel: `22 Dec ${year} को फिर खुलेगा`,
    daysLeft,
    isTestingOverride: false,
  };
}

/**
 * Current IST/Local share time formatter (e.g., "11:42 AM")
 */
export function formatShareTime(date: Date = new Date()): string {
  try {
    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    const h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    return `${h % 12 || 12}:${m} ${ampm}`;
  }
}

function cleanField(val: string, maxLen: number): string {
  return (val || "")
    .replace(/[|~;]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Compact URL-safe Chain Encoder: "Lalan Kumar|Friends|11:40 AM;Aman|Priya|11:45 AM"
 */
export function encodeWishChain(entries: ChainEntry[]): string {
  const safe = entries
    .filter((e) => e && e.name)
    .slice(0, MAX_CHAIN_ITEMS)
    .map(
      (e) =>
        `${cleanField(e.name, 24)}|${cleanField(e.to || "Group", 22)}|${cleanField(
          e.time,
          12
        )}`
    )
    .join(";");
  return encodeURIComponent(safe);
}

export function decodeWishChain(raw: string | null | undefined): ChainEntry[] {
  if (!raw) return [];
  try {
    const decoded = decodeURIComponent(raw);
    const list: ChainEntry[] = [];
    for (const chunk of decoded.split(";")) {
      const [name, to, time] = chunk.split("|");
      if (!name?.trim()) continue;
      list.push({
        name: cleanField(name, 24),
        to: cleanField(to || "Group", 22),
        time: cleanField(time || "", 12),
      });
      if (list.length >= MAX_CHAIN_ITEMS) break;
    }
    return list;
  } catch {
    return [];
  }
}

/**
 * Appends new sender to chain (deduplicates immediate same sender+receiver)
 */
export function appendToWishChain(
  existing: ChainEntry[],
  senderName: string,
  targetName?: string
): ChainEntry[] {
  const cleanName = cleanField(senderName || "Lalan Kumar", 24);
  const cleanTo = cleanField(targetName || "All Group Members", 22);
  const time = formatShareTime();

  const filtered = existing.filter(
    (item) =>
      !(
        item.name.toLowerCase() === cleanName.toLowerCase() &&
        item.to.toLowerCase() === cleanTo.toLowerCase()
      )
  );

  return [...filtered, { name: cleanName, to: cleanTo, time }].slice(
    0,
    MAX_CHAIN_ITEMS
  );
}

/**
 * Saves & reads local chain history per celebration year
 */
export function saveLocalChain(year: number, entries: ChainEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${LOCAL_CHAIN_KEY}_${year}`,
      JSON.stringify(entries.slice(0, MAX_CHAIN_ITEMS))
    );
  } catch {
    // Ignore storage errors
  }
}

export function getLocalChain(year: number): ChainEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`${LOCAL_CHAIN_KEY}_${year}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChainEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
