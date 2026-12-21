---
title: Morrow's Warp
summary: A spell that takes the party back to any town it has visited, including the Homestead, with a swirl of light.
---
Version 3.59 added **Warp**, Morrow's travel spell (30 MP, a tome for 2,500 gold at the magic shop).

@@ ^
**Registering it**: a skill usable outside battle, a tome, the shop, and a field-spell type. **`WARP_TOWNS`**: the places it can go.

@@ warpRemember
**Remembering where you've been** (`warpRemember`, called by `enterInterior`). Entering any warp town records it in `S.flags.warps`. Valemont Village counts as visited from the start.

@@ warpDest
**`warpDest()`**: the visited towns, except the one you're in, with their landmarks on the world map (a town that isn't on the map, perhaps not yet built, is left out) and their names.

@@ warpWhy
**`warpWhy()`**: why Warp can't be cast now, or an empty string if it can: not during a solo scene, only on the world map, not aboard a ship or boat, and only if there's somewhere else to go. (A check for casting from inside a town comes after the "world map only" check, so it can never be reached: a leftover from when towns allowed it.)

@@ castWarp
**`castWarp(h, dest)`**: checks again (the menu may be stale), that Morrow can cast and has the MP, then asks **where** with a choice list (or takes `dest`). Cancel does nothing.

The effect: controls lock, and for one second the screen fills with pale blue while **14 points of light spiral inward** around the hero. Their angle turns with `p` and their distance shrinks from 40 pixels to 4, squashed vertically to look like a circle on the ground. On the world map, the circle is centred on the hero allowing for the zoom.

Then the party is placed on the destination's tile on the world map (so leaving the town puts you in the right place) and enters the town, or for the Homestead, the farmhouse itself. A flash, a line, and the game is saved.
