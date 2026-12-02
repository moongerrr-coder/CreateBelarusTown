const CACHE = 'belarus-town-v1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'music/OldForest.mp3'];
const OPTIONAL = ["portraits/%D0%90%D0%BB%D1%91%D0%BD%D0%B0%20%D0%9A%D1%83%D1%87%D0%B5%D1%80%D1%83%D0%BA.jpg", "portraits/%D0%97%D0%B8%D0%BD%D0%B0%D0%B8%D0%B4%D0%B0%20%D0%9C%D0%B8%D1%85%D0%B0%D0%B9%D0%BB%D0%BE%D0%B2%D0%BD%D0%B0%20%D0%A2%D1%83%D1%81%D0%BD%D0%BE%D0%BB%D0%BE%D0%B1%D0%BE%D0%B2%D0%B0-%D0%9C%D0%B0%D1%80%D1%87%D0%B5%D0%BD%D0%BA%D0%BE.jpg", "portraits/%D0%98%D0%B3%D1%83%D0%BC%D0%B5%D0%BD%D0%B8%D1%8F%20%D0%95%D0%B2%D0%B4%D0%BE%D0%BA%D0%B8%D1%8F.jpg", "portraits/%D0%9A%D1%81%D0%B5%D0%BD%D0%B8%D1%8F%20%D0%9C%D0%B0%D0%BA%D1%81%D0%B8%D0%BC%D0%BE%D0%B2%D0%BD%D0%B0%20%D0%9F%D0%BE%D0%B3%D0%BE%D1%80%D0%B5%D0%BB%D0%B0%D1%8F.jpg", "portraits/%D0%9A%D1%83%D0%BB%D0%B0%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F%20%D0%A2%D0%B0%D0%BC%D0%B0%D1%80%D0%B0%20%D0%9D%D0%B8%D0%BA%D0%B0%D0%BD%D0%B4%D1%80%D0%BE%D0%B2%D0%BD%D0%B0.jpg", "portraits/%D0%9C%D0%B0%D1%80%D0%B8%D1%8F%20%D0%9A%D0%BE%D0%B2%D0%B0%D0%BB%D0%B5%D0%BD%D0%BA%D0%BE.jpg", "portraits/%D0%9D%D0%B0%D0%B4%D0%B5%D0%B6%D0%B4%D0%B0%20%D0%A1%D0%BE%D0%BB%D0%BE%D0%B4%D0%BA%D0%B0%D1%8F.jpg", "portraits/%D0%9D%D0%B0%D1%82%D0%B0%D0%BB%D1%8C%D1%8F%20%D0%98%D0%B2%D0%B0%D0%BD%D0%BE%D0%B2%D0%BD%D0%B0%20%D0%9A%D0%BE%D1%87%D0%B0%D0%BD%D0%BE%D0%B2%D0%B0.jpg", "portraits/%D0%9D%D0%B8%D0%BD%D0%B5%D0%BB%D1%8C%20%D0%98%D0%B2%D0%B0%D0%BD%D0%BE%D0%B2%D0%BD%D0%B0%20%D0%A1%D1%87%D0%B0%D1%81%D1%82%D0%BD%D0%B0%D1%8F.jpg", "portraits/%D0%A0%D0%BE%D0%B3%D0%BD%D0%B5%D0%B4%D0%B0%20%D0%A0%D0%BE%D0%B3%D0%B2%D0%BE%D0%BB%D0%BE%D0%B4%D0%BE%D0%B2%D0%BD%D0%B0.jpg", "portraits/%D0%A1%D0%B2%D0%B5%D1%82%D0%BB%D0%B0%D0%BD%D0%B0%20%D0%92%D0%BB%D0%B0%D0%B4%D0%B8%D0%BC%D0%B8%D1%80%D0%BE%D0%B2%D0%BD%D0%B0%20%D0%9E%D0%B4%D0%B8%D0%BD%D1%86%D0%BE%D0%B2%D0%B0.jpg", "portraits/%D0%B5%D1%84%D1%80%D0%BE%D1%81%D0%B8%D0%BD%D1%8C%D1%8F%20%D0%BF%D0%BE%D0%BB%D0%BE%D1%86%D0%BA%D0%B0%D1%8F.jpg", "portraits/%D0%BB%D0%B8%D0%BB%D0%B8%D1%8F%20%D0%BA%D0%BE%D1%81%D1%82%D0%B5%D1%86%D0%BA%D0%B0%D1%8F.jpg"];
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    await Promise.all(OPTIONAL.map((u) => c.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => { if (e.request.method === 'GET') e.respondWith(handle(e.request)); });
async function handle(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (!hit) {
    try {
      const res = await fetch(req);
      if (res.ok && res.status === 200 && new URL(req.url).origin === location.origin) cache.put(req, res.clone());
      return res;
    } catch (err) { return (await cache.match('index.html')) || Response.error(); }
  }
  const range = req.headers.get('range');   // iOS Safari просит аудио кусками (Range)
  if (range) {
    const buf = await hit.arrayBuffer();
    const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
    const s = m[1] ? parseInt(m[1], 10) : 0;
    const en = Math.min(m[2] ? parseInt(m[2], 10) : buf.byteLength - 1, buf.byteLength - 1);
    return new Response(buf.slice(s, en + 1), { status: 206, statusText: 'Partial Content', headers: {
      'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': 'bytes ' + s + '-' + en + '/' + buf.byteLength,
      'Content-Length': String(en - s + 1) } });
  }
  return hit;
}
