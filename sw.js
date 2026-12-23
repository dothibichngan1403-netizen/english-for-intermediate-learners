const CACHE_NAME = "efil-b1b2-cache-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./data-lessons.js",
  "./data-studio.js",
  "./app.js",
  "./manifest.json",
  "./h3.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-64.png",
  "./icons/qr-app.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  const isGoogleFont =
    reqUrl.hostname === "fonts.googleapis.com" ||
    reqUrl.hostname === "fonts.gstatic.com";

  if (isGoogleFont) {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache =>
        cache.match(event.request).then(cached => {
          const networkFetch = fetch(event.request)
            .then(resp => {
              if (resp && (resp.status === 200 || resp.type === "opaque")) {
                cache.put(event.request, resp.clone());
              }
              return resp;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      )
    );
    return;
  }

  // Only cache same-origin requests
  if (reqUrl.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      return (
        cached ||
        fetch(event.request)
          .then(resp => {
            if (resp && resp.status === 200 && resp.type === "basic") {
              const clone = resp.clone();
              caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
            }
            return resp;
          })
          .catch(() => caches.match("./index.html"))
      );
    })
  );
});
