import { NextResponse } from "next/server";
import { getYearState } from "@/lib/yearEngine";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function getIstSnapshot(nowMs: number) {
  const ist = new Date(nowMs + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth() + 1;
  const day = ist.getUTCDate();
  const hours = ist.getUTCHours();
  const minutes = ist.getUTCMinutes();
  const seconds = ist.getUTCSeconds();

  const istIso = `${year}-${pad2(month)}-${pad2(day)}T${pad2(hours)}:${pad2(
    minutes
  )}:${pad2(seconds)}+05:30`;

  const isCelebrationDay = month === 1 && day === 1;
  const season =
    (month === 12 && day >= 22) || isCelebrationDay
      ? "LIVE"
      : month === 12
        ? "WAIT"
        : "LATE";

  return {
    year,
    month,
    day,
    istIso,
    isCelebrationDay,
    season,
  };
}

export async function GET() {
  const nowMs = Date.now();
  const state = getYearState();
  const ist = getIstSnapshot(nowMs);

  const targetMidnightUtcMs =
    Date.UTC(state.displayYear, 0, 1, 0, 0, 0) - IST_OFFSET_MS;
  const remainingMs = Math.max(0, targetMidnightUtcMs - nowMs);

  return NextResponse.json(
    {
      status: "ok",
      timezone: "Asia/Kolkata",
      utcOffset: "+05:30",
      serverTimeMs: nowMs,
      istIso: ist.istIso,
      displayYear: state.displayYear,
      themeId: state.theme.id,
      season: ist.season,
      isCelebrationDay: ist.isCelebrationDay,
      targetMidnightUtcMs,
      remainingMs,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    }
  );
}

export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
