const CACHE_NAME = "hopstone-offline-v1";
const OFFLINE_ASSETS = [
  "offline.html",
  "assets/hammer.png",
  "assets/wififull.png",
  "assets/wifiempty.png",
  "assets/button.png",
  "assets/coralreef.png",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(OFFLINE_ASSETS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("offline.html"))
    );
    return;
  }

  const url = new URL(event.request.url);
  if (
    url.origin === self.location.origin &&
    OFFLINE_ASSETS.some((asset) => url.pathname.endsWith("/" + asset))
  ) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
  }
});