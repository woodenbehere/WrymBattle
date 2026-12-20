---
title: Poker music and keys
summary: The campfire tune plays at the poker table, Escape cashes out, and other keys don't reach the game behind the table.
shots: poker
---
Two small things that keep poker night feeling like its own place. They were split out of the chess clock file in v3.254.2.

@@ ^
While a hand is on (`S.pkOn`), `sndPick` chooses the calm campfire tune; otherwise the usual choice. See [[audio/1830-16-bit-music-and-sound-effects.js]].

@@ "window.addEventListener("
**Keys.** Two listeners on the window in the **capture** phase (the `true` at the end), so they hear a key before anything else does. While the poker table is open (`PK` isn't `null`): Escape presses the Cash-out button (with its "tap again to fold and leave" safety catch), and `stopImmediatePropagation` stops every other key from reaching the game, so the arrow keys don't walk your hero around behind the table. Key releases are stopped too, so nothing sees a release without its press.
