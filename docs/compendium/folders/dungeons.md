---
title: Dungeons
summary: Every dungeon: hand-laid Frostfang, the generated Deepdelve mine and its city, the three twenty-floor climbs, the frog fen, and the isometric renderer that draws them all with walls, light and atmosphere.
shots: map_dd1 map_mt1 map_ironhold
---
Two ideas run through this folder:

- **Generated levels.** Most dungeons are made by `caveGen` ([[dungeons/0350-deepdelve-seeded-cave-generator.js]]) from a seed, so they're the same every visit without being stored.
- **The isometric view.** Dungeons are drawn as 3D dioramas: [[dungeons/2300-every-dungeon-in-isometric.js]] introduced it, [[dungeons/2420-dungeons-that-feel-like-dungeons.js]] rewrote the drawing with light and atmosphere, and [[dungeons/2510-detailed-dungeon-floors-and-walls.js]] gave each dungeon its own floor and stonework.

The places:

- **Frostfang Peak** ([[dungeons/0340-frostfang-peak-mountain-dungeon.js]]), which also holds the tile drawer every dungeon uses.
- **Deepdelve and Ironhold** ([[dungeons/0370-deepdelve-mine-ironhold-and-the-airship.js]]), with the lift ([[dungeons/0540-the-mine-shaft-lift-and-ironhold-s-new-h.js]]).
- **The three climbs:** the Sky Tree, the Rabbit Hole and the Wolf Den.
- **Croakmire Fen.**

See [[world-and-dungeons|The world and its dungeons]] for how they fit together.
