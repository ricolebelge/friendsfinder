// Service worker Friendsfinder : appli disponible hors réseau + cache des tuiles de carte.
const APP_CACHE = 'ff-app-v1';
const TILE_CACHE = 'ff-tiles-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => ![APP_CACHE, TILE_CACHE].includes(k)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Tuiles de carte : cache d'abord, réseau ensuite (et on garde la tuile).
  if (url.hostname === 'tile.openstreetmap.org') {
    e.respondWith((async () => {
      const cache = await caches.open(TILE_CACHE);
      const hit = await cache.match(req.url);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req.url, res.clone());
      return res;
    })());
    return;
  }

  // Fichiers de l'appli : réseau d'abord, cache si pas de réseau.
  if (url.origin === self.location.origin) {
    e.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch (err) {
        const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
        if (hit) return hit;
        throw err;
      }
    })());
  }
});

// Préchargement de la zone du festival, demandé par l'appli au premier lancement.
self.addEventListener('message', (e) => {
  if (!e.data || e.data.type !== 'precache') return;
  e.waitUntil((async () => {
    const cache = await caches.open(TILE_CACHE);
    let count = 0;
    for (const u of e.data.urls) {
      if (await cache.match(u)) { count++; continue; }
      const res = await fetch(u);
      if (res.ok) { await cache.put(u, res); count++; }
    }
    if (e.source) e.source.postMessage({ type: 'precached', count });
  })());
});
