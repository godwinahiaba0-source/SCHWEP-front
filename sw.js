const CACHE_NAME = 'schwep-cache-v2';
const CORE_ASSETS = [
  'me.html',
  'home.html',
  'device.html',
  'invite.html',
  'profit.html',
  'recharge.html',
  'withdraw.html',
  'config.js',
  'toast.js',
  'manifest.json',
  'wrec.html',
  'recrec.html',
  'accounting.html',
  'bankcard.html'
];

// Install stage: cache available core files safely without failing the whole SW on one missing file
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await Promise.all(
        CORE_ASSETS.map(async url => {
          try {
            const response = await fetch(url, { cache: 'no-store' });
            if (response.ok) {
              await cache.put(url, response);
            }
          } catch (_) {
            // Skip individual asset if temporarily unavailable
          }
        })
      );
    })
  );
  self.skipWaiting();
});

// Activate stage: clean up old obsolete caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      )
    )
  );
  self.clients.claim();
});

// Fetch stage: Network-first for HTML/navigation, Stale-While-Revalidate for static assets
self.addEventListener('fetch', event => {
  const { request } = event;

  // Only handle same-origin GET requests
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) {
    return;
  }

  const isNavigationOrHtml =
    request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html');

  if (isNavigationOrHtml) {
    event.respondWith(
      fetch(request)
        .then(networkResponse => {
          if (networkResponse && networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return caches.match('home.html');
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(async cachedResponse => {
      const networkFetch = fetch(request)
        .then(networkResponse => {
          if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => null);

      if (cachedResponse) {
        return cachedResponse;
      }

      const fresh = await networkFetch;
      return fresh || new Response('', { status: 504, statusText: 'Gateway Timeout' });
    })
  );
});