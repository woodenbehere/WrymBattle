---
title: Below deck in isometric
summary: The lower deck as isometric rooms (crew quarters, the quartermaster, the gangway and the training room) built with the farmhouse's room system, with two-tier bunks, the counter, the simulator crystal, portholes and lanterns, and climbing the ladder.
shots: map_ship_below
---
Version 3.191 draws the lower deck with the **isometric room system** first built for the farmhouse ([[homestead/2200-the-isometric-farmhouse.js]]): a map is described as a list of rooms, and the system draws their floors, walls, doors and windows and places furniture by tile letter.

@@ ^
**`SHIPWOOD`**: the ship's colour scheme (wood walls, dark trim, planks).

**`BELOW_ROOMS`**: each room's name, position (`x`, `z`) and size (`W` wide, `D` deep) in tiles, its colours, doors and windows (as ranges along a wall), **portholes** (`ports`) and **lights** (lantern positions), and rugs. The rooms are the Crew Quarters, the Quartermaster, the gangway and the training room.

@@ "// #region bunks (two-tier), the counter, crates, the simulator, the ladder up"
**Furniture** (`HOME_TILE`, keyed by the map's tile letters, each drawn with the isometric kit `K`):

- `[`: a **two-tier bunk**, frames, mattresses and blankets on two levels (`]` is its other half, drawn as part of `[`);
- `_`: the quartermaster's **counter**, which joins up with its neighbours (`nb`);
- `%`: crates;
- `&`: the simulator's **crystal** on a stepped pedestal: three cylinders (`K.cyl`, a cylinder drawn as two ellipses and a rectangle) getting narrower, and a glowing crystal on top;
- `U`: the ladder up.

@@ belowDeco
**`belowDeco(a, K, v, R)`** adds the shell's extras to each room:

- **round portholes**, drawn **on the wall's own plane**, so they lean with the room in perspective rather than being flat circles;
- **lanterns** on brackets;
- the quartermaster's **shelves**;
- the training room's **mats** and **weapon racks**.

@@ "'homePaint',"
They're painted with the rooms.

@@ "MAPS.ship_below.isoHome = true;"
**Switching it on**: the lower deck becomes an isometric home with these rooms, in high resolution, without zoom.

@@ "// #region the ladder: climb up it out of sight before the deck appears; come down it…"
**The ladder.** Going up starts a one-second climb (the hero rises up the ladder out of sight) before the top deck appears, the counterpart of sinking into the hatch on the top deck ([[airship/2220-the-aurora-s-top-deck-in-isometric-view.js]]). Arriving from above starts the climb down.
