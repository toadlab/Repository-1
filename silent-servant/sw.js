// Offline cache so the app opens with no signal (e.g. at a family gathering).
const CACHE = "silent-servant-v1";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
// Network first, cache as fallback, so updates show up when online.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // ESV text is never stored on the device (Crossway's guidelines), so it bypasses this cache.
  if (new URL(e.request.url).pathname.includes("/esv/")) return;
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});
