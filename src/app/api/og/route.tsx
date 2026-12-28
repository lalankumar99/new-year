import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { decodeWishPayload } from "@/lib/linkCodec";
import { YEARLY_THEMES, getYearState } from "@/lib/yearEngine";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code") ?? "";

  const payload = code ? decodeWishPayload(code) : null;
  const state = getYearState();

  const year = payload?.year ?? state.displayYear;
  const from = payload?.from ?? "Happy New Year Studio";
  const to = payload?.to ?? "";
  const msg =
    payload?.msg && payload.msg.length > 0
      ? payload.msg.slice(0, 120) + (payload.msg.length > 120 ? "..." : "")
      : `Wishing you joy, success, and unforgettable memories in ${year}.`;

  const theme =
    YEARLY_THEMES.find((t) => t.id === payload?.themeId) ?? state.theme;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "56px",
          background: `radial-gradient(circle at 50% 25%, ${theme.primary}44 0%, ${theme.bg} 65%)`,
          backgroundColor: theme.bg,
          color: "#f8fafc",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        {/* Inner luxury border frame */}
        <div
          style={{
            position: "absolute",
            top: "26px",
            right: "26px",
            bottom: "26px",
            left: "26px",
            border: `2px solid ${theme.primary}88`,
            borderRadius: "28px",
            display: "flex",
          }}
        />

        {/* Top badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 26px",
            borderRadius: "999px",
            border: `1px solid ${theme.primary}`,
            backgroundColor: "rgba(0,0,0,0.45)",
            color: theme.accent,
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "4px",
            textTransform: "uppercase",
            marginBottom: "28px",
          }}
        >
          Special {year} Greeting
        </div>

        {/* Optional Receiver Name */}
        {to ? (
          <div
            style={{
              display: "flex",
              fontSize: "28px",
              color: "#e2e8f0",
              marginBottom: "10px",
            }}
          >
            Dear {to},
          </div>
        ) : null}

        {/* Main Title */}
        <div
          style={{
            display: "flex",
            fontSize: "76px",
            fontWeight: 800,
            color: theme.accent,
            letterSpacing: "-2px",
            textAlign: "center",
            marginBottom: "24px",
          }}
        >
          Happy New Year {year}
        </div>

        {/* Message snippet */}
        <div
          style={{
            display: "flex",
            maxWidth: "880px",
            fontSize: "28px",
            lineHeight: 1.45,
            color: "#cbd5e1",
            textAlign: "center",
            marginBottom: "40px",
          }}
        >
          {msg}
        </div>

        {/* Sender attribution */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: "30px",
            fontWeight: 700,
            color: theme.primary,
          }}
        >
          From: {from}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
