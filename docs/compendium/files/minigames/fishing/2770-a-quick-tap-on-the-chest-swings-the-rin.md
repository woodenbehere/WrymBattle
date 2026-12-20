---
title: Tap the chest, and the ring
summary: A quick tap on a floating chest sends the ring after it; a tap anywhere else sends it back to the fish. And mgDraw, which draws the ring, the catch meter and the chest.
shots: fishing-fight
---
Version 3.229.2 made treasure a choice: tap the chest to swing the ring over and grab it (while your fish's meter drains slowly), then tap anywhere to go back to the fish. This file also holds the drawing for the catch game of [[minigames/fishing/2760-stardew-style-fishing.js]].

@@ ^
**Telling a tap from a hold.** Holding the screen raises the ring, so a tap has to be told apart from a hold: a press is remembered, and on release it only counts as a tap if it lasted under 0.26 s and moved less than 10 pixels. Both listeners use the capture phase so they see the touch before anything else.

A tap is converted to game coordinates. If it's on a chest (within 14 pixels) and the ring isn't already chasing it, the ring's target becomes the chest. Otherwise, if the ring was on a chest, it goes back to the fish. Each switch ticks.

@@ mgDraw
**`mgDraw(F)`: the ring.** Around where the ring is: a faint fill (green inside, red outside), a dark outline, then the ring itself: green with the fish inside, flashing red when it's outside, gold while chasing a chest.

**The catch meter** is an arc around the ring, starting from the top and going clockwise as far as the meter is full (`−π/2` to `−π/2 + 2π × progress`), red under a third, yellow under two thirds, green above. Four small dots orbit the ring.

@@ mgDraw / const T = M.tr;
**A floating chest**: a pale bubble around a small brown chest with a gold band and a twinkle, its own progress arc in gold, and a bouncing gold arrow above it while the ring isn't on it.

**Hints** along the bottom: when a chest first appears, "A CHEST! TAP IT TO SWING THE RING OVER" (or, while chasing it, "TAP ANYWHERE TO GO BACK TO THE FISH"); in the first three seconds of a fight, "HOLD TO RAISE THE RING · LET GO TO SINK"; and above the ring, "PERFECT" while the catch is still perfect.
