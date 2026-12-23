// Quran Hifz offline cache (cache-first for this site's own files).
// Bump VERSION on every release so phones pick up the new build.
const VERSION = 'qh-v1.9.27-2';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION).then((c) =>
      // Straight from the server, never the browser's own copy of the old build.
      c.addAll(['./', 'index.html', 'qh-boot.js', 'flutter_bootstrap.js', 'main.dart.js', 'manifest.json', 'assets/emoji.ttf']
        .map((u) => new Request(u, { cache: 'reload' })))
        .catch(() => {})
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      const net = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => hit);
      return hit || net; // cached copy first (works offline), refreshed in the background
    })
  );
});
