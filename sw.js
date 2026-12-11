// FieldArbor: offline cache for the launcher and every tool. Network first, falls back to the cached copy when there's no signal.
const CACHE = 'fieldarbor-v7';
const PAGES = ['./', './index.html', './ArborField.html', './ArborLean.html', './ArborTally.html', './Survey.html', './TreeRisk.html', './camera.js', './help.js', './theme.css'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PAGES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // Only cache the app pages, fonts and the PDF / ZIP libraries; maps and address lookups always go to the network
  if (u.origin !== location.origin && !/(cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)$/.test(u.hostname)) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      if (r.ok || r.type === 'opaque') caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
