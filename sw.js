const CACHE_NAME = 'sonkupik-asisten-eq-lapangan-v1';
// Dist-only public build policy: publish compiled assets, not the source project.
const CORE_ASSETS = [
  './',
  './index.html',
  './sonkupik-calibration.json',
  './manifest.webmanifest',
  './favicon.ico',
  './icons/skp-icon-16.png',
  './icons/skp-icon-32.png',
  './icons/skp-icon-64.png',
  './icons/skp-icon-180.png',
  './icons/skp-icon-192.png',
  './icons/skp-icon-512.png',
  './icons/skp-icon-1024.png',
  './icons/skp-maskable-192.png',
  './icons/skp-maskable-512.png',
  './icons/skp-maskable-1024.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.pathname.endsWith('/manifest.webmanifest')) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }));
    return;
  }

  event.respondWith(
    fetch(event.request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
      }
      return response;
    }).catch(() => caches.match(event.request))
  );
});
