const CACHE_NAME = "photobox-offline-v8";
const ASSETS = [
  "./",
  "./index.html",
  "./event.html",
  "./galeri.html",
  "./logo.png",
  "./manifest.json",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.url.includes("cloudinary.com")) {
    return;
  }

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  const isHtml =
    req.mode === "navigate" ||
    url.pathname === "/" ||
    url.pathname.endsWith(".html");

  if (isHtml) {
    const fallbackKey = url.pathname.endsWith("galeri.html")
      ? "./galeri.html"
      : url.pathname.endsWith("event.html")
        ? "./event.html"
        : "./index.html";

    e.respondWith(
      fetch(req, { cache: "no-store" })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(fallbackKey, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((r) => r || caches.match(fallbackKey)),
        ),
    );
    return;
  }

  e.respondWith(caches.match(req).then((res) => res || fetch(req)));
});
