// Offline: ambil versi baru dari jaringan dulu, pakai simpanan kalau tidak ada sinyal.
const C = 'racik-1', F = ['./', 'css/app.css', 'js/data.js', 'js/knowledge.js', 'js/duel.js', 'js/natural.js', 'js/wiki.js', 'js/sprites.js', 'js/stats.js', 'js/engine.js', 'js/app.js', 'manifest.webmanifest', 'assets/icon-180.png', 'assets/heroes.jpg', 'assets/items.jpg'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
