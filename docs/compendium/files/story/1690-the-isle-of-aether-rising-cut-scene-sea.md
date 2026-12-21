---
title: The Isle of Aether rises
summary: Version 3.67's cut scene, played when the Isle of Aether appears: far out at sea the water churns, a white tower bursts from the waves, the whole island heaves up out of the ocean, storm clouds boil around the peak, and a great wall of water rises to ring the island. It's drawn entirely in code, over about thirteen seconds.
shots: overworld
---
@@ isleCine
**`isleCine(ms)`**: an effect added to the game's effects list (`addFx`), called once with a duration (13.5 seconds by default) and then every frame with `p`, the **progress** from 0 to 1. Called from [[towns/0400-castle-arcanum-highmere-the-isle-of-aeth.js]].

### Timing in phases

The scene is cut into five **phases** by `cuts` (0 to 0.18, 0.18 to 0.38, and so on), one for each caption. **`seg(p, i)`** gives how far through phase `i` the scene is, as 0 to 1, run through **smoothstep** (`sm`) so each movement eases in and out:

- `A`: the sea churning. `R`: the tower rising. `Lf`: the island lifting. `St`: the storm gathering. `Wv`: the wall of water.

Because every phase's value is just a number from 0 to 1 that can be read at any time, each part of the picture can use any of them: the sky darkens with `St`, the waterfalls stop as `Lf` ends, and so on. When the phase changes, its caption is shown. The whole scene fades in and out in the first and last 3%.

**The camera shakes** (`rumble`) while the tower and island rise, from two sine waves at different speeds added together (which gives an irregular wobble), unless the player has asked for **reduced motion**.

### The picture, back to front

- **The sky**: a gradient whose colours are **mixed** from a clear blue towards a storm grey as the storm builds (`mix`, blending two colours by `dk`), and low clouds in the same way.
- **The sea**: a darkening gradient below the horizon line (`WL`) with rows of moving wave highlights, each row moving at a different speed (faster nearer the bottom, which gives depth).
- **The churning**: before the island is up, **whirlpool rings** spread out from the centre and fade (flattened ellipses, each ring's size looping with time) and a swelling dome of water.
- **The wall of water, back half**: drawn **behind** the island, so the island sits inside the ring.
- **The island and tower**, **clipped at the waterline** so they appear to rise **out of** the sea rather than in front of it: the white tower with its windows and spire (rising with `R`), **water sheeting off** it as it rises; then the island's rock cliffs and grass cap (rising with `Lf`) with **waterfalls** pouring off the cliffs, stopping a little after it's up.
- **Foam and spray** where things break the surface.
- **The storm**: clouds gathering over the peak and **spinning** around it, **lightning** striking now and then, and rain.
- **The wall of water, front half**: see-through, with spray along its crest, in front of the island. Drawing the ring in two halves, one before and one after the island, is how a flat drawing gets something to stand **inside** a ring.
- **Letterbox bars** at the top and bottom, for a film-like frame.

**In parts (v3.262).** So that no function runs past 150 lines, `isleCine` is split into named parts, each a function of its own just below it: `isleCineSkySea`; `isleCineWave` (the wall of water: back half behind the island); `isleCineIsland` (island: rock cliffs and a grass cap); `isleCineStorm` (storm clouds gather over the peak and spin). Each part is given the values it reads and hands back the ones the rest of the function goes on to use.
