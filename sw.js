// Eerst internet, anders de bewaarde kopie: zo werkt het spel ook in de tuin zonder wifi.
const NAAM = 'glimmerjacht-1', FILES = ['./', 'index.html', 'stijl.css', 'spel.js', 'wezens.js', 'lib/cv.js', 'lib/aruco.js', 'manifest.json', 'icoon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAAM).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(NAAM).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request)));
});
