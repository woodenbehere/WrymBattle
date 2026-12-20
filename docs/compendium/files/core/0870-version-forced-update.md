---
title: The version button, forced updates, and starting the game
summary: The version shown in the footer, tap-twice-to-update (unregistering the service worker and clearing caches), and the two lines that start the game.
---
The version button at the bottom of the screen shows which version is running, and tapping it twice forces an update. This file is also where the game actually **starts**.

@@ ^
`APP_VERSION` is read from the version button's label in the page (`v3.255` → `3.255`): the footer is the one place the version is written, so the script never disagrees with it.

@@ "verBtn.onclick = async () => {"
**Tap twice to update.** The first tap arms the button ("Tap again to update") for 3.5 seconds. The second:

1. Unregisters every **service worker** for the page (the background script that keeps the game offline; see `sw.js`), noting whether there was one.
2. Deletes every **cache** the page has stored.
3. Reloads. With a service worker gone, a plain reload might still be served from the browser's own cache, so the address gets a throwaway `?u=<time>` parameter to force a fresh download.

Errors are logged but don't stop the update.

@@ "buildWorld();"
**The game starts here.** `buildWorld()` generates the world map; then `loadGame()` restores the save, and if there isn't one, `newGame()` starts the opening battle. `syncAuto()` shows whether auto battle is on.

If the page was opened with the `?u=` parameter from a forced update, it's removed from the address (`history.replaceState`, so it doesn't stay in the bookmark) and you're told which version is now running.
