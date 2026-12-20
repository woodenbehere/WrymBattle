---
title: DD_SPEC: the Deepdelve mine levels
summary: The five levels of the Deepdelve mine: size, random seed, exits, chests, save points, crystals and monsters.
---
A data file: plain values only, moved out of the code that uses it so that code reads on its own. The **Connections** tab lists every file that uses it.

@@ ^
**`DD_SPEC`** describes the five levels of the Deepdelve mine, which are **generated** from a random seed (see [[dungeons/0350-deepdelve-seeded-cave-generator.js]]). Each level has an `id` (`dd1`…`dd5`), a `name`, a fixed `seed` (so the cave comes out the same every time), its size in tiles (`w`, `h`), generator options `o` (whether it has an exit up, how many chests, where save circles go as a fraction of the way through, how much of it is crystal, and how much rock to fill), a line said on arrival (`hello`), the chests' contents, and the groups of monsters met there (`enc`).
