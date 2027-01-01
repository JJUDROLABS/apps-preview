/* CareLog service worker — offline-first app shell (scoped to /carelog/) */
const CACHE = 'carelog-v1.4.2';
const CACHE_PREFIX = 'carelog-';
const SCOPE = new URL('./', self.location.href).pathname; /* /apps-preview/carelog/ (or /carelog/ in the packaged app) */
const ASSETS = [
  './', './index.html', './style.css', './config.js', './core.js', './billing-bridge.js', './benefits-data.js', './events-data.js', './housead.js', './app.js', './manifest.webmanifest',
  './locales/ko.js', './locales/en.js', './locales/ja.js', './locales/zh-CN.js', './locales/zh-TW.js',
  './locales/es.js', './locales/de.js', './locales/fr.js', './locales/pt.js', './locales/vi.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    /* only clean CareLog's own caches — never another app's cache on the shared github.io origin */
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;   /* never cache other origins */
  if (url.pathname.indexOf(SCOPE) !== 0) return; /* leave every other app / hub path untouched */
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((resp) => {
        const copy = resp.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        return resp;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
