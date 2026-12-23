---
title: A batch of fixes and small features
summary: Version 3.4's collection of small things: screen shake inside the canvas, sleeping until morning or nightfall (never under a Blood Moon), shops that close at night, and villagers who go home at dusk.
shots: overworld map_village
---
@@ ^
### Screen shake

**`shake()`** just notes when the shake started (unless the player asked for reduced motion); the drawing moves by a pixel or two while it lasts. An earlier version shook the whole page with CSS, which showed a black edge.

@@ shakeBegin
**`shakeBegin()`**: called before drawing a frame; for 450 ms after a shake it moves the drawing by a decaying amount (`3 × (1 − p)` pixels), using a sine and a cosine at different speeds for a wobbly path, and **zooms in 5%** around the centre so the moving picture never shows its edges. It returns whether it changed the drawing, so the caller knows to restore it.

@@ toNightfall
### Resting

**`toNightfall()`**: sets the clock to 8 PM. **`restWhen(what)`**: when you rest: never during a Blood Moon (not even the evening before it rises); at night always till morning; by day, a choice of morning or nightfall.

@@ NIGHT_SHOPS
### Shops keep daylight hours

**`shopsShut()`**: from 7 PM to 6 AM. Every shop is closed then, except the two that open at night (`NIGHT_SHOPS`: the Aurora and the thieves' guild).

@@ HOME_MAPS
### Villagers go home

**`villagersHome()`**: in the four main towns, every villager who isn't a guard, sailor or monster gets a `when` test (whether they're shown) wrapped to also require that it's **daytime** (or that they're walking off home), keeping any test they already had. Their starting spot is remembered so they can come back in the morning. The walk home itself is in [[towns/streets/0490-at-dusk-villagers-in-view-walk-off.js]].
