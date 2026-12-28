/* Happy New Year Evergreen - Self-Contained Service Worker */

const CACHE_NAME = "hny-evergreen-v1";
const DB_NAME = "hny_notify_db";
const STORE_NAME = "state";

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

function isNewYearsDay(now = new Date()) {
  return now.getMonth() === 0 && now.getDate() === 1;
}

async function maybeNotifyNewYear() {
  const now = new Date();
  if (!isNewYearsDay(now)) return;

  const year = now.getFullYear();
  const enabled = await getState("enabled");
  const seenYear = await getState("seenYear");

  if (!enabled) return;
  if (Number(seenYear) === year) return; // User already viewed site this New Year

  await self.registration.showNotification(`Happy New Year ${year}! 🎉`, {
    body: `Naya saal ${year} aa gaya hai! Apna celebration aur special wish dekhne ke liye tap karein.`,
    tag: `hny-${year}-reminder`,
    renotify: true,
    requireInteraction: true, // Stays pinned until user interacts
    vibrate: [200, 100, 200, 100, 300],
    data: { url: "/" },
  });
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Messages from the website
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

// Browser periodic background sync (supported on Android Chrome PWA)
self.addEventListener("periodicsync", (event) => {
  if (event.tag === "hny-daily-check") {
    event.waitUntil(maybeNotifyNewYear());
  }
});

// When user taps notification -> open site & stop further alerts for this year
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const year = new Date().getFullYear();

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
