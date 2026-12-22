/* ÉduNexa — cache léger des ressources statiques uniquement.
 * Les réponses API, les pages HTML et les données personnelles ne sont jamais mises en cache.
 * Incrémenter CACHE_VERSION à chaque livraison qui modifie des ressources statiques.
 */
const CACHE_VERSION = 'edunexa-static-v7';
const STATIC_CACHE = `${CACHE_VERSION}`;
const STATIC_EXTENSIONS = /\.(?:css|js|webp|png|jpe?g|svg|ico|woff2?)$/i;

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('edunexa-static-') && key !== STATIC_CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/') || !STATIC_EXTENSIONS.test(url.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(STATIC_CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') await cache.put(request, response.clone());
      return response;
    } catch (error) {
      if (cached) return cached;
      throw error;
    }
  })());
});
