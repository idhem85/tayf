// TAYF — Service Worker
// Cache-first for static assets, network-first for navigation

const CACHE_NAME = 'tayf-v1';
const STATIC_ASSETS = [
  '/',
  '/offline.html',
  '/manifest.json',
  '/icons/icon-48.svg',
  '/icons/icon-72.svg',
  '/icons/icon-96.svg',
  '/icons/icon-128.svg',
  '/icons/icon-192.svg',
  '/icons/icon-384.svg',
  '/icons/icon-512.svg',
  '/icons/icon-192-maskable.svg',
  '/icons/icon-512-maskable.svg',
];

// Install: pre-cache critical assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Is this request for an HTML page?
function isNavigation(req) {
  return req.mode === 'navigate' ||
    (req.method === 'GET' && req.headers.get('accept')?.includes('text/html'));
}

// Fetch: network-first for HTML, cache-first for everything else
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and cross-origin requests
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (isNavigation(request)) {
    // Network-first for HTML pages
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() =>
          caches.match('/offline.html').then((r) => r || new Response('Offline', { status: 503 }))
        )
    );
    return;
  }

  // Cache-first for static assets (JS, CSS, images, icons)
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        // Refresh cache in background (stale-while-revalidate)
        fetch(request).then((response) => {
          if (response.ok) {
            caches.open(CACHE_NAME).then((cache) => cache.put(request, response));
          }
        }).catch(() => {});
        return cached;
      }

      // Not cached — fetch from network
      return fetch(request).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      }).catch(() => {
        // Network failed and not cached — return offline icon as placeholder
        return caches.match('/icons/icon-192.svg')
          .then((fallback) => fallback || new Response('', { status: 408 }));
      });
    })
  );
});
