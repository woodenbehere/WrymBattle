---
title: The ground below the flat deck (superseded)
summary: Sky tiles on the flat top deck were cut out so the real world map showed through, with haze and clouds; replaced by the isometric deck's own view of the ground.
---
@@ ^
**Cutting holes.** After the deck's texture is painted, its sky tiles are erased (`clearRect`), and partial ones half-erased, so whatever is drawn behind shows through.

@@ shipBackdrop
**`shipBackdrop(cx, cy, VW, VH)`** drew the world map under the ship: the part of the world texture beneath the airship at **half scale** (so the ground looks far away), moving at 35% of the deck's camera speed (**parallax**: distant things move less), with a pale **altitude haze** and seven clouds drifting past.

The flat deck's drawing calls this, but since v3.190 that drawing doesn't run for the top deck: the isometric deck has its own ground below ([[airship/2220-the-aurora-s-top-deck-in-isometric-view.js]]).
