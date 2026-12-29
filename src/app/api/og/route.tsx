import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { decodeWishPayload } from "@/lib/linkCodec";
import { YEARLY_THEMES, getYearState } from "@/lib/yearEngine";

export const runtime = "edge";

function truncateText(text: string, maxLen: number): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trim()}…`;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code") ?? "";

    const payload = code ? decodeWishPayload(code) : null;
    const state = getYearState();

    const year = payload?.year ?? state.displayYear;
    const theme =
      YEARLY_THEMES.find((t) => t.id === payload?.themeId) ?? state.theme;

    const isGroup = Boolean(payload?.isGroup);
    const from = truncateText(payload?.from || "Lalan Kumar", 28);
    const to = truncateText(
      payload?.to || (isGroup ? "All Group Members" : ""),
      32
    );
    const members = payload?.members ?? [];
    const memberCount = members.length;

    const badgeLabel = payload
      ? isGroup
        ? memberCount > 0
          ? `VIP GROUP SURPRISE • ${memberCount} MEMBERS`
          : `GROUP ${year} SURPRISE GIFT`
        : `SPECIAL ${year} PERSONAL WISH`
      : `HAPPY NEW YEAR ${year} • LIVE`;

    const msg = payload
      ? isGroup
        ? `Click to open our ${year} surprise! Apna naam tap karein aur Golden Scratch Gift kholein.`
        : truncateText(
            payload.msg ||
              `Wishing you joy, success, and unforgettable memories in ${year}!`,
            110
          )
      : `Create Free Personalized ${year} Wishes, VIP Group Scratch Gifts & HD Status Cards!`;

    const previewMembers = members.slice(0, 4);
    const extraCount = Math.max(0, memberCount - previewMembers.length);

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
            padding: "34px",
            background: `linear-gradient(135deg, #050816 0%, ${theme.bg} 48%, #1a0d33 100%)`,
            backgroundColor: theme.bg,
            color: "#f8fafc",
            position: "relative",
            fontFamily: "sans-serif",
            overflow: "hidden",
          }}
        >
          {/* Ambient Luxury Glows */}
          <div
            style={{
              position: "absolute",
              top: "-120px",
              left: "-100px",
              width: "440px",
              height: "440px",
              borderRadius: "9999px",
              background: `radial-gradient(circle, ${theme.primary}55 0%, rgba(0,0,0,0) 70%)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "-100px",
              right: "-100px",
              width: "440px",
              height: "440px",
              borderRadius: "9999px",
              background: `radial-gradient(circle, ${theme.secondary}55 0%, rgba(0,0,0,0) 70%)`,
            }}
          />

          {/* Top-Left SVG Golden Firework Burst */}
          <svg
            width="180"
            height="180"
            viewBox="0 0 180 180"
            style={{ position: "absolute", top: "18px", left: "22px", opacity: 0.72 }}
          >
            <g stroke="#fde047" strokeWidth="3" strokeLinecap="round">
              <line x1="90" y1="90" x2="90" y2="20" />
              <line x1="90" y1="90" x2="140" y2="40" />
              <line x1="90" y1="90" x2="160" y2="90" />
              <line x1="90" y1="90" x2="140" y2="140" />
              <line x1="90" y1="90" x2="90" y2="160" />
              <line x1="90" y1="90" x2="40" y2="140" />
              <line x1="90" y1="90" x2="20" y2="90" />
              <line x1="90" y1="90" x2="40" y2="40" />
            </g>
            <g stroke="#fb923c" strokeWidth="2" strokeLinecap="round">
              <line x1="90" y1="90" x2="118" y2="26" />
              <line x1="90" y1="90" x2="154" y2="62" />
              <line x1="90" y1="90" x2="154" y2="118" />
              <line x1="90" y1="90" x2="118" y2="154" />
              <line x1="90" y1="90" x2="62" y2="154" />
              <line x1="90" y1="90" x2="26" y2="118" />
              <line x1="90" y1="90" x2="26" y2="62" />
              <line x1="90" y1="90" x2="62" y2="26" />
            </g>
            <circle cx="90" cy="90" r="9" fill="#ffffff" />
          </svg>

          {/* Top-Right SVG Emerald/Cyan Firework Burst */}
          <svg
            width="180"
            height="180"
            viewBox="0 0 180 180"
            style={{ position: "absolute", top: "18px", right: "22px", opacity: 0.72 }}
          >
            <g stroke="#34d399" strokeWidth="3" strokeLinecap="round">
              <line x1="90" y1="90" x2="90" y2="20" />
              <line x1="90" y1="90" x2="140" y2="40" />
              <line x1="90" y1="90" x2="160" y2="90" />
              <line x1="90" y1="90" x2="140" y2="140" />
              <line x1="90" y1="90" x2="90" y2="160" />
              <line x1="90" y1="90" x2="40" y2="140" />
              <line x1="90" y1="90" x2="20" y2="90" />
              <line x1="90" y1="90" x2="40" y2="40" />
            </g>
            <g stroke="#38bdf8" strokeWidth="2" strokeLinecap="round">
              <line x1="90" y1="90" x2="118" y2="26" />
              <line x1="90" y1="90" x2="154" y2="62" />
              <line x1="90" y1="90" x2="154" y2="118" />
              <line x1="90" y1="90" x2="118" y2="154" />
              <line x1="90" y1="90" x2="62" y2="154" />
              <line x1="90" y1="90" x2="26" y2="118" />
              <line x1="90" y1="90" x2="26" y2="62" />
              <line x1="90" y1="90" x2="62" y2="26" />
            </g>
            <circle cx="90" cy="90" r="9" fill="#fef08a" />
          </svg>

          {/* Main Luxury Crest Container */}
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              borderRadius: "34px",
              border: `3px solid ${theme.primary}`,
              backgroundColor: "rgba(9, 10, 24, 0.78)",
              padding: "34px 52px 28px 52px",
            }}
          >
            {/* Top Pill Badge */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "10px 28px",
                borderRadius: "999px",
                border: `2px solid ${theme.primary}`,
                backgroundColor: "rgba(245, 158, 11, 0.16)",
                color: "#fef08a",
                fontSize: "20px",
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
                    fontWeight: 600,
                    color: "#e2e8f0",
                    marginBottom: "6px",
                  }}
                >
                  {isGroup ? `For Everyone in ${to}` : `Dear ${to},`}
                </div>
              ) : null}

              <div
                style={{
                  display: "flex",
                  fontSize: "76px",
                  fontWeight: 900,
                  color: "#fef08a",
                  letterSpacing: "-1.5px",
                  lineHeight: 1.05,
                }}
              >
                HAPPY NEW YEAR {year}
              </div>

              <div
                style={{
                  display: "flex",
                  marginTop: "16px",
                  maxWidth: "900px",
                  fontSize: "26px",
                  lineHeight: 1.38,
                  color: "#f1f5f9",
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
                        border: "1.5px solid rgba(254, 240, 138, 0.48)",
                        backgroundColor: "rgba(245, 158, 11, 0.18)",
                        color: "#fef08a",
                        fontSize: "19px",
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
                        border: "1.5px solid rgba(52, 211, 153, 0.55)",
                        backgroundColor: "rgba(16, 185, 129, 0.2)",
                        color: "#a7f3d0",
                        fontSize: "19px",
                        fontWeight: 700,
                      }}
                    >
                      +{extraCount} More
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Bottom Strip: Sender + Bold Gold CTA Pill */}
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderTop: "1.5px solid rgba(255, 255, 255, 0.16)",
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
                    fontSize: "15px",
                    fontWeight: 700,
                    letterSpacing: "2px",
                    color: "#94a3b8",
                  }}
                >
                  {payload ? "WARM WISHES FROM" : "CREATED BY"}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "30px",
                    fontWeight: 900,
                    color: theme.secondary,
                  }}
                >
                  {from}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "14px 34px",
                  borderRadius: "999px",
                  background: "linear-gradient(90deg, #f59e0b 0%, #fef08a 100%)",
                  color: "#140b02",
                  fontSize: "23px",
                  fontWeight: 900,
                }}
              >
                {isGroup ? "OPEN GROUP GIFT >" : "OPEN SURPRISE >"}
              </div>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch {
    return new Response("Failed to generate preview image", { status: 500 });
  }
}
