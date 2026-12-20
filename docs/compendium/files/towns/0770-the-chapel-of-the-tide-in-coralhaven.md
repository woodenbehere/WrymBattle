---
title: The Chapel of the Tide
summary: Version 3.22 built a church in Coralhaven, white stone with a steeple and stained glass, and its interior with pews, a red runner, an altar and great windows; it also moved the White Mage's promotion to a night-time vision there, with the Seraph. The vision itself is in the art folder.
shots: map_coralhaven map_chapel
---
@@ ^
### The White Mage's promotion

`promoReady` now always says no for the White Mage; her promotion comes from the Seraph instead (see [[art/0790-sister-marisol-wears-a-black-and-white.js]]). **`whiteReady()`** keeps the original test (Grand Mend, level 20) for that file to use. It's declared with **`var`** inside a block on purpose: `var` ignores block scope, so the function is visible to the rest of the game, while the saved original `pW` stays private.

@@ "const b0 = MAPS.coralhaven.build;"
### The church in town

Coralhaven's `build` is wrapped: the building at (23, 10) is replaced by a 5 × 5 **church**, its door moved to the bottom row. A [[hooks-and-layers|layer]] on `interact` opens the chapel from that door (not when Vesh is out alone).

@@ drawChurch
**`drawChurch(c, b)`**, pixel by pixel:

- **The roof**: slate rows, each narrower than the one below (`ins`, 0.55 pixels per row), so it slopes in on both sides.
- **The walls**: white stone with staggered joints (every other course offset by 6 pixels, like brickwork).
- **Two stained-glass windows** with rounded tops (the corners are skipped on the first two rows), their panes coloured by position (`(xx/2 + yy/3) % 5`), with lead lines across.
- **The double door**, with gold handles.
- **The steeple**: a white tower rising above the roof, a **rose window** (pixels within a circle, the outer ring grey, the inside coloured by distance), a bell, a slate spire (widening 0.36 pixels per row) and a gold cross on top.

@@ "dov2 =>"
Like the hat houses, the church is taken out of the normal building drawing (restored in `finally`) and drawn here instead. The steeple, which rises above its tile, is drawn again over anyone walking behind it in [[towns/0810-steeple-drawn-over-walkers-behind-it.js]].

@@ "MAPS.chapel = {"
### Inside

**`MAPS.chapel`**: 13 × 15 tiles. Walls, the altar step and the three rows of **pews** are solid (`` ` ``). During the vision the door is closed. Which people are present depends on whether the vision is on (`CHAPEL_DAY` or `CHAPEL_VISION`, from [[art/0790-sister-marisol-wears-a-black-and-white.js]]).

@@ chapelArt
**`chapelArt(c)`**, painted over the floor:

- **Stone floor** and pale walls.
- **The great windows**: two tall arched windows behind the altar (each pixel above the arch's circle left as wall), and three smaller ones down each side wall.
- **The rose window** above the altar: a circle 11 pixels across in eight segments (by angle: `atan2`, divided into eighths), white at the centre, gold around it, with eight lead spokes.
- **The red runner** up the aisle, with gold edging, and a red altar cloth with a gold cross; two candles.
- **Six pews**, with ends and shading.

@@ "dov3 =>"
Drawn over the normal floor whenever you're inside.

@@ "MON.seraph = {"
### The Seraph

A small white-and-gold angel sprite. **`seraphGlow`**: a pulsing radial glow behind it and three specks of light circling (an ellipse, `r × 0.6` vertically, so they seem to orbit in depth).
