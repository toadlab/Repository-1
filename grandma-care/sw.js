// Offline cache so the app opens with no signal.
const CACHE = "grandma-care-v1";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("grandma-care-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
// Network first, cache as fallback, so updates show up when online.
self.addEventListener("fetch", e => {
  // Only the app's own files, the Firebase library and the font. Never the live data connection.
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || !(u.origin === location.origin || /^(www|fonts)\.gstatic\.com$|^fonts\.googleapis\.com$/.test(u.hostname))) return;
  const key = e.request.mode === "navigate" ? "./index.html" : e.request;
  e.respondWith(
    fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return r; })
      .catch(() => caches.match(key).then(r => r || caches.match("./index.html")))
  );
});
