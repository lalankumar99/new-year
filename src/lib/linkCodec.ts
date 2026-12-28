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
}

const MAX_NAME_LEN = 40;
const MAX_MSG_LEN = 240;

const ALL_PRESET_WISHES = [...wishesHi, ...wishesEn];

function cleanText(value: string | undefined, maxLen: number): string {
  if (!value) return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

function toSafeSlug(value: string): string {
  return encodeURIComponent(value.trim().replace(/\s+/g, "-").slice(0, MAX_NAME_LEN));
}

function fromSafeSlug(value: string): string {
  try {
    return decodeURIComponent(value).replace(/-/g, " ").trim();
  } catch {
    return value.replace(/-/g, " ").trim();
  }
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

  // V2 ULTRA-SHORT FORMAT (for preset shayari)
  // Single: From~To~wishId~YYTB
  // Group:  From~GroupName~wishId~YYTB~g
  const matchedPreset = payload.wishId
    ? findPresetWish(payload.wishId)
    : ALL_PRESET_WISHES.find(
        (w) => w.text.replaceAll("{year}", String(year)).trim() === payload.msg.trim()
      );

  if (matchedPreset && !/[~]/.test(from) && !/[~]/.test(to)) {
    const yy = String(year).slice(-2);
    const meta = `${yy}${thIdx}${bgIdx}`;
    const groupSuffix = payload.isGroup ? "~g" : "";
    return `${toSafeSlug(from)}~${to ? toSafeSlug(to) : ""}~${matchedPreset.id}~${meta}${groupSuffix}`;
  }

  // COMPACT BASE64 FALLBACK (only when user types a custom message)
  const compact: Record<string, string | number> = {
    f: from,
    t: to,
    m: cleanText(payload.msg, MAX_MSG_LEN),
    y: year,
    k: `${thIdx}${bgIdx}`,
    l: payload.lang || "hi",
  };
  if (payload.isGroup) compact.g = 1;

  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  return bytesToBase64Url(bytes);
}

export function decodeWishPayload(code: string): WishPayload | null {
  try {
    if (!code || typeof code !== "string" || code.length > 1500) {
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
        const [rawFrom, rawTo, wishId, meta, flag] = parts;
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

        return {
          from: cleanText(fromSafeSlug(rawFrom), MAX_NAME_LEN) || "A Friend",
          to: rawTo ? cleanText(fromSafeSlug(rawTo), MAX_NAME_LEN) : undefined,
          msg: preset.text.replaceAll("{year}", String(year)),
          wishId: preset.id,
          year,
          themeId: theme.id,
          bgId: bg?.id,
          lang,
          isGroup: flag === "g",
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

    return {
      from: cleanText(parsed.f, MAX_NAME_LEN) || "A Friend",
      to: cleanText(parsed.t, MAX_NAME_LEN) || undefined,
      msg: cleanText(parsed.m, MAX_MSG_LEN),
      year,
      themeId,
      bgId,
      lang,
      isGroup: parsed.g === 1,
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
