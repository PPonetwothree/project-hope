// Generated at build time. Static files only — nothing the player writes is ever cached or sent.
const CACHE = 'project-hope-mxcg4qot';
const FILES = ["./","./assets/GameRoot-BDwVfurf.js","./assets/index-BhAv7_Xz.css","./assets/index-D8tS2DbO.js","./assets/README.md","./config/support-resources.json","./icon.svg","./index.html","./locales/en.json","./manifest.webmanifest"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('project-hope-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    // ignoreVary: these are our own static files, and a Vary header must never cause an offline miss.
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html', { ignoreVary: true }) : Response.error()));
    })
  );
});
