const CACHE_NAME = "photobox-offline-v11"; // Ganti v1 ke v2 agar cache lama ter-refresh
const ASSETS = [
  "./",
  "./index.html",
  "./event.html",
  "./galeri.html",
  "./logo.png",
  "./manifest.json",
  "./rekap.html",
  "./frames/Frame_NF_1.png",
  "./frames/Frame_NF_2.png",
  "./frames/Frame_NF_3.png",
  "./frames/Frame_NF_4.png",
  "./frames/Frame_NF_5.png",
  "./frames/Frame_NF_4R_1.png",
  "./frames/Frame_NF_4R_2.png",
  "./frames/Frame_NF_4R_3.png",
  "https://cloudflare.com",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("fetch", (e) => {
  // Jangan cache request upload ke Cloudinary
  if (e.request.url.includes("cloudinary.com")) return;

  e.respondWith(
    caches.match(e.request).then((response) => response || fetch(e.request)),
  );
});
