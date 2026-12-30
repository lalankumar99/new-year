/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { decodeWishPayload } from "@/lib/linkCodec";
import { YEARLY_THEMES, getYearState } from "@/lib/yearEngine";

export const runtime = "edge";

interface OgScene {
  id: string;
  path: string;
  borderColor: string;
  pillBorder: string;
  pillBg: string;
  accentColor: string;
  ctaGradient: string;
  overlayGradient: string;
}

const WIDE_SCENES: OgScene[] = [
  {
    id: "wide-1",
    path: "/posters/wide-1.png",
    borderColor: "rgba(251, 191, 36, 0.62)",
    pillBorder: "rgba(251, 191, 36, 0.78)",
    pillBg: "rgba(10, 14, 28, 0.74)",
    accentColor: "#fde68a",
    ctaGradient: "linear-gradient(90deg, #f59e0b 0%, #fde68a 100%)",
    overlayGradient:
      "linear-gradient(180deg, rgba(5,8,20,0.36) 0%, rgba(5,8,20,0.66) 52%, rgba(5,8,20,0.88) 100%)",
  },
  {
    id: "wide-2",
    path: "/posters/wide-2.png",
    borderColor: "rgba(251, 146, 60, 0.68)",
    pillBorder: "rgba(253, 186, 116, 0.8)",
    pillBg: "rgba(28, 12, 8, 0.76)",
    accentColor: "#fed7aa",
    ctaGradient: "linear-gradient(90deg, #ea580c 0%, #fbbf24 100%)",
    overlayGradient:
      "linear-gradient(180deg, rgba(22,8,6,0.34) 0%, rgba(22,8,6,0.64) 52%, rgba(18,7,5,0.88) 100%)",
  },
  {
    id: "wide-3",
    path: "/posters/wide-3.png",
    borderColor: "rgba(252, 211, 77, 0.62)",
    pillBorder: "rgba(254, 240, 138, 0.78)",
    pillBg: "rgba(12, 18, 36, 0.72)",
    accentColor: "#fef08a",
    ctaGradient: "linear-gradient(90deg, #f59e0b 0%, #fef08a 100%)",
    overlayGradient:
      "linear-gradient(180deg, rgba(10,16,34,0.42) 0%, rgba(10,16,34,0.62) 52%, rgba(8,12,26,0.86) 100%)",
  },
  {
    id: "wide-4",
    path: "/posters/wide-4.png",
    borderColor: "rgba(245, 158, 11, 0.62)",
    pillBorder: "rgba(251, 191, 36, 0.78)",
    pillBg: "rgba(8, 14, 30, 0.76)",
    accentColor: "#fde68a",
    ctaGradient: "linear-gradient(90deg, #d97706 0%, #fde68a 100%)",
    overlayGradient:
      "linear-gradient(180deg, rgba(6,10,24,0.34) 0%, rgba(6,10,24,0.64) 52%, rgba(6,10,24,0.88) 100%)",
  },
];

// Reuse base64-encoded DSLR backgrounds across warm Edge invocations
const bgCache = new Map<string, string>();

