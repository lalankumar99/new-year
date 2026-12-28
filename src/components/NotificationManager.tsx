"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, BellRing, CalendarPlus, CheckCircle2 } from "lucide-react";
import {
  checkAndTriggerNewYearNotification,
  downloadNewYearCalendarAlarm,
  isNewYearsDay,
  markNewYearSeen,
  readNotificationSettings,
  registerNotificationSW,
  sendTestNotification,
  setNotificationEnabled,
  setNotificationInterval,
  type NotificationSettings,
} from "@/lib/notificationEngine";

interface NotificationManagerProps {
  targetYear: number;
}

export default function NotificationManager({
  targetYear,
}: NotificationManagerProps) {
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: false,
    intervalMinutes: 30,
    seenYear: null,
    permission: "unsupported",
  });
  const [statusMsg, setStatusMsg] = useState<string>("");

  useEffect(() => {
    setMounted(true);
    const current = readNotificationSettings();
    setSettings(current);

    if (current.enabled) {
      registerNotificationSW();
    }

    const now = new Date();
    const todayYear = now.getFullYear();

    // Agar aaj 1 January hai aur user ne website khol li hai -> us saal ke alerts band kar do
    if (isNewYearsDay(now) && document.visibilityState === "visible") {
      markNewYearSeen(todayYear).then(() => {
        setSettings(readNotificationSettings());
      });
    }

    // Agar tab background mein khula hai aur 1 Jan aa jaye -> jab tak user dekhe nahi, repeat alert
    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") {
        checkAndTriggerNewYearNotification();
      } else if (isNewYearsDay(new Date())) {
        markNewYearSeen(new Date().getFullYear()).then(() => {
          setSettings(readNotificationSettings());
        });
      }
    }, Math.max(15, current.intervalMinutes) * 60 * 1000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && isNewYearsDay(new Date())) {
        markNewYearSeen(new Date().getFullYear()).then(() => {
          setSettings(readNotificationSettings());
        });
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [settings.intervalMinutes]);

  const handleToggle = async () => {
    setStatusMsg("");
    const nextEnabled = !settings.enabled;
    const updated = await setNotificationEnabled(nextEnabled);
    setSettings(updated);

    if (nextEnabled && updated.permission === "denied") {
      setStatusMsg(
        "Browser settings mein Notification blocked hai. Please allow karke dobara try karein."
      );
    } else if (nextEnabled && updated.enabled) {
      setStatusMsg(
        `1 January ${targetYear} alert ON ho gaya! Jab tak aap site nahi dekhenge, reminder aayega.`
      );
    } else {
      setStatusMsg("New Year notifications OFF kar di gayi hain.");
    }
  };

  const handleIntervalChange = (mins: number) => {
    const updated = setNotificationInterval(mins);
    setSettings(updated);
    setStatusMsg(`Reminder har ${mins} minute par set ho gaya (sirf 1 January ko).`);
  };

  const handleTest = async () => {
    const ok = await sendTestNotification(targetYear);
    setStatusMsg(
      ok
        ? "Test notification bhej diya gaya hai!"
        : "Test notification nahi gaya—pehle permission allow karein."
    );
  };

  const handleCalendarAlarm = () => {
    const url =
      typeof window !== "undefined" ? window.location.origin : "https://example.com";
    downloadNewYearCalendarAlarm(targetYear, url);
    setStatusMsg(
      "Yearly 1 Jan Calendar Alarm (.ics) download ho gaya—isse open karke Save kar lein."
    );
  };

  const isActive = mounted && settings.enabled && settings.permission === "granted";
  const currentYear = mounted ? new Date().getFullYear() : targetYear;
  const seenThisYear = mounted && settings.seenYear === currentYear && isNewYearsDay();

  return (
    <section id="notifications" className="w-full max-w-4xl mx-auto">
      <div className="glass-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {isActive ? (
                <BellRing className="h-5 w-5 text-brand-primary" />
              ) : (
                <Bell className="h-5 w-5 text-brand-primary" />
              )}
              <h2 className="text-lg sm:text-xl font-bold text-white">
                New Year Day Notification Settings
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300">
              Sirf <strong className="text-white">1 January</strong> ko alert aayega—aur tab tak
              aata rahega jab tak aap website open karke dekh na lein.
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggle}
            disabled={!mounted || settings.permission === "unsupported"}
            className={`shrink-0 rounded-2xl px-5 py-3 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition ${
              isActive
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 hover:bg-emerald-500/30"
                : "btn-premium"
            }`}
          >
            {isActive ? (
              <>
                <BellOff className="h-4 w-4" />
                Alerts ON (Tap to Off)
              </>
            ) : (
              <>
                <BellRing className="h-4 w-4" />
                Enable 1 Jan Alerts
              </>
            )}
          </button>
        </div>

        {/* Seen badge on Jan 1 */}
        {seenThisYear && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-2 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            Aapne {currentYear} ka celebration dekh liya hai—is saal ke alerts band ho chuke hain.
          </div>
        )}

        {/* Controls row */}
        <div className="mt-5 pt-5 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Repeat Interval */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-300 mr-1">
              Repeat (1 Jan):
            </span>
            {[15, 30, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => handleIntervalChange(mins)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                  settings.intervalMinutes === mins
                    ? "bg-brand-primary text-black border-brand-primary"
                    : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"
                }`}
              >
                Every {mins}m
              </button>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isActive && (
              <button
                type="button"
                onClick={handleTest}
                className="btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Bell className="h-3.5 w-3.5 text-brand-primary" />
                Test Alert
              </button>
            )}

            <button
              type="button"
              onClick={handleCalendarAlarm}
              className="btn-glass rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-brand-primary" />
              Save Yearly 1 Jan Phone Alarm
            </button>
          </div>
        </div>

        {statusMsg && (
          <p className="mt-3 text-xs text-brand-accent">{statusMsg}</p>
        )}
      </div>
    </section>
  );
}
