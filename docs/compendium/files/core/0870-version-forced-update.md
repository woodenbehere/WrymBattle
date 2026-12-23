---
title: The version button, forced updates, and starting the game
summary: The version shown in the footer, tap-twice-to-update (unregistering the game's service worker and clearing its caches), and the two lines that start the game.
---
The version button at the bottom of the screen shows which version is running, and tapping it twice forces an update. This file is also where the game actually **starts**.

@@ ^
`APP_VERSION` is read from the version button's label in the page (`v3.255` → `3.255`): the footer is the one place the version is written, so the script never disagrees with it.

@@ "verBtn.onclick = async () => {"
**Tap twice to update.** The first tap arms the button ("Tap again to update") for 3.5 seconds. The second:

1. Unregisters the game's **service worker** (the background script that keeps the game offline; see `sw.js`), noting whether there was one.
2. Deletes the game's **caches** (names starting `ember-wyrm-v`; the fonts are kept). Every app on the same web address shares one cache storage and one list of service workers, so until v3.268 this step also switched off the offline copies of the others.
3. Reloads. With a service worker gone, a plain reload might still be served from the browser's own cache, so the address gets a throwaway `?u=<time>` parameter to force a fresh download.

Errors are logged but don't stop the update.

@@ "buildWorld();"
**The game starts here.** `buildWorld()` works out the land; `newGame()` sets up a fresh game behind the title screen, so there's something to stand on; `syncAuto()` shows whether auto battle is on. **Continue** on the title loads the save.

Until v3.269 this also tried to load the save here. Many of the game's files hadn't run yet, so it usually failed part way, and the title screen's Continue loaded it again anyway: slower to start, for nothing.

If the page was opened with the `?u=` parameter from a forced update, it's removed from the address (`history.replaceState`, so it doesn't stay in the bookmark) and you're told which version is now running.