function truncateText(text: string, maxLen: number): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trim()}…`;
}

function pickSceneIndex(seed: string): number {
  if (!seed) {
    return Math.floor(Math.random() * WIDE_SCENES.length);
  }
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % WIDE_SCENES.length;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunks: string[] = [];
  const chunkSize = 8192;

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, bytes.length);
    let chunk = "";
    for (let j = i; j < end; j++) {
      chunk += String.fromCharCode(bytes[j]);
    }
    chunks.push(chunk);
  }

  return btoa(chunks.join(""));
}

async function loadBgDataUri(
  requestUrl: string,
  posterPath: string
): Promise<string | null> {
  const cached = bgCache.get(posterPath);
  if (cached) return cached;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const imgUrl = new URL(posterPath, requestUrl);
    const res = await fetch(imgUrl.toString(), { signal: controller.signal });
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    const contentType = res.headers.get("content-type") || "image/png";
    const dataUri = `data:${contentType};base64,${arrayBufferToBase64(buf)}`;
    bgCache.set(posterPath, dataUri);
    return dataUri;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code") ?? "";
    const mode = searchParams.get("mode") ?? "";
    const ts = searchParams.get("ts") ?? "";

    const payload = code ? decodeWishPayload(code) : null;
    const state = getYearState();

    const year = payload?.year ?? state.displayYear;
    const theme =
      YEARLY_THEMES.find((t) => t.id === payload?.themeId) ?? state.theme;

    const isStudio = !payload && mode === "studio";
    const isGroup = Boolean(payload?.isGroup);
    const from = truncateText(payload?.from || "Lalan Kumar", 28);
    const to = truncateText(
      payload?.to || (isGroup ? "All Group Members" : ""),
      32
    );
    const members = payload?.members ?? [];
    const memberCount = members.length;

    // Auto-rotate across all 4 DSLR widescreen scenes (wide-1 .. wide-4)
    const sceneSeed = code ? `${code}:${ts}` : "";
    const scene = WIDE_SCENES[pickSceneIndex(sceneSeed)];
    const bgDataUri = await loadBgDataUri(request.url, scene.path);

    const badgeLabel = isStudio
      ? `FREE HD POSTER STUDIO • ${year}`
      : payload
        ? isGroup
          ? memberCount > 0
            ? `VIP GROUP SURPRISE • ${memberCount} MEMBERS`
            : `VIP GROUP ${year} SURPRISE GIFT`
          : `SPECIAL ${year} PERSONAL WISH`
        : `HAPPY NEW YEAR ${year} • LIVE IST`;

    const mainHeadline = isStudio
      ? `MAKE YOUR ${year} POSTER`
      : `HAPPY NEW YEAR ${year}`;

    const msg = isStudio
      ? `Add your photo, name & Hindi/English shayari in 10 seconds — 10 HD DSLR templates, 100% Free.`
      : payload
        ? isGroup
          ? `Tap to open our ${year} group surprise! Apna naam select karein aur Golden Gift Card kholein.`
          : truncateText(
              payload.msg ||
                `Wishing you joy, good health, and unforgettable memories in ${year}!`,
              112
            )
        : `Create Free Personalized ${year} Wishes, VIP Group Surprises & HD Photo Posters!`;

    const ctaText = isStudio
      ? "CREATE FREE POSTER →"
      : isGroup
        ? "OPEN GROUP GIFT →"
        : payload
          ? "OPEN SURPRISE →"
          : "CREATE FREE WISH →";

    const previewMembers = members.slice(0, 4);
    const extraCount = Math.max(0, memberCount - previewMembers.length);

    const cacheHeader = code
      ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000"
      : "public, max-age=60, s-maxage=300, stale-while-revalidate=3600";

    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "630px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "28px",
            background: `linear-gradient(135deg, #050816 0%, ${theme.bg} 50%, #140b24 100%)`,
            color: "#f8fafc",
            position: "relative",
            fontFamily: "sans-serif",
            overflow: "hidden",
          }}
        >
          {/* Auto-Rotating DSLR 16:9 Background (1.16x smart crop removes corner mark) */}
          {bgDataUri ? (
            <img
              src={bgDataUri}
              alt=""
              width={1392}
              height={783}
              style={{
                position: "absolute",
                top: "-28px",
                left: "-20px",
                width: "1392px",
                height: "783px",
                objectFit: "cover",
              }}
            />
          ) : null}

          {/* Scene-Matched Cinematic Dark Overlay */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              background: scene.overlayGradient,
            }}
          />

          {/* Main Luxury Glass Frame */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              borderRadius: "30px",
              border: `2.5px solid ${scene.borderColor}`,
              backgroundColor: "rgba(6, 9, 20, 0.50)",
              padding: "30px 48px 26px 48px",
            }}
          >
            {/* Top Pill Badge */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "9px 28px",
                borderRadius: "999px",
                border: `1.8px solid ${scene.pillBorder}`,
                backgroundColor: scene.pillBg,
                color: scene.accentColor,
                fontSize: "19px",
                fontWeight: 800,
                letterSpacing: "3px",
              }}
            >
              {badgeLabel}
            </div>

            {/* Center Headline & Message */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
              }}
            >
              {to ? (
                <div
                  style={{
                    display: "flex",
                    fontSize: "26px",
                    fontWeight: 700,
                    color: scene.accentColor,
                    marginBottom: "8px",
                  }}
                >
                  {isGroup ? `For Everyone in ${to}` : `Dear ${to},`}
                </div>
              ) : null}

              <div
                style={{
                  display: "flex",
                  fontSize: isStudio ? "70px" : "76px",
                  fontWeight: 900,
                  color: "#fff7d6",
                  letterSpacing: "-1.5px",
                  lineHeight: 1.04,
                  textShadow: "0 8px 28px rgba(0,0,0,0.85)",
                }}
              >
                {mainHeadline}
              </div>

              {/* Subtle Accent Divider */}
              <div
                style={{
                  display: "flex",
                  width: "220px",
                  height: "3px",
                  marginTop: "14px",
                  marginBottom: "14px",
                  borderRadius: "999px",
                  background: `linear-gradient(90deg, rgba(251,191,36,0) 0%, ${scene.accentColor} 50%, rgba(251,191,36,0) 100%)`,
                }}
              />

              <div
                style={{
                  display: "flex",
                  maxWidth: "920px",
                  fontSize: "25px",
                  lineHeight: 1.38,
                  color: "#f8fafc",
                  textShadow: "0 4px 16px rgba(0,0,0,0.9)",
                }}
              >
                {msg}
              </div>

              {/* VIP Member Name Chips (Group Mode) */}
              {isGroup && previewMembers.length > 0 ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: "16px",
                  }}
                >
                  {previewMembers.map((name) => (
                    <div
                      key={name}
                      style={{
                        display: "flex",
                        marginRight: "10px",
                        padding: "6px 18px",
                        borderRadius: "999px",
                        border: `1.5px solid ${scene.pillBorder}`,
                        backgroundColor: scene.pillBg,
                        color: scene.accentColor,
                        fontSize: "18px",
                        fontWeight: 700,
                      }}
                    >
                      {name}
                    </div>
                  ))}
                  {extraCount > 0 ? (
                    <div
                      style={{
                        display: "flex",
                        padding: "6px 18px",
                        borderRadius: "999px",
                        border: "1.5px solid rgba(52, 211, 153, 0.65)",
                        backgroundColor: "rgba(6, 42, 32, 0.78)",
                        color: "#a7f3d0",
                        fontSize: "18px",
                        fontWeight: 700,
                      }}
                    >
                      +{extraCount} More
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Bottom Signature Bar + CTA Button */}
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderTop: "1.5px solid rgba(255, 255, 255, 0.18)",
                paddingTop: "18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: "14px",
                    fontWeight: 700,
                    letterSpacing: "2.2px",
                    color: "#cbd5e1",
                  }}
                >
                  {payload ? "WARM WISHES FROM" : "HAPPY NEW YEAR EVERGREEN"}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "30px",
                    fontWeight: 900,
                    color: scene.accentColor,
                  }}
                >
                  {payload ? from : `By ${from}`}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "14px 34px",
                  borderRadius: "999px",
                  background: scene.ctaGradient,
                  color: "#140b02",
                  fontSize: "22px",
                  fontWeight: 900,
                  boxShadow: "0 10px 28px rgba(245, 158, 11, 0.35)",
                }}
              >
                {ctaText}
              </div>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: {
          "Cache-Control": cacheHeader,
          "Vercel-CDN-Cache-Control": cacheHeader,
          "X-Content-Type-Options": "nosniff",
          "X-OG-Scene": scene.id,
        },
      }
    );
  } catch {
    return new Response("Failed to generate preview image", { status: 500 });
  }
}
