const CACHE_NAME = "photobox-offline-v4.1";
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
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)),
        ),
      ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || e.request.url.includes("cloudinary.com")) {
    return;
  }

  // Biar link galeri (?img=...&vid=...&raw=...) tetap cocok dengan ./galeri.html saat offline
  if (e.request.url.includes("galeri.html")) {
    e.respondWith(fetch(e.request).catch(() => caches.match("./galeri.html")));
    return;
  }

  e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request)));
});
