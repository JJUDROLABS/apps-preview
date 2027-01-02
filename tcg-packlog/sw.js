/* TCG PackLog Pro service worker — offline app shell (scoped to /tcg-packlog/)
   Registered from index.html (navigator.serviceWorker.register('./sw.js', {scope:'./'})). */
const CACHE = 'tcg-packlog-v8';
const CACHE_PREFIX = 'tcg-packlog-';
const SCOPE = new URL('./', self.location.href).pathname; /* /apps-preview/tcg-packlog/ (or / in the packaged app) */
const ASSETS = [
  './', './index.html', './config.js', './billing-bridge.js', './housead.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/icon-180.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    /* only clean TCG PackLog's own caches — never another app's cache on the shared github.io origin */
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;   /* never cache other origins (TCGdex API, image CDN …) */
  if (url.pathname.indexOf(SCOPE) !== 0) return; /* leave every other app / hub path untouched */
  // App shell: network-first so updates land, fall back to cache offline.
  if (e.request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname === SCOPE) {
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
