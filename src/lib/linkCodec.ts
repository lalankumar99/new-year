export type WishLanguage = "hi" | "en" | "hinglish";

export interface WishPayload {
  from: string;          // Sender ka naam
  to?: string;           // Receiver ka naam (optional)
  msg: string;           // Custom message ya selected shayari
  year: number;          // Kis saal ki wish hai (e.g. 2027)
  themeId: string;       // Theme ID (royal-gold, neon-cosmic, etc.)
  bgId?: string;         // public/images/backgrounds/ ka ID
  lang: WishLanguage;
}

const MAX_NAME_LEN = 40;
const MAX_MSG_LEN = 240;

function cleanText(value: string | undefined, maxLen: number): string {
  if (!value) return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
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
  const compact = {
    f: cleanText(payload.from, MAX_NAME_LEN) || "A Friend",
    t: cleanText(payload.to, MAX_NAME_LEN),
    m: cleanText(payload.msg, MAX_MSG_LEN),
    y: Number.isFinite(payload.year) ? Math.floor(payload.year) : new Date().getFullYear() + 1,
    th: cleanText(payload.themeId, 32) || "royal-gold",
    bg: cleanText(payload.bgId, 48),
    l: payload.lang || "hi",
  };

  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeWishPayload(code: string): WishPayload | null {
  try {
    if (!code || typeof code !== "string" || code.length > 1500) {
      return null;
    }

    const bytes = base64UrlToBytes(code.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as {
      f?: string;
      t?: string;
      m?: string;
      y?: number;
      th?: string;
      bg?: string;
      l?: string;
    };

    const lang: WishLanguage =
      parsed.l === "en" || parsed.l === "hinglish" || parsed.l === "hi"
        ? parsed.l
        : "hi";

    const year =
      typeof parsed.y === "number" && parsed.y >= 2020 && parsed.y <= 2150
        ? Math.floor(parsed.y)
        : new Date().getFullYear() + 1;

    return {
      from: cleanText(parsed.f, MAX_NAME_LEN) || "A Friend",
      to: cleanText(parsed.t, MAX_NAME_LEN) || undefined,
      msg: cleanText(parsed.m, MAX_MSG_LEN),
      year,
      themeId: cleanText(parsed.th, 32) || "royal-gold",
      bgId: cleanText(parsed.bg, 48) || undefined,
      lang,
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
