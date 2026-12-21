---
title: Dungeon encounters and camping
summary: Starting a battle inside a dungeon so it returns there, and camping on a save circle.
---
These two were written at the end of the steeple file ([[towns/0810-steeple-drawn-over-walkers-behind-it.js]]) when the original single file was split by version, and moved here in v3.259.

@@ dungeonEncounter
### Code that belongs elsewhere

The last part of this file isn't about the chapel; it ended up here when the old single file was split by version. See Optimizations & corrections.

**`dungeonEncounter(form)`**: the transition into a battle from a walk-in map: controls released, two white flashes, then the screen **pixelates** while fading to black (`pixelate(c, 1 + p × 15)`: blocks growing from 1 to 16 pixels), and the battle starts; afterwards you return to the map (`battleReturn = 'castle'`).

@@ dungeonCamp
**`dungeonCamp()`**: camping on a save circle, using a Tent: the camping scene ([[battle/1120-camping-in-a-dungeon-shows-that-dungeon.js]]), then everyone fully restored and the clock set to morning.
