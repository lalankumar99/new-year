import wishesHi from "@/data/wishes-hi.json";
import wishesEn from "@/data/wishes-en.json";
import manifest from "@/data/assets-manifest.json";
import { YEARLY_THEMES } from "@/lib/yearEngine";

export type WishLanguage = "hi" | "en" | "hinglish";

export interface WishPayload {
  from: string;          // Sender ka naam
  to?: string;           // Receiver ka naam ya Group ka naam
  msg: string;           // Custom message ya selected shayari
  wishId?: string;       // Preset shayari ID (jaise "hi-10") -> ultra-short link ke liye
  year: number;          // Kis saal ki wish hai (e.g. 2027)
  themeId: string;       // Theme ID (royal-gold, neon-cosmic, etc.)
  bgId?: string;         // Background ID
  lang: WishLanguage;
  isGroup?: boolean;     // true = WhatsApp Group Surprise Mode
  members?: string[];    // VIP Group Roster (saare friends/students ke naam)
}

const MAX_NAME_LEN = 40;
const MAX_MSG_LEN = 240;
const MAX_MEMBERS = 45;
const MAX_MEMBER_NAME_LEN = 24;

const PROFILE_STORAGE_KEY = "hny_user_profile_v1";
const GROUP_ROSTER_KEY = "hny_saved_group_members_v1";

const ALL_PRESET_WISHES = [...wishesHi, ...wishesEn];

function cleanText(value: string | undefined, maxLen: number): string {
  if (!value) return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

function toSafeSlug(value: string): string {
  return encodeURIComponent(
    value
      .replace(/[~,]/g, " ")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, MAX_NAME_LEN)
  );
}

function fromSafeSlug(value: string): string {
  try {
    return decodeURIComponent(value).replace(/-/g, " ").trim();
  } catch {
    return value.replace(/-/g, " ").trim();
  }
}

/**
 * Comma ya new-line se diye gaye students/friends ke naam clean & deduplicate karta hai (max 45)
 */
export function parseGroupMembers(raw: string | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(/[,\n]+/)) {
    const cleaned = cleanText(part.replace(/[~|,]/g, " "), MAX_MEMBER_NAME_LEN);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
    if (result.length >= MAX_MEMBERS) break;
  }
  return result;
}

function findPresetWish(id: string) {
  return ALL_PRESET_WISHES.find((w) => w.id === id);
}

function getThemeIndex(themeId: string): number {
  const idx = YEARLY_THEMES.findIndex((t) => t.id === themeId);
  return idx >= 0 ? idx : 0;
}

