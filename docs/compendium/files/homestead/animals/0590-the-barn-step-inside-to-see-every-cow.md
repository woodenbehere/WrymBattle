---
title: The Barn
summary: Version 3.124 let you step inside the barn: every cow and sheep you own (up to 100 of each), cows in the left stalls and sheep in the right, a plank aisle between, and hay, milk cans and water troughs along the back.
shots: map_barn
---
@@ ^
**`BARN_CAP`** (100 of each). A brown-and-white cow and a black sheep join the originals as recoloured copies.

@@ "const COW_NAMES = ["
Names and lines for cows and sheep.

@@ barnNpcs
**`barnNpcs()`**: like the coop ([[homestead/animals/0580-the-chicken-coop-step-inside-to-see-eve.js]]), each animal is placed on tile `(k × 37) mod` the pen's size (288 tiles, which shares no factor with 37, so every tile is used before any repeats), wanders its own pen, alternates colourings, and has a name and changing lines. Cows are drawn 1.4 times normal size, sheep 1.1. Cached until either count changes.

@@ "MAPS.barn = {"
**The map**: 38 × 24. Along the back, hay (`ĥ`) with milk cans (`ḿ`) every fifth tile and the sign in the middle; water troughs (`ŵ`) in front of each side; **stall rails** (`Ŧ`) down both sides of the plank aisle, with a gap halfway along on each side so you can step into the pens; the doors at the front. Indoors; the hay, cans and rails are solid.

@@ "layer('interact', 'barn@4376'"
**Walking into things**: the milk cans say how much milk your cows give a day, the trough how much wool your sheep give every other day, and the hay, rails and sign each have a line.
