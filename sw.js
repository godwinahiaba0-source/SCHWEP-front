const CACHE_NAME = 'schwep-cache-v3';
const CORE_ASSETS = [
  'login.html',
  'me.html',
  'home.html',
  'device.html',
  'invite.html',
  'profit.html',
  'recharge.html',
  'withdraw.html',
  'raffle.html',
  'about.html',
  'change passwd.html',
  'fund passwd.html',
  'config.js',
  'toast.js',
  'whatsapp-assistive.js',
  'manifest.json',
  'sch12.jpg',
  'wrec.html',
  'recrec.html',
  'accounting.html',
  'bankcard.html'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await Promise.all(
        CORE_ASSETS.map(async url => {
          try {
            const encodedUrl = encodeURI(url);
            const response = await fetch(encodedUrl, { cache: 'no-store' });
            if (response.ok) {
              await cache.put(encodedUrl, response.clone());
              if (encodedUrl !== url) {
                await cache.put(url, response);
              }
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

self.addEventListener('fetch', event => {
  const { request } = event;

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
          return (await caches.match('home.html')) || caches.match('login.html');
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
        event.waitUntil(networkFetch);
        return cachedResponse;
      }

      const fresh = await networkFetch;
      return fresh || new Response('', { status: 504, statusText: 'Gateway Timeout' });
    })
  );
});