function getBgIndex(bgId?: string): number {
  if (!bgId) return 0;
  const idx = manifest.backgrounds.findIndex((b) => b.id === bgId);
  return idx >= 0 ? idx : 0;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + "=".repeat(padLen);

  if (typeof atob === "function") {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  return new Uint8Array(Buffer.from(padded, "base64"));
}

export function encodeWishPayload(payload: WishPayload): string {
  const from = cleanText(payload.from, MAX_NAME_LEN) || "A Friend";
  const to = cleanText(payload.to, MAX_NAME_LEN);
  const year = Number.isFinite(payload.year)
    ? Math.floor(payload.year)
    : new Date().getFullYear() + 1;

  const thIdx = getThemeIndex(payload.themeId);
  const bgIdx = getBgIndex(payload.bgId);
  const cleanMembers = payload.isGroup
    ? parseGroupMembers((payload.members || []).join(","))
    : [];

  // V2 ULTRA-SHORT FORMAT (for preset shayari)
  // Single:    From~To~wishId~YYTB
  // Group:     From~GroupName~wishId~YYTB~g
  // VIP Group: From~GroupName~wishId~YYTB~g~m:Aman,Rohit,Priya
  const matchedPreset = payload.wishId
    ? findPresetWish(payload.wishId)
    : ALL_PRESET_WISHES.find(
        (w) => w.text.replaceAll("{year}", String(year)).trim() === payload.msg.trim()
      );

  if (matchedPreset && !/[~]/.test(from) && !/[~]/.test(to)) {
    const yy = String(year).slice(-2);
    const meta = `${yy}${thIdx}${bgIdx}`;
    const groupSuffix = payload.isGroup ? "~g" : "";
    const memberSuffix =
      payload.isGroup && cleanMembers.length > 0
        ? `~m:${cleanMembers.map((m) => toSafeSlug(m)).join(",")}`
        : "";

    return `${toSafeSlug(from)}~${to ? toSafeSlug(to) : ""}~${matchedPreset.id}~${meta}${groupSuffix}${memberSuffix}`;
  }

  // COMPACT BASE64 FALLBACK (when user types a custom message)
  const compact: Record<string, string | number | string[]> = {
    f: from,
    t: to,
    m: cleanText(payload.msg, MAX_MSG_LEN),
    y: year,
    k: `${thIdx}${bgIdx}`,
    l: payload.lang || "hi",
  };
  if (payload.isGroup) compact.g = 1;
  if (cleanMembers.length > 0) compact.r = cleanMembers;

  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  return bytesToBase64Url(bytes);
}

export function decodeWishPayload(code: string): WishPayload | null {
  try {
    if (!code || typeof code !== "string" || code.length > 4000) {
      return null;
    }

    const decodedRaw = (() => {
      try {
        return decodeURIComponent(code.trim());
      } catch {
        return code.trim();
      }
    })();

    // Decode V2 ULTRA-SHORT FORMAT
    if (decodedRaw.includes("~")) {
      const parts = decodedRaw.split("~");
      if (parts.length >= 4) {
        const [rawFrom, rawTo, wishId, meta] = parts;
        const preset = findPresetWish(wishId);
        if (!preset) return null;

        const yy = Number(meta.slice(0, 2));
        const year =
          Number.isFinite(yy) && yy >= 20 && yy <= 99
            ? 2000 + yy
            : new Date().getFullYear() + 1;
        const thIdx = Number(meta[2]) || 0;
        const bgIdx = Number(meta[3]) || 0;

        const theme = YEARLY_THEMES[thIdx] ?? YEARLY_THEMES[0];
        const bg = manifest.backgrounds[bgIdx] ?? manifest.backgrounds[0];
        const lang: WishLanguage =
          preset.lang === "en" || preset.lang === "hinglish" || preset.lang === "hi"
            ? preset.lang
            : "hi";

        let isGroup = false;
        let members: string[] = [];

        for (let i = 4; i < parts.length; i++) {
          const seg = parts[i];
          if (seg === "g") {
            isGroup = true;
          } else if (seg.startsWith("m:")) {
            isGroup = true;
            const rawList = seg
              .slice(2)
              .split(",")
              .map((s) => fromSafeSlug(s))
              .join(",");
            members = parseGroupMembers(rawList);
          }
        }

        return {
          from: cleanText(fromSafeSlug(rawFrom), MAX_NAME_LEN) || "A Friend",
          to: rawTo ? cleanText(fromSafeSlug(rawTo), MAX_NAME_LEN) : undefined,
          msg: preset.text.replaceAll("{year}", String(year)),
          wishId: preset.id,
          year,
          themeId: theme.id,
          bgId: bg?.id,
          lang,
          isGroup,
          members: members.length > 0 ? members : undefined,
        };
      }
    }

    // Decode V1 / Compact Base64 Fallback
    const bytes = base64UrlToBytes(decodedRaw);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as {
      f?: string;
      t?: string;
      m?: string;
      y?: number;
      th?: string;
      bg?: string;
      k?: string;
      l?: string;
      g?: number;
      r?: string[];
    };

    const lang: WishLanguage =
      parsed.l === "en" || parsed.l === "hinglish" || parsed.l === "hi"
        ? parsed.l
        : "hi";

    const year =
      typeof parsed.y === "number" && parsed.y >= 2020 && parsed.y <= 2150
        ? Math.floor(parsed.y)
        : new Date().getFullYear() + 1;

    const kThIdx = parsed.k ? Number(parsed.k[0]) : NaN;
    const kBgIdx = parsed.k ? Number(parsed.k[1]) : NaN;

    const themeId =
      parsed.th ||
      (Number.isFinite(kThIdx) ? YEARLY_THEMES[kThIdx]?.id : undefined) ||
      "royal-gold";

    const bgId =
      parsed.bg ||
      (Number.isFinite(kBgIdx) ? manifest.backgrounds[kBgIdx]?.id : undefined);

    const members = Array.isArray(parsed.r)
      ? parseGroupMembers(parsed.r.join(","))
      : [];

    return {
      from: cleanText(parsed.f, MAX_NAME_LEN) || "A Friend",
      to: cleanText(parsed.t, MAX_NAME_LEN) || undefined,
      msg: cleanText(parsed.m, MAX_MSG_LEN),
      year,
      themeId,
      bgId,
      lang,
      isGroup: parsed.g === 1 || members.length > 0,
      members: members.length > 0 ? members : undefined,
    };
  } catch {
    return null;
  }
}

export function buildWishUrl(baseUrl: string, payload: WishPayload): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const code = encodeWishPayload(payload);
  return `${cleanBase}/wish/${code}`;
}

/**
 * High-converting WhatsApp Share Message (Group & Personal)
 */
export function buildWhatsAppShareMessage(url: string, payload: WishPayload): string {
  const sender = cleanText(payload.from, MAX_NAME_LEN) || "Lalan Kumar";
  const year = payload.year || new Date().getFullYear() + 1;

  if (payload.isGroup) {
    const groupTarget = payload.to ? `*${payload.to}*` : "*All Group Members*";
    const countLine =
      payload.members && payload.members.length > 0
        ? `🎉 *${payload.members.length} members* ke naam ka personal surprise andar hai!\n`
        : "";

    return (
      `🎁 *${sender}* to share ${groupTarget} — Happy New Year ${year} Surprise! ✨\n` +
      countLine +
      `👇 *Click to open our surprise* (Apna naam tap karein aur apna Golden Gift kholein):\n` +
      `${url}`
    );
  }

  const receiver = payload.to ? `*${payload.to}*, ` : "";
  return (
    `🎁 ${receiver}*${sender}* ne aapke liye Happy New Year ${year} ka ek special Golden Scratch Surprise bheja hai! ✨\n` +
    `👇 Touch karke apna surprise kholein:\n` +
    `${url}`
  );
}

/**
 * Persistent Local Storage Helpers (Site band karne ke baad bhi data safe rahega)
 */
export function requestPersistentStorage(): void {
  if (typeof navigator !== "undefined" && navigator.storage?.persist) {
    navigator.storage.persist().catch(() => {});
  }
}

export function saveUserDisplayName(name: string): void {
  if (typeof window === "undefined") return;
  const clean = cleanText(name, MAX_NAME_LEN);
  if (!clean) return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, clean);
    requestPersistentStorage();
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function getSavedUserDisplayName(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(PROFILE_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function saveGroupRoster(rawNames: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GROUP_ROSTER_KEY, rawNames);
    requestPersistentStorage();
  } catch {
    // Ignore
  }
}

export function getSavedGroupRoster(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(GROUP_ROSTER_KEY) || "";
  } catch {
    return "";
  }
}
