/* ShortHook Studio service worker — offline-first app shell (scoped to /shorthook/) */
const CACHE = 'shorthook-v1.1.2';
const CACHE_PREFIX = 'shorthook-';
const SCOPE = new URL('./', self.location.href).pathname; /* /apps-preview/shorthook/ */
const ASSETS = [
  './', './index.html', './style.css', './engine.js', './core.js', './config.js', './billing-bridge.js', './housead.js', './app.js', './manifest.webmanifest',
  './locales/ko.js', './locales/en.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png', './icon.svg'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    /* only clean ShortHook's own caches — never other apps' caches on this origin */
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; /* never cache BYOK API calls */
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
