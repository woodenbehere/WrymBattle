---
title: The service worker
summary: The service worker that makes the game a working offline app. It keeps the game's page and icons on the device, caches the fonts the first time they load, always tries the network first for the page itself (so updates arrive), and throws away the old cache when a new version installs.
---
@@ ^
A **service worker** is a script the browser runs **separately from the page**, in the background. Once installed, it sits between the page and the network: every request the page makes (for the page itself, its images, its fonts) passes through it, and it can answer from its own **cache** instead. That's what lets a Progressive Web App open with no connection at all.

@@ "const VERSION ="
**`VERSION`**: the cache's name, which is the game's version. It's bumped with every release (the release steps do it), and that is what makes the browser notice a new service worker: browsers compare the service worker file byte for byte, and any change means an update. **`FONTS`** is a second cache that stays from version to version, and **`WAIT`** is how long a slow connection gets. **`ENGINE`** (v3.283) is a third cache, for the chess engine and its list of openings: 2 MB that hardly ever change, so they aren't downloaded again with each release. If they do change, raise its number.

@@ "const SHELL = ["
**`SHELL`**: the files the game needs to start: the page (both `./` and `./index.html`, since either can be asked for), the app manifest and the icons. Everything else (the whole game) is inside `index.html`, so this short list is the entire app. `isFont` recognises Google Fonts' addresses, and `HOME` is the game's own folder on the site.

@@ "self.addEventListener('install'"
**Installing**: opens the new version's cache and downloads every shell file into it. Each is fetched with `cache: 'reload'`, which skips the browser's ordinary HTTP cache, so an old copy can't sneak into the new version's cache. `waitUntil` tells the browser installation isn't done until that finishes. **`skipWaiting()`**: normally a new service worker waits until every tab using the old one is closed; this makes it take over straight away.

@@ "async function tidy()"
**`tidy()`** clears away the game's older versions. **Only names starting `ember-wyrm-v` are touched**: every app on the same web address shares one cache storage, and until v3.268 this deleted *everything* that wasn't the current version, including other apps' offline copies. Fonts that an older version kept in its own cache are moved to the shared one first, so an update never loses them. An older engine cache goes too.

@@ "self.addEventListener('activate'"
**Activating** tidies up, then **`clients.claim()`** takes control of pages that are already open.

@@ "async function openPage(e)"
**Opening the page: network first, with a time limit.** The page is fetched fresh (`cache: 'no-cache'` makes the browser check with the server) and a good answer is saved for next time. It's a **race** between that and a 3-second timer that gives the saved copy: online you get the newest game, and on a stalled connection you're playing in about three seconds instead of staring at a blank screen. The download carries on in the background (`waitUntil`) and is there the next time. With no connection, or an error from the server, the saved copy is used at once.

@@ "self.addEventListener('fetch'"
**Every request** (only `GET`s; anything else goes straight to the network):

@@ "if (isFont(url)) {"
- **Google Fonts**: **cache first**. If it's cached, that's returned; if not, it's fetched, a copy is stored, and it's returned (`res.clone()`, since a response's body can only be read once and one copy goes to the cache, one to the page). Offline with nothing cached, an empty response, so the page just uses its fallback fonts.

@@ "if (url.origin !== location.origin) return;"
- **Other websites**: left alone (the service worker doesn't answer, so the browser handles it normally).

@@ "if (req.mode === 'navigate')"
- **Opening a page**: only the game's own goes through `openPage`. The code compendium is in a folder inside the game's, and before v3.268 opening it for the first time saved *it* as the game's page, so the game would have opened the compendium when offline.
- **The chess engine** (anything in `engine/`): from its own cache if it's there, otherwise fetched and kept. It isn't in `SHELL`, so someone who never plays chess never downloads it.

@@ "e.respondWith(caches.open(VERSION)"
- **Anything else from this site** (icons, the manifest): **cache first**, then the network.

These are the three standard caching strategies (cache first, network first, and network only), each used where it fits. [[tools/save-check.js]] tests all of this in a real browser.
