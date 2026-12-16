/*
 * sw.js: offline support.
 * After the first visit with internet, the app, the hand-tracking library
 * and the models are kept on the device, so later lessons work offline.
 * When you change any file, raise the VERSION number so devices update.
 */
const VERSION = 'psl-lab-v2.0.0';
const APP_FILES = [
  './', 'index.html', 'app.js', 'core.js', 'packs/psl.js',
  'manifest.webmanifest', 'icon.svg'
];
// Large files from other sites that are saved after the first download.
const REMOTE_HOSTS = ['cdn.jsdelivr.net', 'storage.googleapis.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(c => c.addAll(APP_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Videos are skipped: browsers fetch them in pieces, which caching handles badly.
  if (req.headers.has('range')) return;

  // Library, models and fonts: use the saved copy first.
  if (REMOTE_HOSTS.includes(url.hostname)) {
    event.respondWith(
      caches.open(VERSION).then(async cache => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // The app's own files: try the network for the newest copy, fall back to the saved one.
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok && res.status === 200) caches.open(VERSION).then(c => c.put(req, res.clone()));
          return res;
        })
        .catch(() => caches.match(req).then(hit => hit || caches.match('index.html')))
    );
  }
});
