const KEY_ENABLED = "hny_notify_enabled";
const KEY_INTERVAL = "hny_notify_interval_min";
const KEY_SEEN_YEAR = "hny_notify_seen_year";

export interface NotificationSettings {
  enabled: boolean;
  intervalMinutes: number; // 15, 30, or 60 mins on 1 Jan until seen
  seenYear: number | null;
  permission: NotificationPermission | "unsupported";
}

export function isNotificationSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator
  );
}

export function isNewYearsDay(now: Date = new Date()): boolean {
  return now.getMonth() === 0 && now.getDate() === 1;
}

export function readNotificationSettings(): NotificationSettings {
  if (typeof window === "undefined") {
    return {
      enabled: false,
      intervalMinutes: 30,
      seenYear: null,
      permission: "unsupported",
    };
  }

  const enabled = window.localStorage.getItem(KEY_ENABLED) === "true";
  const rawInterval = Number(window.localStorage.getItem(KEY_INTERVAL));
  const intervalMinutes =
    rawInterval === 15 || rawInterval === 30 || rawInterval === 60
      ? rawInterval
      : 30;

  const rawSeen = Number(window.localStorage.getItem(KEY_SEEN_YEAR));
  const seenYear = Number.isFinite(rawSeen) && rawSeen >= 2020 ? rawSeen : null;

  const permission: NotificationPermission | "unsupported" =
    "Notification" in window ? Notification.permission : "unsupported";

  return { enabled, intervalMinutes, seenYear, permission };
}

export async function registerNotificationSW(): Promise<ServiceWorkerRegistration | null> {
  if (!isNotificationSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    await navigator.serviceWorker.ready;
    return reg;
  } catch {
    return null;
  }
}

async function postToSW(message: Record<string, unknown>): Promise<void> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    const worker = reg.active || navigator.serviceWorker.controller;
    worker?.postMessage(message);
  } catch {
    // Ignore when SW is not active yet
  }
}

export async function setNotificationEnabled(
  enabled: boolean
): Promise<NotificationSettings> {
  if (typeof window === "undefined") return readNotificationSettings();

  if (enabled) {
    if (!isNotificationSupported()) {
      return readNotificationSettings();
    }

    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      window.localStorage.setItem(KEY_ENABLED, "false");
      await postToSW({ type: "SET_ENABLED", value: false });
      return readNotificationSettings();
    }

    const reg = await registerNotificationSW();
    window.localStorage.setItem(KEY_ENABLED, "true");
    await postToSW({ type: "SET_ENABLED", value: true });

    // Try registering Periodic Background Sync on supported Android Chrome PWAs
    if (reg && "periodicSync" in reg) {
      try {
        const periodicSync = (
          reg as ServiceWorkerRegistration & {
            periodicSync?: {
              register: (tag: string, options: { minInterval: number }) => Promise<void>;
            };
          }
        ).periodicSync;
        await periodicSync?.register("hny-daily-check", {
          minInterval: 60 * 60 * 1000, // 1 hour minimum
        });
      } catch {
        // Periodic sync permission may be unavailable on desktop/iOS
      }
    }
  } else {
    window.localStorage.setItem(KEY_ENABLED, "false");
    await postToSW({ type: "SET_ENABLED", value: false });
  }

  return readNotificationSettings();
}

export function setNotificationInterval(minutes: number): NotificationSettings {
  if (typeof window !== "undefined") {
    const safe = minutes === 15 || minutes === 30 || minutes === 60 ? minutes : 30;
    window.localStorage.setItem(KEY_INTERVAL, String(safe));
  }
  return readNotificationSettings();
}

export async function markNewYearSeen(year: number): Promise<void> {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY_SEEN_YEAR, String(year));
  await postToSW({ type: "MARK_SEEN", year });

  // Close any active New Year notifications once user opens the website
  if ("serviceWorker" in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      const openList = await reg.getNotifications({ tag: `hny-${year}-reminder` });
      openList.forEach((n) => n.close());
    } catch {
      // Ignore
    }
  }
}

export async function sendTestNotification(year: number): Promise<boolean> {
  if (!isNotificationSupported() || Notification.permission !== "granted") {
    return false;
  }

  try {
    const reg = await registerNotificationSW();
    if (reg) {
      await reg.showNotification(`Happy New Year ${year} Alert Active! 🎉`, {
        body: `Jab 1 January ${year} aayega, tab tak notification aayega jab tak aap site open na karein.`,
        tag: "hny-test-alert",
        requireInteraction: true,
      });
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    new Notification(`Happy New Year ${year} Alert Active! 🎉`, {
      body: `1 January ${year} ko aapko automatic reminder mil jayega.`,
    });
    return true;
  } catch {
    return false;
  }
}

export async function checkAndTriggerNewYearNotification(): Promise<void> {
  const now = new Date();
  if (!isNewYearsDay(now)) return;

  const settings = readNotificationSettings();
  const year = now.getFullYear();

  if (!settings.enabled || settings.permission !== "granted") return;
  if (settings.seenYear === year) return;

  await postToSW({ type: "CHECK_NEW_YEAR" });
}

export function downloadNewYearCalendarAlarm(year: number, siteUrl: string): void {
  if (typeof window === "undefined") return;

  const cleanUrl = siteUrl.replace(/\/+$/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Happy New Year Evergreen//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:hny-evergreen-alarm-${year}@happynewyear`,
    `DTSTART;VALUE=DATE:${year}0101`,
    `DTEND;VALUE=DATE:${year}0102`,
    "RRULE:FREQ=YEARLY",
    `SUMMARY:Happy New Year! Open Celebration`,
    `DESCRIPTION:Naya saal aa gaya hai! Apna Happy New Year celebration aur wish dekhne ke liye open karein: ${cleanUrl}`,
    `URL:${cleanUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Happy New Year! Open your celebration website.",
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:PT8H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Happy New Year Reminder! Open your celebration website.",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `happy-new-year-${year}-yearly-alarm.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
