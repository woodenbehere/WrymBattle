---
title: The pause button
summary: A pause button on the game screen (or the P key) that freezes the clock, movement and every animation, and silences the sound.
---
Version 3.192 added a pause button in the corner of the game screen, beside the magnifier. Pausing freezes everything: the time of day, walking, townsfolk, battles, even flickering flames.

@@ ^
**The button and veil.** `PZG.on` says whether the game is paused. The button shows a pause icon or a play icon (small SVG drawings), and its label for screen readers changes to match. The veil is a dim layer over the game that says PAUSED. Their CSS is added to the page here, so this file is complete on its own.

@@ setPause
**`setPause(on)`**: updates the button and veil, **releases every held key** and the touch steering (so you don't walk off on resume because a key was down when you paused), and **suspends the audio** context, which stops all sound at once; resuming starts it again exactly where it was.

@@ "tPause.addEventListener('pointerdown'"
Tapping the button doesn't also count as a tap on the game behind it (`stopPropagation`). **P** toggles pause, unless you're typing in a text box or the button isn't showing.

@@ "'update',"
**How the freeze works.** The game's `update(dt)` is skipped entirely while paused, and the game's clock `S.t` is wound back by `dt` so time doesn't advance. Rendering still happens (so the screen stays drawn and the veil shows), but with `dt` of 0, so animations driven by elapsed time hold still.

@@ placePause
**`placePause()`**, every frame: shows the button only during play (not on the title screen) or while paused, and places it: left of the magnifier if that's showing, otherwise below the minimap, otherwise in the corner.

@@ "layer('tickClock'"
The **play-time** stat and the sky clock also stop.

@@ "'czZoomable',"
**A fix in 3.192.1.** Isometric rooms (the farmhouse, inns, the ship) don't allow the zoomed-out view, which used to leave the room drawn in one corner of a bigger canvas, and always draw at full detail (`hrScene`).
