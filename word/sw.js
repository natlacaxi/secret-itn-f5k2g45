/* TalcoWord — service worker (v5) : toujours chercher la page fraîche, cache en secours hors ligne */
const CACHE = 'talcoword-v5';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './favicon.ico',
  './icon.svg', './icon-192.png', './icon-512.png', './maskable-192.png', './maskable-512.png', './apple-touch-icon.png'
];

self.addEventListener('install', e => {
  // un fichier manquant ne doit jamais bloquer l'installation (sinon l'ancienne version resterait active)
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(ASSETS.map(a => c.add(new Request(a, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (!e.data) return;
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
  if (e.data === 'CLEAR') e.waitUntil(caches.keys().then(k => Promise.all(k.map(x => caches.delete(x)))));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // API LanguageTool, CDN Whisper… : jamais interceptés

  // Page : réseau d'abord, en contournant le cache HTTP du navigateur / de GitHub Pages
  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html')) {
    e.respondWith(
      fetch(new Request(req.url, { cache: 'reload' }))
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Ressources : rapides depuis le cache, revalidées en arrière-plan
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(new Request(req.url, { cache: 'no-cache' }))
        .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
        .catch(() => hit);
      return hit || net;
    })
  );
});
