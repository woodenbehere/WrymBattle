---
title: The Chicken Coop
summary: Version 3.123 let you step inside the coop and see every hen you own, up to 100, each with a name and something to say. A straw aisle runs up the middle so the flock never hems you in, and nest boxes line the back wall.
shots: map_coop
---
@@ ^
**`COOP_CAP`** (100): the most hens shown. Two more hen colourings, brown and black (`chickb`, `chickk`), are copies of the white hen's sprite with a different palette (`{ ...P, pal: … }`: the spread copies every property, then the palette is replaced).

@@ "const HEN_NAMES = ["
**`HEN_NAMES`** (24 names) and **`HEN_LINES`** (six things a hen does).

@@ coopNpcs
**`coopNpcs()`**: one person-like entry per hen, cached until the number of hens changes:

- **Where**: the two pens either side of the aisle give 264 tiles. Hen `k` starts on tile number `(k × 37) mod 264`. Because 37 and 264 share no factor, this visits **every** tile once before any repeats, so hens are spread out instead of bunched, with no randomness needed. Each wanders only within its own pen.
- **Who**: the three colourings in turn, and a name from the list; after the 24th hen the names repeat with a number ("Pepper 2").
- **What she says**: one of the lines, changing every 4 seconds (`performance.now() / 4000`), offset by her number so neighbours say different things.

@@ "MAPS.coop = {"
**The map**: 30 × 18 tiles of straw (`ç`) inside wooden walls (`Ç`). Along the back, nest boxes (`ñ`) with the sign in the middle (`ć`), perches (`Ñ`) in front of them, a plank aisle (`ð`) up the middle to the feed trough (`ŵ`), and the door at the front. The greeting is a getter, so it counts the hens when you walk in. Entering brings the farm up to date. Its people are a getter too (`get npcs()`), read fresh each time.

@@ "OUTDOOR.delete('coop');"
The coop is indoors, and its walls, nests, perches, trough and sign are solid.

@@ coopBarnTiles
**Drawing the tiles** (`coopBarnTiles`, one of `drawExtraTile`'s extra tiles) (for both the coop and the barn, flat view): **`r(k)`** is a small **hash** of the tile position and a number (multiplying by three large primes and combining with XOR), giving a different but fixed "random" value for each tile, so the straw looks scattered yet never changes. **`straw()`** draws six short strands; **`boards()`** planks. Then each tile: straw floor, the plank aisle, walls, the sign, nest boxes (with an **egg** in most when you have hens), perches, hay, milk cans, stall rails and the trough. Anything else is left to the earlier drawing code.

These maps are now drawn in isometric view by [[homestead/2290-the-farm-buildings-go-isometric.js]]; this flat drawing is used during cutscenes and on the zoomed-out view.

@@ "layer('interact', 'coop@4341'"
**Walking into things**: the nest boxes report how many eggs your hens lay (three each a day), and the trough, perches and sign each have a line.
