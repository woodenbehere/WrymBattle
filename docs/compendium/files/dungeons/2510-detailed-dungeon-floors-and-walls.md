---
title: Detailed dungeon floors and walls
summary: Version 3.214 repaints each dungeon's floor at three times the detail in its own style (timbered mine dirt, crystal, Sky Folk flagstones, fungal loam, cooling lava, snow, marble, bark, earth, bones, a drowned cathedral) and gives its walls matching stonework, from a seeded generator so they never change.
---
The isometric dungeons used the flat map's 16-pixel tiles as their floor ([[dungeons/2300-every-dungeon-in-isometric.js]]). Seen up close, at the dungeon's larger scale, those looked coarse. This version paints a **new floor** for each dungeon with **48 pixels per tile** (`DFL_T`), and new wall stamps, in the style of each place. The themes match the painted battle backdrops ([[battle/2500-every-dungeon-fights-on-its-own-ground.js]]), so a fight looks like it happens where you were walking.

@@ dunFloorTheme
**`dunFloorTheme()`**: the dungeon's theme, the same one the battle backdrops use ([[dbgKind]]).

@@ "'dunBuild',"
**Building the floor** (after the normal build):

1. **Which tiles get the theme.** The commonest floor letter on the map is the **plain** floor. Those, plus tiles that stand up (walls, chests…), are repainted; anything else keeps its existing art (special tiles like save circles).
2. **The canvas.** It's three times the map's size. The old floor is copied in first, scaled up without smoothing, so untouched tiles look as before.
3. **Randomness.** A seeded generator (`dbgRng`, seeded with the map's id) means every floor is the same every visit.
4. **Kept, not repainted.** Since the floor depends only on the map, the last one painted is kept (`DFL_CACHE`, with its map id). Opening a chest rebuilds the dungeon's pieces, and coming back to the same floor rebuilds everything; both now reuse the floor, which at 48 pixels a tile can be 20 MB of pixels. The walls below draw from the same random sequence, so on a reuse the generator is wound forward by the number of values the floor used (`nR`), and the walls come out the same. The kept floor is let go on entering a map that isn't a dungeon.

**Painting helpers**:

- `ell`, `line`, `poly` draw shapes;
- `crack` draws a branching crack;
- `speck(X, Y, n, cols, s0, s1)` scatters `n` little ellipses of random sizes, the base of most natural surfaces;
- `flag(X, Y, cols, mortar, div)` lays **flagstones**: mortar first, then a grid of stones, each with a lighter top edge and darker bottom edge (lit from above) and a few blotches.

@@ "const tile = (x, y) => {"
**`tile(x, y)`**: one tile in the theme:

| Theme | Floor |
|---|---|
| `dd1`, the mine | packed dirt, specks and pebbles, the odd plank or rail sleeper |
| `dd2`, Crystal Galleries | dark stone with veins and chips of crystal |
| `dd3`, Old Sky Road | the Sky Folk's flagstones, cracked, with moss in the joints |
| `dd4`, Fungal Hollow | dark loam with tiny glowing spores and roots |
| `dd5`, Magma Depths | **cooling lava**: dark crust plates with glowing orange cracks between them |
| `mt1` | rocky trail with snow patches |
| `mt2`, `mt3` | snow: overlapping soft ellipses, with footprints and ice |
| `tower` | polished **marble**, alternating tiles (checkerboard by `(x + y) % 2`) with veins |
| `sky` | the Sky Tree's **bark**: horizontal bands of wood grain |
| `warren` | earth with roots |
| `den` | flagstones scattered with bones |
| `gloam` | dark flagstones with faint violet runes |
| anything else | plain speckled floor |

@@ "/* corners and edges: a soft shadow where floor meets wall, so walls sit on the ground */"
**Contact shadows.** For each floor tile, on every side that touches a wall, a short **linear gradient** from 38% black to clear is painted along that edge. It's a cheap form of **ambient occlusion**: corners where things meet are darker, so walls seem to sit **on** the ground instead of floating above it.

The new floor replaces the old (`D.fl`, and `flHD` tells the renderer it's high-resolution).

@@ "/* walls in the dungeon's own stonework */"
**Walls in the dungeon's own stonework.** `wallStamp(v)` paints three variants of a wall block (each with its own seeded randomness, so neighbouring walls differ). Helpers place shapes on the **front face** (`fz`, the face pointing down-left, at z = 1) or the **side face** (`fx`, at x = 1) using 2D coordinates on that face (`u` across, `y` up), so stonework can be laid out flat and the kit projects it.

@@ "const face = (F, L, col) => {"
**Each face** is filled with the wall colour, then:

- **Tower, Gloam and Sky Road:** **coursed masonry**. Rows of blocks with every other row offset by half a block (like brickwork), each block a slightly different shade, and mortar lines between them. The Gloam has a gothic niche on one variant.
- **The Sky Tree:** bark ridges.
- **The warren:** packed earth with roots hanging down and pebbles.
- **Other caves:** **rough rock**, irregular strata and blocks. Extras by place: glowing veins in the magma cave, mushrooms growing out of the fungal walls, crystals in the galleries, a bone wedged in the den wall, a timber prop in the mine.

Both faces are drawn (the side face darker, so light seems to come from the left), then the top (dark underground, white in snow), its edge highlighted. The Sky Tree's walls are topped with moss. The three variants replace the old `R0`–`R2` stamps.
