---
title: Stop and Reel in, under the boat
summary: Two on-screen buttons while fishing, placed right under the boat: Stop fishing, and Reel in, which pulls the lure straight back.
shots: fishing
---
In the touch view the command list is hidden, so fishing needs its own buttons. These two float on the stage just under the boat.

@@ fishReelIn
**`fishReelIn()`**: pull the lure straight back to the rod, without fighting anything. It does nothing while you're aiming, fighting, hauling treasure or landing a catch. Any fish that were interested go back to swimming (briefly shy).

@@ "const fishBox ="
The two buttons are created once and added to the stage. They react on `pointerdown` (faster than waiting for a click on a phone) and stop the press from also reaching the water underneath (which would cast).

@@ "let fishPos = ''"
**`syncFishBtns()`** keeps the buttons under the boat however the canvas is scaled: it converts the boat's game position (226, 52) into page pixels from the canvas's on-screen size, and only moves the box when that position changes. Reel in is disabled when it wouldn't do anything. It runs every 150 ms (`every`, on the main loop's clock) and whenever the window is resized.
