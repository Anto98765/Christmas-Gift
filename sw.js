/* =====================================================
   SERVICE WORKER: makes the gift work 100% offline
   ===================================================== */

// IMPORTANT: after you edit ANY file, change v1 to v2 (then v3 ...),
// otherwise phones keep showing the old saved copy.
const CACHE_NAME = "christmas-gift-v5";

// Every file the app needs. Add new files to this list.
const FILES = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "manifest.json",
  "images/tree.svg",
  "images/snowglobe.svg",
  "images/santahat.svg",
  "images/scarf.svg",
  "images/sweater.svg",
  "images/icon-180.png",
  "images/icon-192.png",
  "images/icon-512.png",
  "fonts/christmas.woff2",
  "fonts/nunito-400.woff2",
  "fonts/nunito-800.woff2",
  "fonts/arabic.woff2"
];

// 1. First visit: download and save all the files
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      const freshFiles = FILES.map(function (file) {
        return new Request(file, { cache: "reload" });
      });
      return cache.addAll(freshFiles);
    })
  );
  self.skipWaiting();
});

// 2. New version: delete the old saved copies of this app
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        if (name.startsWith("christmas-gift-") && name !== CACHE_NAME) {
          return caches.delete(name);
        }
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// 3. Every time: use the saved copy first, the internet only if missing
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") { return; }

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (saved) {
      return saved || fetch(event.request);
    })
  );
});
