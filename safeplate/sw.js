// SafePlate. Copyright (c) 2026 Nightshift Games (Night Shift Studio). All rights reserved. See LICENSE.txt.
// Offline cache for SafePlate. Bump VERSION whenever any cached file changes.
const VERSION = 'safeplate-v33';
const ASSETS = ['./', './index.html', './photos.js', './recipes-more.js', './planner.js', './manifest.webmanifest', './sp-icon-180.png', './sp-icon-192.png', './sp-icon-512.png', './sp-icon-maskable-512.png', './sp-favicon-32.png', './studio-logo.jpg', './studio-logo.mp4', './tour/dish-1.jpg', './tour/dish-2.jpg', './tour/dish-3.jpg', './tour/dish-4.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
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
  // Network first so updates land promptly, cache as the offline fallback.
  e.respondWith(
    fetch(req)
      .then((res) => {
        // Only whole, successful answers can be cached (video is fetched in parts, which cannot).
        if (res.status === 200) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
