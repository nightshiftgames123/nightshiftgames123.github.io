// A minimal service worker so the game can be added to the home screen as an app.
// It passes every request straight to the network and keeps no cache, so updates always arrive.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
