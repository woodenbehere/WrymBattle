---
title: A batch of fixes and small features
summary: Version 3.4's collection of small things: screen shake inside the canvas, the sky window with the sun's arc and the moon's phase, sleeping until morning or nightfall (never under a Blood Moon), shops that close at night, and villagers who go home at dusk.
shots: overworld map_village
---
@@ ^
### Screen shake

**`shake()`**, replaced: just notes when the shake started (unless the player asked for reduced motion). The old version shook the whole page with CSS, which showed a black edge.

@@ shakeBegin
**`shakeBegin()`**: called before drawing a frame; for 450 ms after a shake it moves the drawing by a decaying amount (`3 × (1 − p)` pixels), using a sine and a cosine at different speeds for a wobbly path, and **zooms in 5%** around the centre so the moving picture never shows its edges. It returns whether it changed the drawing, so the caller knows to restore it.

@@ "drawSkyHud = function () {"
### The sky window

**`drawSkyHud()`**: the little window in the corner showing the time of day:

- **The sky's colours** by time: night blues, a dawn blending from night to day between 5 and 7 AM, a dusk blending back between 6 and 8 PM (`tintHex` mixes two colours by a fraction), and day blue.
- **Stars** at night, each twinkling off now and then (`(floor(t × 1.3) + a) % 7` is zero for one step in seven, a different one for each star).
- **The sun or moon on an arc**: its progress `t` across the window (day: from 5 AM over 15 hours; night: from 8 PM over 9 hours), with its height from `sin(t × π)`, which rises and falls in a smooth arch.
- **The sun**: a glow, a disc and a highlight.
- **The moon, with its real phase**, drawn pixel by pixel: for each row of the disc, its half-width `hw` (from the circle, `√(r² − y²)`) and the **terminator** (the line between lit and dark) at `cos(phase × 2π) × hw`. Before full moon the right side of the line is lit, after it the left, so the moon waxes and wanes correctly through the 15 phases. A few darker pixels make craters. Under a **Blood Moon** it's red.
- A strip of ground and a frame.

@@ toNightfall
### Resting

**`toNightfall()`**: sets the clock to 8 PM. **`restWhen(what)`**: when you rest: never during a Blood Moon (not even the evening before it rises); at night always till morning; by day, a choice of morning or nightfall.

@@ NIGHT_SHOPS
### Shops keep daylight hours

**`shopsShut()`**: from 7 PM to 6 AM. Every shop is closed then, except the two that open at night (`NIGHT_SHOPS`: the Aurora and the thieves' guild).

@@ HOME_MAPS
### Villagers go home

**`villagersHome()`**: in the four main towns, every villager who isn't a guard, sailor or monster gets a `when` test (whether they're shown) wrapped to also require that it's **daytime** (or that they're walking off home), keeping any test they already had. Their starting spot is remembered so they can come back in the morning. The walk home itself is in [[towns/streets/0490-at-dusk-villagers-in-view-walk-off.js]].

@@ "'enterInterior',"
This is done on entering a town, and entering the thieves' guild checks the password sign.
