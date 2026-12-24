// Sans réseau : on prend la version en ligne si elle répond vite, sinon la copie gardée
const CACHE = 'carnet-app';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/model/')) return;
  const key = url.origin + url.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(key);
    const online = fetch(e.request).then(async res => {
      if (res.status === 200) await cache.put(key, res.clone());
      return res;
    });
    if (!saved) return online;
    // réseau faible en forêt : au bout de 3 s on n'attend plus
    const late = new Promise(ok => setTimeout(() => ok(saved), 3000));
    return Promise.race([online.then(r => r.ok ? r : saved, () => saved), late]);
  })());
});
