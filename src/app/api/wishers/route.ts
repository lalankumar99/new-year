import { NextResponse, type NextRequest } from "next/server";
import { getYearState } from "@/lib/yearEngine";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const MAX_STORED_WISHERS = 200;
const RETURN_LIMIT = 80;
const DEDUPE_WINDOW_MS = 2 * 60 * 1000;

export interface WisherEntry {
  id: string;
  name: string;
  city?: string;
  to?: string;
  year: number;
  ts: number;
  istTime: string;
}

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";

  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

async function redisPipeline(
  commands: (string | number)[][]
): Promise<Array<{ result?: unknown; error?: string }> | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;

  const res = await fetch(`${cfg.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });

  if (!res.ok) return null;
  return (await res.json()) as Array<{ result?: unknown; error?: string }>;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function resolveYear(raw: unknown): number {
  const num = Number(raw);
  if (Number.isInteger(num) && num >= 2025 && num <= 2100) {
    return num;
  }
  return getYearState().displayYear;
}

function formatIstLabel(nowMs: number): string {
  const ist = new Date(nowMs + IST_OFFSET_MS);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const day = String(ist.getUTCDate()).padStart(2, "0");
  const month = months[ist.getUTCMonth()];
  let hours = ist.getUTCHours();
  const minutes = String(ist.getUTCMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${day} ${month}, ${hours}:${minutes} ${ampm} IST`;
}

function parseEntries(rawList: unknown): WisherEntry[] {
  if (!Array.isArray(rawList)) return [];
  const entries: WisherEntry[] = [];
  for (const item of rawList) {
    if (typeof item !== "string") continue;
    try {
      const parsed = JSON.parse(item) as WisherEntry;
      if (parsed && typeof parsed.name === "string" && parsed.name.trim()) {
        entries.push(parsed);
      }
    } catch {
      // Skip malformed entry
    }
  }
  return entries;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const year = resolveYear(searchParams.get("year"));

  const listKey = `hny:wishers:${year}`;
  const countKey = `hny:wishers:count:${year}`;

  try {
    const result = await redisPipeline([
      ["LRANGE", listKey, 0, RETURN_LIMIT - 1],
      ["GET", countKey],
    ]);

    if (!result) {
      return NextResponse.json(
        {
          ok: false,
          configured: false,
          year,
          totalCount: 0,
          wishers: [],
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const wishers = parseEntries(result[0]?.result);
    const rawCount = Number(result[1]?.result || 0);
    const totalCount = Math.max(wishers.length, Number.isFinite(rawCount) ? rawCount : 0);

    return NextResponse.json(
      {
        ok: true,
        configured: true,
        year,
        totalCount,
        wishers,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not load wishers." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      city?: unknown;
      to?: unknown;
      year?: unknown;
    };

    const name = sanitizeText(body?.name, 36);
    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid name (min 2 characters)." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const city = sanitizeText(body?.city, 28);
    const to = sanitizeText(body?.to, 36);
    const year = resolveYear(body?.year);

    const listKey = `hny:wishers:${year}`;
    const countKey = `hny:wishers:count:${year}`;

    // Check recent entries to prevent accidental double-tap duplicates
    const existingRes = await redisPipeline([
      ["LRANGE", listKey, 0, 14],
      ["GET", countKey],
    ]);

    if (!existingRes) {
      return NextResponse.json(
        { ok: false, configured: false, error: "Database not configured yet." },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }

    const recent = parseEntries(existingRes[0]?.result);
    const nowMs = Date.now();
    const lowerName = name.toLowerCase();

    const duplicate = recent.find(
      (item) =>
        item.name.toLowerCase() === lowerName &&
        nowMs - item.ts < DEDUPE_WINDOW_MS
    );

    if (duplicate) {
      const fullRes = await redisPipeline([
        ["LRANGE", listKey, 0, RETURN_LIMIT - 1],
        ["GET", countKey],
      ]);
      const wishers = parseEntries(fullRes?.[0]?.result);
      const rawCount = Number(fullRes?.[1]?.result || wishers.length);
      return NextResponse.json(
        {
          ok: true,
          duplicate: true,
          year,
          entry: duplicate,
          totalCount: Math.max(wishers.length, rawCount),
          wishers,
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const entry: WisherEntry = {
      id: `${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      ...(city ? { city } : {}),
      ...(to ? { to } : {}),
      year,
      ts: nowMs,
      istTime: formatIstLabel(nowMs),
    };

    const writeRes = await redisPipeline([
      ["LPUSH", listKey, JSON.stringify(entry)],
      ["LTRIM", listKey, 0, MAX_STORED_WISHERS - 1],
      ["INCR", countKey],
      ["LRANGE", listKey, 0, RETURN_LIMIT - 1],
    ]);

    if (!writeRes) {
      return NextResponse.json(
        { ok: false, error: "Failed to save wisher." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    const totalCount = Number(writeRes[2]?.result || 1);
    const wishers = parseEntries(writeRes[3]?.result);

    return NextResponse.json(
      {
        ok: true,
        year,
        entry,
        totalCount: Math.max(wishers.length, totalCount),
        wishers,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}
