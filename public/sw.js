// Menyimpan game di perangkat, jadi bisa dibuka lagi tanpa koneksi.
// Nomor versinya datang dari alamat pendaftaran (sw.js?v=...); versi lama dihapus sendiri.
const CACHE = `sendal-${new URL(location.href).searchParams.get('v') ?? '0'}`;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // Situs lain di alamat yang sama punya simpanannya sendiri: yang dihapus cuma milik game ini.
    for (const key of await caches.keys()) if (key.startsWith('sendal-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || request.headers.has('range')) return;
  // Isi folder assets punya nama unik tiap versi, jadi aman diambil dari simpanan dulu. Sisanya dicek ke situs dulu.
  const fixed = url.pathname.includes('/assets/');
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(request, { ignoreSearch: !fixed });
    if (fixed && hit) return hit;
    try {
      const res = await fetch(request);
      if (res.ok) e.waitUntil(cache.put(request, res.clone()));
      return res;
    } catch (err) {
      if (hit) return hit;
      throw err;
    }
  })());
});
