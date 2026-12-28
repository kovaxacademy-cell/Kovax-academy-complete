/* Kovax app: paj yo toujou soti sou entènèt (pou yo ajou). San koneksyon, nou montre yon paj ki di sa. */
const C = 'kovax-1', F = ['/offline.html', '/app-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(F))); self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.registration.navigationPreload && self.registration.navigationPreload.enable()).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate') e.respondWith(Promise.resolve(e.preloadResponse).then((r) => r || fetch(e.request)).catch(() => caches.match('/offline.html')));
  else if (F.includes(new URL(e.request.url).pathname)) e.respondWith(fetch(e.request).catch(() => caches.match(new URL(e.request.url).pathname)));
});
