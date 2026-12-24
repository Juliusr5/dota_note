// Nomor versi diisi oleh tools/release.py. File ini berubah tiap rilis, jadi iPhone tahu ada versi baru.
const V = '7', C = 'racik-' + V;
const F = ['./', 'css/app.css', 'js/version.js', 'js/data.js', 'js/knowledge.js', 'js/duel.js', 'js/natural.js', 'js/wiki.js', 'js/sprites.js', 'js/engine.js', 'js/app.js', 'manifest.webmanifest', 'assets/icon-180.png', 'assets/heroes.jpg', 'assets/items.jpg'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k.startsWith('racik-') && k !== C);
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
  // Halaman yang masih memakai versi lama dimuat ulang. Draft aman karena tersimpan di HP.
  if (old.length) for (const c of await self.clients.matchAll({type: 'window'})) c.navigate(c.url).catch(() => {});
})()));
// Selalu tanya server dulu (lewati simpanan browser); simpanan hanya dipakai saat tidak ada sinyal.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C), key = u.origin + u.pathname;
    // Gambar dan font tidak berubah di dalam satu versi: langsung dari simpanan, tidak menunggu jaringan
    if (/\.(jpg|png|woff2)$/.test(u.pathname)) { const hit = await c.match(key); if (hit) return hit; }
    try {
      const r = await fetch(u.href, {cache: 'no-cache'});
      if (r.ok) c.put(key, r.clone());
      return r;
    } catch (err) { const hit = await c.match(key); if (hit) return hit; throw err; }
  })());
});
