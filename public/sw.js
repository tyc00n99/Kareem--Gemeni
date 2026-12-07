const AMINA_CACHE = "kareem-amina-audio-v1";
const WUDU_VIDEO_CACHE = "kareem-wudu-videos-v1";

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
  if (event.request.method !== "GET" || event.request.headers.has("range")) {
    return;
  }
  const url = new URL(event.request.url);
  let cacheName = null;
  if (url.pathname.startsWith("/audio/amina/")) {
    cacheName = AMINA_CACHE;
  } else if (url.pathname.startsWith("/videos/wudu/")) {
    cacheName = WUDU_VIDEO_CACHE;
  }
  if (!cacheName) {
    return;
  }
  event.respondWith(
    caches.open(cacheName).then(async (cache) => {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response && response.status === 200) {
        cache.put(event.request, response.clone());
      }
      return response;
    })
  );
});
