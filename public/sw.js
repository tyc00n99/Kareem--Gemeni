const AMINA_CACHE = "kareem-amina-audio-v1";
const VIDEO_CACHE = "kareem-section-videos-v2";
const IMAGE_CACHE = "kareem-section-images-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(AMINA_CACHE)
      .then((cache) => cache.add("/audio/amina/manifest.json").catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k === "kareem-wudu-videos-v1")
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || event.request.headers.has("range")) {
    return;
  }
  const url = new URL(event.request.url);
  let cacheName = null;
  if (url.pathname.startsWith("/audio/amina/")) {
    cacheName = AMINA_CACHE;
  } else if (url.pathname.startsWith("/videos/")) {
    cacheName = VIDEO_CACHE;
  } else if (url.pathname.startsWith("/images/")) {
    cacheName = IMAGE_CACHE;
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
