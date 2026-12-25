---
title: Checking that progress can't be lost
summary: Runs the game in a real browser with saves made by old versions, deliberately damaged saves, a crashing frame, and no or slow internet, and checks that nothing a player has earned is lost and the game keeps running.
---
@@ ^
**Usage**: `node tools/save-check.js`. It needs Playwright and Chrome, like [[tools/smoke.js]], and runs on every push. The old saves are in `tools/saves/`, one per version, each written by **that version of the game** (taken from the repository's history), so they're the real thing. When the save format or a big system changes, a new one should be added.

@@ "const HOOKED ="
Like the smoke test, a line is added to the built game so the test can reach inside it (`__ev`). A small **web server** serves it from `/game/`, because service workers need a real web address; `delay` makes the server slow to answer, to play the part of a bad connection.

@@ "const open = async"
**`open(store, sw)`**: a fresh browser with the given saves already in storage, and helpers to run code in the game, press a button, and read the saves and the error log.

@@ "for (const f of files) {"
**Old saves**: each is continued from the title screen. The gold, items, day, kills and heroes must match the file, HP must make sense, levels must be unchanged (except saves from before v3.161, which are re-levelled on purpose), nothing may be logged, and saving and loading again must give the same game.

@@ "Damaged saves');"
**Damaged saves**: cut short, not a save at all, heroes missing, and one that looks fine but breaks part-way through loading. Each must go back to the newest readable copy, say so, and keep the damaged one. With no copy to go back to, the half-loaded game must never be saved over the original.

@@ "Copies and slots');"
**Copies and slots**: when each copy is made, that saving over another slot or clearing one takes its copies with it, and that a full storage gives up the copies rather than the save.

@@ "Errors while playing');"
**Errors while playing**: an error is thrown inside the drawing (with the canvas left clipped and faded), inside the update, and in a frame job on every frame. The clock must keep running, the picture must come back, and the error must be in the log.

@@ "Offline and slow connections');"
**The service worker** ([[sw.js]]): an update keeps the fonts and other apps' caches; opening the compendium doesn't replace the saved game; a stalled connection opens the saved copy; it opens with no connection; and the update button leaves other apps alone. The chess review (v3.283) must say so politely when it has no engine and no connection, work once there is one, work offline from then on, and keep its engine through an update.
