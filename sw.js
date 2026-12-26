// Drakes of Dusk and Dawn service worker: precaches the game shell, caches Google Fonts on first use.
const VERSION = 'ember-wyrm-v3.285';
const FONTS = 'ember-wyrm-fonts'; // kept from version to version
const ENGINE = 'ember-wyrm-engine-1'; // the chess engine and opening list: kept until this number goes up (see engine/README.md)
const WAIT = 3000; // how long to wait for the network before opening the saved copy
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png'
];
const isFont = url => url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
const HOME = new URL('./', self.location).pathname;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

// Clear away this game's older versions. Every app on this site shares one cache storage, so only names that start
// with ember-wyrm-v are touched. Fonts an older version kept in its own cache are moved to the shared one first.
async function tidy() {
  const old = (await caches.keys()).filter(k => k.startsWith('ember-wyrm-v') && k !== VERSION);
  const fonts = await caches.open(FONTS);
  for (const k of old) {
    const c = await caches.open(k);
    for (const req of await c.keys()) if (isFont(new URL(req.url))) await fonts.put(req, await c.match(req));
    await caches.delete(k);
  }
  for (const k of await caches.keys()) if (k.startsWith('ember-wyrm-engine-') && k !== ENGINE) await caches.delete(k);
}
self.addEventListener('activate', e => {
  e.waitUntil(tidy().catch(() => {}).then(() => self.clients.claim()));
});

// The page: network first so updates show up; the saved copy when offline, or when the network takes too long
// (the download carries on and is saved for next time).
async function openPage(e) {
  const cache = await caches.open(VERSION);
  const net = fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then(async res => {
    if (res.ok) await cache.put('./index.html', res.clone());
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  const saved = await cache.match('./index.html');
  if (!saved) return net;
  const late = new Promise(ok => setTimeout(ok, WAIT, saved));
  return Promise.race([net.then(res => (res.ok ? res : saved), () => saved), late]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Fonts: cache first, fill on first online load.
  if (isFont(url)) {
    e.respondWith(
      caches.open(FONTS).then(async c => {
        const hit = await c.match(req);
        if (hit) return hit;
        try {
          const res = await fetch(req);
          if (res.ok || res.type === 'opaque') c.put(req, res.clone());
          return res;
        } catch { return new Response('', { status: 504 }); }
      })
    );
    return;
  }

  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    // only the game's own page: the code compendium next door has its own service worker
    if (url.pathname === HOME || url.pathname === HOME + 'index.html') e.respondWith(openPage(e));
    return;
  }

  // The chess engine: fetched the first time chess is played, then always from here.
  if (url.pathname.startsWith(HOME + 'engine/')) {
    e.respondWith(
      caches.open(ENGINE).then(async c => {
        const hit = await c.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.status === 200) await c.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // Everything else from this site: cache first.
  e.respondWith(caches.open(VERSION).then(c => c.match(req)).then(hit => hit || fetch(req)));
});
