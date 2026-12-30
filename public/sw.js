/* Happy New Year Evergreen - Fast Offline-Ready Service Worker (v2) */

const CACHE_VERSION = "hny-evergreen-v2";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;
const DB_NAME = "hny_notify_db";
const STORE_NAME = "state";
const OFFLINE_URL = "/offline";

const PRECACHE_URLS = [
  OFFLINE_URL,
  "/manifest.json",
  "/posters/poster-1.png",
  "/posters/wide-1.png",
];

// ── IndexedDB Helpers for Notification State ──
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getState(key) {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function setState(key, value) {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

// ── IST (UTC+5:30) Date Helper ──
function getIstParts(now = new Date()) {
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000;
  const istDate = new Date(istMs);
  return {
    year: istDate.getUTCFullYear(),
    month: istDate.getUTCMonth(), // 0 = Jan
    day: istDate.getUTCDate(),
  };
}

function isNewYearsDayIST(now = new Date()) {
  const { month, day } = getIstParts(now);
  return month === 0 && day === 1;
}

async function maybeNotifyNewYear() {
  if (!isNewYearsDayIST()) return;

  const { year } = getIstParts();
  const enabled = await getState("enabled");
  const seenYear = await getState("seenYear");

  if (!enabled) return;
  if (Number(seenYear) === year) return;

  await self.registration.showNotification(`Happy New Year ${year}! 🎉`, {
    body: `Naya saal ${year} aa gaya hai! Apna celebration aur special wish dekhne ke liye tap karein.`,
    tag: `hny-${year}-reminder`,
    renotify: true,
    requireInteraction: true,
    vibrate: [200, 100, 200, 100, 300],
    data: { url: "/" },
  });
}

// ── Install: Precache Offline Page & Core Assets Safely ──
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => {})
        )
      )
    )
  );
});

// ── Activate: Clean Old Caches & Claim Clients Immediately ──
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== STATIC_CACHE && k !== PAGE_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ── Fetch Strategy: Fast Cache-First for Assets, Network-First + /offline for Pages ──
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache dynamic API routes (like /api/og)
  if (url.pathname.startsWith("/api/")) return;

  // 1. Page navigations -> Network-first (fresh content), fallback to cache -> /offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(PAGE_CACHE).then((cache) => {
              cache.put(request, clone).catch(() => {});
            });
          }
          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match(request);
          if (cachedPage) return cachedPage;
          const offlineFallback = await caches.match(OFFLINE_URL);
          if (offlineFallback) return offlineFallback;
          return new Response("Offline — please check your internet connection.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        })
    );
    return;
  }

  // 2. Static assets (JS/CSS chunks, posters, audio, icons, fonts) -> Cache-First for max speed
  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/posters/") ||
    url.pathname.startsWith("/audio/") ||
    url.pathname.startsWith("/icons/") ||
    /\.(?:png|jpg|jpeg|webp|svg|ico|woff2?|css|js|mp3)$/i.test(url.pathname);

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          // Silently update cache in background (stale-while-revalidate)
          fetch(request)
            .then((fresh) => {
              if (fresh && fresh.ok) {
                caches.open(STATIC_CACHE).then((cache) => {
                  cache.put(request, fresh).catch(() => {});
                });
              }
            })
            .catch(() => {});
          return cached;
        }

        return fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const clone = response.clone();
              caches.open(STATIC_CACHE).then((cache) => {
                cache.put(request, clone).catch(() => {});
              });
            }
            return response;
          })
          .catch(() => new Response("", { status: 504 }));
      })
    );
  }
});

// ── Messages from the Website ──
self.addEventListener("message", (event) => {
  const msg = event.data || {};
  if (msg.type === "SET_ENABLED") {
    event.waitUntil(setState("enabled", Boolean(msg.value)));
  }
  if (msg.type === "MARK_SEEN") {
    event.waitUntil(setState("seenYear", Number(msg.year)));
  }
  if (msg.type === "CHECK_NEW_YEAR") {
    event.waitUntil(maybeNotifyNewYear());
  }
});

// ── Browser Periodic Background Sync (Android Chrome PWA) ──
self.addEventListener("periodicsync", (event) => {
  if (event.tag === "hny-daily-check") {
    event.waitUntil(maybeNotifyNewYear());
  }
});

// ── Notification Click Handler ──
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const { year } = getIstParts();

  event.waitUntil(
    (async () => {
      await setState("seenYear", year);
      const clientList = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const client of clientList) {
        if ("focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(event.notification.data?.url || "/");
      }
    })()
  );
});
