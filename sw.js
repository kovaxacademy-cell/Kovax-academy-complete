/* Kovax app: paj yo toujou soti sou entènèt (pou yo ajou). San koneksyon, nou montre yon paj ki di sa. */
const C = 'kovax-1', F = ['/offline.html', '/app-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(F))); self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.registration.navigationPreload && self.registration.navigationPreload.enable()).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate') e.respondWith(Promise.resolve(e.preloadResponse).then((r) => r || fetch(e.request)).catch(() => caches.match('/offline.html')));
  else if (F.includes(new URL(e.request.url).pathname)) e.respondWith(fetch(e.request).catch(() => caches.match(new URL(e.request.url).pathname)));
});

// Alèt pou admin lan: yon moun antre sou sit la
self.addEventListener('push', (e) => { let m = {}; try { m = e.data.json(); } catch {} e.waitUntil(self.registration.showNotification(m.title || 'Kovax Admin', { body: m.body || '', icon: '/app-admin-192.png', badge: '/app-admin-192.png', tag: m.tag || 'kovax', data: { url: m.url || '/admin' } })); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); const u = new URL(e.notification.data.url, location.origin).href; e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => { const w = L.find((x) => new URL(x.url).pathname.startsWith('/admin')); return w ? w.focus().then((f) => (f || w).navigate(u)).catch(() => self.clients.openWindow(u)) : self.clients.openWindow(u); })); });
