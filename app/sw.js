/* Hadi service worker: after one visit with signal, the app opens with no signal.
   Pages and files from this app are served from the cache and refreshed in the background,
   so a skipper who opens the app offshore gets the last version they loaded. */
const CACHE = 'hadi-app-v2';
const FILES = ['./', 'index.html', 'styles.css', 'data.js', 'map.js', 'app.js', 'logo.jpg', 'dugong.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // fonts and other sites: leave to the browser
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(req, { ignoreSearch: true }).then(hit => {
        const fresh = fetch(req).then(res => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || fresh;
      })
    )
  );
});
