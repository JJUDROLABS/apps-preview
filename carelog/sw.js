/* CareLog service worker — offline-first app shell */
const CACHE = 'carelog-v1.4.0';
const ASSETS = [
  './', './index.html', './style.css', './core.js', './benefits-data.js', './events-data.js', './housead.js', './app.js', './manifest.webmanifest',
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
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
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
