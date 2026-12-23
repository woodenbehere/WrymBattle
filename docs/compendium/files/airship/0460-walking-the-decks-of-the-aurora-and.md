---
title: Walking the decks of the Aurora
summary: Version 3.3 made the airship a place: a top deck and a lower deck to walk, the ship's tiles, a store, bunks to rest in, the helm to fly from, and the battle simulator's crystal.
shots: map_ship_top map_ship_below
---
Once you have the airship, you can leave the helm and walk around it. The two decks are walk-in maps like any building, marked `ship: true`. The top deck's look was redone twice since (v3.171, then isometric in v3.190), but the lower deck, the rest, the helm and the simulator still work as set up here.

@@ ^
**Ship tiles.** `SHIP_T` lists the ship's own tile letters; most are added to `C_BLOCK` (tiles you can't walk through). The top deck counts as **outdoors** (weather, light).

@@ drawShipTile
**`drawShipTile(t, tx, ty, f, ch)`** draws them, using the same `f(colour, x, y, w, h)` convention as other tile painters: (each kind of tile has its own painter in the table `SHIP_TILE`; until v3.261 they were the cases of one long `switch`)

- `plank()`: deck planks with grain, nails at positions that vary by tile, and an occasional seam;
- `hull()`: horizontal strakes, with a shadow at the bottom if the tile below isn't hull;
- `~`: **sky** with drifting puffs of cloud;
- `=`: the **railing**. It checks whether sky is above or below (a rail running across) or beside it (a rail running down), and draws posts the right way round. Neighbour checks like this make one tile type serve every orientation.
- `|`: the mast;
- `@`: the **helm**, a wheel with spokes and a brass hub;
- `%`: crates and barrels (alternating by position);
- `}`: hull with portholes;
- `!`: a lamp;
- `[` `]`: bunks;
- `+`: a table;
- `&`: the simulator's crystal;
- `_`: the store counter;
- `U`, `N`: ladders.

@@ shipDeckTiles
**`shipDeckTiles`** (one of `drawExtraTile`'s extra tiles, [[towns/0320-towns-shared-interior-engine.js]]): on a ship map, those tiles are drawn by `drawShipTile` instead of the general tile painter.

@@ "SHOPS.aurora = {"
**Aurora Stores**: Quartermaster Hilde's supplies.

@@ "MAPS.ship_top = {"
**The top deck** (as first built): a deck shaped like a ship, wider in the middle (`HW` gives the half-width for each row), surrounded by sky. Deck tiles at the edge become railing. The mast, the helm, a ladder down and crates, and two dwarf crew.

@@ "MAPS.ship_below = {"
**The lower deck**: bunks, the store, the simulator crystal, and crew, including Tactician Ysolde, who runs the simulator.

@@ shipRest
**`shipRest()`**: lying in a bunk. Rest until morning or nightfall; the screen darkens (fading in over 30% of the time, out over the last 25%); everyone is fully restored and cured; time jumps; the game is saved.

**`leaveShip()`** returns to the helm on the world map, without leaving the ship. Going the other way is `enterShip`, in [[airship/1990-the-aurora-s-top-deck-redrawn-in-the-sty.js]].

@@ "'leaveCastle',"
Leaving a ship map goes back to the helm, and using the tiles does what you'd expect: the helm takes you back to flying, the counter opens the store, the crystal opens the simulator, a bunk lets you rest.

@@ "const simKinds = () =>"
### The battle simulator

**`simKinds()`**: every monster you've **seen or defeated** (not dragons or bestiary icons), weakest first. **`simTalk()`**: Ysolde explains it: nothing is real, no rewards, and everyone is put back exactly as they were.

@@ "let simN = 1;"
The simulator's sheet is created here (its list is drawn in [[airship/0470-the-simulator-list-sorts-like-the-besti.js]]).
