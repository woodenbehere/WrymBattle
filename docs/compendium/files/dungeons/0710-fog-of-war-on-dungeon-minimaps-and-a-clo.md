---
title: Fog of war, closing the minimap, and the big view in battle
summary: Dungeon minimaps start black and reveal what you've seen, saved compactly as bits; the minimap can be closed; and the zoomed-out view steps aside for battles.
---
@@ ^
### Fog of war

In dungeons, the minimap shows only what you've explored. **`FOG_R`** (4 tiles) is how far you see.

**`fogArr(M)`**: the record of which tiles are revealed, as a **bit array**: one bit per tile, eight tiles per byte (`Uint8Array` of ⌈tiles/8⌉). A 60 × 40 level needs 300 bytes instead of 2,400. It's loaded from the save, where it's stored as a **base64** string (`btoa`/`atob` turn bytes into text and back, since saves are text), and kept in `fogCache` for the session. `ver` counts changes, so the drawn fog knows when to redraw.

`fogHas(f, x, y)`: tile number `i = y × w + x`; its byte is `i >> 3` (÷ 8) and its bit `i & 7` (the remainder). `&` with `1 << bit` tests it.

@@ fogReveal
**`fogReveal()`**: reveals every tile in a **circle** of radius 4 round the hero (`dx² + dy² ≤ R² + 1`; the +1 rounds the circle's edge out a little). Each bit is set with `|=`. If anything changed, the array is turned back into a base64 string in the save.

@@ "layer('tickClock'"
It runs whenever the hero steps onto a **new tile** (tracked by a key of the map and tile), and on entering a dungeon.

@@ fogLayer
**`fogLayer(sc)`**: the fog as a picture at the minimap's scale: black everywhere, with revealed tiles **cleared** (`clearRect` makes them transparent). Drawn over the minimap, it hides the unexplored parts. Only redrawn when `ver` changes.

@@ "let miniOff = false;"
### Closing the minimap

A **×** button closes the minimap and an **M** button brings it back; the choice is remembered (`ew-mini-off`). Closing it also un-expands it.

@@ "BATTLE_START_BEFORE.unshift(() => {"
### The big view and battles

Battles always draw at normal scale. If the zoomed-out full view is open when a fight starts (a step in `BATTLE_START_BEFORE`), it's closed and remembered (`_bigBack`). After the battle, back on the map, it's restored at the same zoom. Entering a building or closing the view on purpose forgets it.

