---
title: Vessels on the big minimap
summary: When the minimap is expanded, little airship and sailboat icons show where they're parked, bobbing, with the party's blinking marker when aboard.
---
The minimap is one pixel per tile: too small for a recognisable boat. Version 3.105 adds a second canvas over the **expanded** minimap at **6 times** its resolution, just for icons.

@@ ^
**The icon canvas** sits right after the minimap in the page and is hidden until needed.

**The icons** are tiny letter-map sprites: an airship (a blue envelope with windows, ropes and a wooden gondola with a propeller, `p`) and a sailboat (a mast, a white sail and a red hull).

@@ drawIco
**`drawIco(I, cx, cy, px, flip, t)`** draws one centred on `(cx, cy)`, each letter a `px`-sized square, with a **drop shadow** first (a dark rectangle offset by one pixel) so the icon stands out on any terrain. It can be **mirrored** (reading each row backwards) to face the way the vessel last moved. The propeller **blinks** (skipped on alternate twelfths of a second), so it seems to spin.

@@ "'drawMini',"
**Each minimap draw**: only when the minimap is expanded and you're on the world map.

- **Placing the canvas:** it's sized and placed exactly over the minimap (including its border, `clientLeft`).
- **The vessels:** drawn at their tile × 6, or at the party's position when boarded. They bob on different sine waves, and the airship floats above its spot.
- **When aboard:** the party's blinking marker is drawn on top, since the minimap's own one would be hidden under the icon.
