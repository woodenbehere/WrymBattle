---
title: More checks for wiped textures
summary: Repaint lost textures after a chess or volleyball game, when a canvas reports its contents restored, and every three seconds.
---
Version 3.166.1 found textures can also be wiped while the app is open, under memory pressure from a long chess game for example. This adds more moments to run `repaintLost()` from [[core/1310-phones-can-throw-away-big-off-screen-ca.js]].

@@ ^
**After a minigame.** The chess and volleyball end functions (`chEnd`, `vbEnd`) are hooked to check 50 ms and 600 ms after the game closes.

@@ "for (const c of [ctex, tex, tex2, worldMini])"
**When a canvas is restored.** Browsers that throw away a canvas's memory can fire a `contextrestored` event when it's usable again (empty); each big texture listens for it.

@@ "every("
**Every three seconds** (a timer on the main loop's clock, `every`), unless the app is hidden or a chess or volleyball game is running, the one-pixel check runs anyway. It costs very little: four one-pixel reads.
