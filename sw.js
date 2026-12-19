const CACHE_NAME = "hopstone-offline-v4";
const OFFLINE_PAGE = "offline.html";
const OFFLINE_ASSETS = [
  OFFLINE_PAGE,
  "assets/hammer.png",
  "assets/wififull.png",
  "assets/wifiempty.png",
  "assets/button.png",
  "assets/coralreef.png",
];

async function precacheAssets() {
  const cache = await caches.open(CACHE_NAME);

  await Promise.all(
    OFFLINE_ASSETS.map(async (asset) => {
      const url = new URL(asset, self.registration.scope).href;
      const response = await fetch(url, { cache: "reload" });

      if (!response.ok) {
        throw new Error(`Failed to precache ${url}: ${response.status}`);
      }

      const cleanResponse = response.redirected
        ? new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: response.headers,
          })
        : response;

      await cache.put(url, cleanResponse);
    })
  );
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(precacheAssets());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return cache.match(
          new URL(OFFLINE_PAGE, self.registration.scope).href
        );
      })
    );
    return;
  }

  const url = new URL(event.request.url);
  const matchedAsset = OFFLINE_ASSETS.find(
    (asset) =>
      asset !== OFFLINE_PAGE && url.pathname.endsWith("/" + asset)
  );

  if (url.origin === self.location.origin && matchedAsset) {
    event.respondWith(
      fetch(event.request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return cache.match(
          new URL(matchedAsset, self.registration.scope).href
        );
      })
    );
  }
});