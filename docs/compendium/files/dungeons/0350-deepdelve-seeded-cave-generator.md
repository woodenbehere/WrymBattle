---
title: The cave generator
shots: map_dd1 map_dd2 map_dd4
summary: caveGen builds a whole dungeon level from a seed: a winding chain of chambers joined by tunnels, side alcoves and loops, cleaned up, then stairs at the far end, chests in dead ends, save circles along the way, obstacles that never block a path, and wall decorations.
---
The Deepdelve mine's five levels, and the hundred floors of the Tower of Aether, aren't drawn: they're **generated**. `caveGen` is a compact **dungeon generator**, and it shows the three steps nearly every one follows:

1. **Carve** open space out of solid rock.
2. **Analyse** it: what's reachable, how far each tile is from the start.
3. **Place** things according to that analysis: the exit at the far end, treasure in dead ends.

The same seed always gives the same level, so levels can be generated afresh each time they're entered, never saved, and still be the same place.

@@ caveGen
**`caveGen(seed, w, h, o)`**: the seed, the size in tiles, and options `o` (see `DD_SPEC` in [[data/0360-dd-spec.js]]).

**`rand()`: mulberry32**, a tiny seeded random number generator: add a constant to the state, scramble it with multiplications and shifts, divide by 2³².

The grid starts as solid rock (`R`). `carve(x, y)` makes a tile into floor (`m`), never on the outer edge. The start is at the bottom middle.

**In parts (v3.262).** So that no function runs past 150 lines, `caveGen` is split into named parts, each a function of its own just below it: `caveGenCarve`; `caveGenReach`; `caveGenChests`; `caveGenResult`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "const room = (x, y, rx, ry) => {"
**Chambers and tunnels.**

- **`room(x, y, rx, ry)`** carves an **ellipse**, skipping 6% of its tiles at random so the walls are ragged, like a natural cave.
- **`tunnel(x0, y0, x1, y1, wide)`** digs from one point to another as a **random walk with a destination**:
  - 22% of steps wander one tile in a random direction;
  - the rest step towards the target, choosing horizontal or vertical in proportion to how far there is to go in each, so the tunnel heads roughly diagonally rather than in an L-shape;
  - wide tunnels sometimes carve a second tile beside the first;
  - a `guard` stops it after 400 steps, just in case.

@@ "const n = o.rooms || 7,"
**The layout.** Chamber positions climb from the bottom to the top, evenly spaced in height with a little jitter, **alternating sides** left and right of centre (by a random amount), so the path zigzags up the level. Each is joined to the previous one by a tunnel and gets a chamber of random size. Three tiles are carved straight up from the start.

**Alcoves:** dead-end side tunnels (4 by default) from random chambers out towards the walls; these are where treasure goes.

**Loops:** tunnels joining a chamber to the one two further on, so there's sometimes more than one way through.

@@ "// smooth: knock out single-tile wall specks so corridors read cleanly"
**Smoothing.** A rock tile with floor on all four sides is a lone speck: it's removed.

@@ "// bfs from the start"
**Distances.** `dist()` is a **breadth-first search** from the start: a queue of tiles, each new floor neighbour recorded with a distance one more than the tile it came from. The result maps every reachable tile to **how many steps** it is from the start. That one map drives everything that follows.

**Unreachable pockets** (a corner of a chamber cut off by smoothing, perhaps) become rock again: no tile exists that the player can't reach.

@@ "// stairs down: the farthest tile that has a neighbour to arrive on"
**Stairs.** The way **up** (or the exit `E` on level 1) goes just below the start. The way **down** goes on the **farthest** reachable tile (largest distance), away from the start. Putting the goal at the greatest walking distance makes the player traverse the whole level. In the tower, which you climb, the two are swapped. `back` is the tile next to the stairs down that leads back towards the start: where you arrive coming up from below.

`used` holds the tiles already taken; `near` checks whether a tile is within `r` of any of them, to keep things spaced out.

@@ "// chests in dead ends, far from the start"
**Chests.** **Dead ends** (floor tiles with only one floor neighbour) at least 6 steps in, the farthest first: a reward for exploring the side passages. If there aren't enough, open tiles with floor all around (`ring`) beyond 8 steps are used, in a fixed shuffled order.

@@ "// save circles: open spots at the given fractions of the way through"
**Save circles** go at given **fractions** of the way to the stairs (say, ⅓ and ⅔): the open tile whose distance is closest to that fraction of the stairs' distance. This spaces them along the route, not the map.

@@ "// blocking decor (pools, mushrooms) only where every surrounding tile is open floor, so paths never break"
**Obstacles** (pools, giant mushrooms), sometimes 2 × 2, only where **every** surrounding tile is floor. An obstacle surrounded by floor can always be walked round, so it can never cut the cave in two. (The candidates are shuffled with `sort(() => rand() - 0.5)`, a quick shuffle that isn't perfectly fair, which doesn't matter here.)

@@ "// wall dressing: crystals and lore tablets on walls that face open floor"
**Wall dressing.** Rock tiles with floor just below them are walls you can see (facing the viewer). Some become **crystals** (`G`) at the level's rate. **Lore tablets** (`M`) are spread evenly along the route, sorted by how far into the level their floor tile is.

`spots`: open tiles, nearest first, where people or monsters can be placed.
