"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Home, RefreshCw, Sparkles, Wifi, WifiOff } from "lucide-react";

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
      window.setTimeout(() => {
        window.location.href = "/";
      }, 900);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleRetry = () => {
    if (navigator.onLine) {
      window.location.href = "/";
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-[#07080f] text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07080f]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>Happy New Year Evergreen</span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
              isOnline
                ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                : "border-rose-400/30 bg-rose-400/10 text-rose-300"
            }`}
          >
            {isOnline ? (
              <>
                <Wifi className="h-3.5 w-3.5" />
                <span>Back Online</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" />
                <span>Offline</span>
              </>
            )}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-7 sm:p-10 text-center shadow-2xl">
          <div
            className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border ${
              isOnline
                ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                : "border-amber-400/30 bg-amber-400/10 text-amber-300"
            }`}
          >
            {isOnline ? (
              <Wifi className="h-8 w-8" />
            ) : (
              <WifiOff className="h-8 w-8" />
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {isOnline ? "इंटरनेट वापस आ गया!" : "इंटरनेट कनेक्शन नहीं है"}
          </h1>

          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300">
            {isOnline
              ? "आपको होमपेज पर वापस भेजा जा रहा है..."
              : "कृपया अपना मोबाइल डेटा या Wi-Fi चेक करें। इंटरनेट वापस आते ही यह पेज अपने-आप रिलोड हो जाएगा।"}
          </p>

          {/* Actions */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 px-5 py-3 text-sm font-bold text-black transition hover:brightness-105"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry Connection</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-amber-400/40 hover:bg-white/10"
            >
              <Home className="h-4 w-4 text-amber-300" />
              <span>Try Home</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
