---
title: Towns: the shared map engine
summary: The MAPS registry and the shape of a walk-in map; villager bodies and palettes; Valemont Village, Thornwick and the Adventurers' Guild; outdoor tiles; buildings with roofs, windows, doors and signs; wandering townsfolk; and enterInterior, which switches maps.
shots: map_village map_town map_guild
---
This file turned Castle Valemont's engine ([[towns/0300-castle-valemont-interior.js]]) into a general one: any place can be a **map object** in `MAPS`, and `enterInterior(id)` takes you into it.

@@ ^
**`IM`**: the current map ("interior map"). **`chestKey(x, y)`**: a chest's name in the save. Chests on any map but the castle are prefixed with the map's id, so `"guild:3,2"` and `"3,2"` in the castle are different chests (the castle's predate the prefix, so its old saves still work).

**Villager bodies (`VMAP`)**: three letter-map bodies (man, woman, kid), using letters for hair `h`, skin `s`, eyes `e`, top `t`, dress `d`, trousers `p` and shoes `k`. **`VPAL(o)`** makes a palette from just the colours that differ (skin, eyes and shoes have defaults). So a whole cast of villagers comes from three bodies and a line of colours each.

@@ "const MAPS = {"
### The shape of a map

Every place is an object like this:

| Field | Meaning |
|---|---|
| `id`, `name` | its key and display name |
| `w`, `h` | size in tiles |
| `entry` | where you appear (in pixels) |
| `hello`, `leave`, `out` | the greeting; the leave command's label; what's said on leaving |
| `build()` | returns the layout as a grid of letters |
| `parent`, `parentPos` | for a building inside a town: where leaving puts you |
| `npcs`, `night` | the people by day, and at night for Vesh's sneaking |
| `chests`, `rooms` | as in the castle |
| `doors` | what each door opens (`shop`, `inn`, `house`, `to`…), by tile |
| `buildings` | the houses drawn on outdoor maps (set by `build`) |
| `links` | stairs to other maps |
| `enc` | dungeon encounter groups |
| `dungeon`, `dynamic`, `pal`, `snow`… | flags and options used by other files |

**Valemont Village**: a walled town (`W` on the border) of grass (`g`) with streets (`s`), buildings, a fountain and townsfolk.

@@ "town: {"
**Thornwick**, the first town, the same way.

@@ "guild: {"
**The Adventurers' Guild** hall: wooden floor (`u`), a bar, tables and the quest board (`J`), inside the village (`parent`).

@@ gridFill
`gridFill(w, h, c)`: a grid filled with one letter, the start of most `build` functions.

@@ drawExtraTile
**`drawExtraTile(t, tx, ty, f, ch)`**: outdoor and house tiles, with the same repeatable per-tile random `r(k)` as the dungeon tiles:

| Letter | Tile |
|---|---|
| `g` | grass, with tufts |
| `s` | street cobbles |
| `H` | a house's footprint (the house itself is drawn over it) |
| `d` | a door |
| `F` | the fountain's basin |
| `v`, `l` | paths |
| `a` | sand |
| `Y` | trees |
| `o` | flowers |
| `W` | the town wall, with crenellations |
| `f` | a fence |
| `k` | hedges |
| `u` | wooden floor |
| `x` | a bar or table |
| `J` | the quest board |

Anything else goes on to the dungeon tile drawer ([[drawMtTile]]), so one map can mix both.

@@ drawOverlays
**`drawOverlays(c)`**, painted over the finished tiles:

- **The fountain**: a stone basin, water and a spout.
- **Each building** (`IM.buildings`):
  - the bottom 54% is the **wall** (cream with a darker outline) with a row of **windows**, one per tile except the door's;
  - above, the **roof**, painted row by row, each row narrower towards the top (`ins = (rh − 1 − y) × 0.3`), so it slopes inward like a hipped roof seen from the front, with darker lines every fourth row for the shingles and a highlight on the ridge;
  - a dark line where roof meets wall;
  - the **door**, with a knob;
  - a **sign** over shops (a sword, a shield, a potion… drawn by `drawSign`), or two red guild banners and crossed swords.

The roof's top rows are drawn again over people by `castleRender`, so you can walk behind houses.

@@ wanderNPCs
**`wanderNPCs(dt)`**: people with a `wander` rectangle wait 1.2 to 3.5 seconds, then pick a direction (or none) and step one tile, if the tile is in their rectangle, walkable, not the exit, not where you are and not taken. The step is **animated by an offset**: they move to the new tile at once, but `ox`/`oy` start at minus a tile and shrink back to zero at 36 pixels a second, so they glide.

@@ enterInterior
**`enterInterior(id, pos)`**: switching maps.

1. **Make sure it exists:** `ensureMap` builds generated levels on demand.
2. **Make it current:** set `IM`, its size, its people (the night list if Vesh is out alone), chests and rooms.
3. **The layout:** built once, or every time for a `dynamic` map.
4. **The texture:** resized to the map and painted.
5. **Reset:** the scene switches, the hero is placed (at `pos` or the entry), keys and steering are released, the camera and bump memory reset.
6. **Arrive:** the greeting is said, `onEnter` runs, and the game is saved.
