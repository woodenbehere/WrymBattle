---
title: The service worker
summary: The service worker that makes the game a working offline app. It keeps the game's page and icons on the device, caches the fonts the first time they load, always tries the network first for the page itself (so updates arrive), and throws away the old cache when a new version installs.
---
@@ ^
A **service worker** is a script the browser runs **separately from the page**, in the background. Once installed, it sits between the page and the network: every request the page makes (for the page itself, its images, its fonts) passes through it, and it can answer from its own **cache** instead. That's what lets a Progressive Web App open with no connection at all.

@@ "const VERSION ="
**`VERSION`**: the cache's name, which is the game's version. It's bumped with every release (the release steps do it), and that is what makes the browser notice a new service worker: browsers compare the service worker file byte for byte, and any change means an update.

@@ "const SHELL = ["
**`SHELL`**: the files the game needs to start: the page (both `./` and `./index.html`, since either can be asked for), the app manifest and the icons. Everything else (the whole game) is inside `index.html`, so this short list is the entire app.

@@ "self.addEventListener('install'"
**Installing**: opens the new version's cache and downloads every shell file into it. Each is fetched with `cache: 'reload'`, which skips the browser's ordinary HTTP cache, so an old copy can't sneak into the new version's cache. `waitUntil` tells the browser installation isn't done until that finishes. **`skipWaiting()`**: normally a new service worker waits until every tab using the old one is closed; this makes it take over straight away.

@@ "self.addEventListener('activate'"
**Activating**: deletes **every cache that isn't this version's**, so old copies of the game don't pile up, then **`clients.claim()`** takes control of pages that are already open.

@@ "self.addEventListener('fetch'"
**Every request** (only `GET`s; anything else goes straight to the network):

@@ "if (url.hostname === 'fonts.googleapis.com'"
- **Google Fonts**: **cache first**. If it's cached, that's returned; if not, it's fetched, a copy is stored, and it's returned (`res.clone()`, since a response's body can only be read once and one copy goes to the cache, one to the page). Offline with nothing cached, an empty response, so the page just uses its fallback fonts.

@@ "if (url.origin !== location.origin) return;"
- **Other websites**: left alone (the service worker doesn't answer, so the browser handles it normally).

@@ "if (req.mode === 'navigate')"
- **Opening the page** (a navigation): **network first**. The page is fetched fresh (`cache: 'no-cache'` makes the browser check with the server), and the copy is saved as `./index.html` in the cache; if the network fails, the cached page is used. Network first for the page is what makes updates arrive: online, you always get the newest game, and the cache is refreshed for next time offline.

@@ "e.respondWith(caches.match(req).then(hit => hit || fetch(req)));"
- **Anything else from this site** (icons, the manifest): **cache first**, then the network.

These are the three standard caching strategies (cache first, network first, and network only), each used where it fits.
