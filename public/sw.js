const AMINA_CACHE = "kareem-amina-audio-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(AMINA_CACHE)
      .then((cache) => cache.add("/audio/amina/manifest.json").catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || !url.pathname.startsWith("/audio/amina/")) {
    return;
  }
  event.respondWith(
    caches.open(AMINA_CACHE).then(async (cache) => {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response && response.ok) {
        cache.put(event.request, response.clone());
      }
      return response;
    })
  );
});
