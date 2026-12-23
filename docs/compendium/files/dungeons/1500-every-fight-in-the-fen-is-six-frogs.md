---
title: Six frogs to a fight, and carving the fen
summary: Every battle in Croakmire Fen is a formation of six frogs; the fen itself is carved out of the southern bay by a flood fill when the world is made; and a boat left in the bay is moved back to open water.
---
@@ ^
**`FEN_SIX()`**: picks a **formation** of six frogs: all bog frogs, all dart frogs, bullfrogs at the front with smaller frogs behind, a mixed line… In the rain, two more dart-frog formations; at night, three bullfrogs. Each fight has an 8% chance of being the **Frog King** and five courtiers (laid out with him big on the left; see [[dungeons/1480-the-wolf-den.js]]). `.slice()` returns a copy, so the battle can't change the stored formation.

@@ "'encounter',"
**Every encounter on a swamp tile** (not aboard a vessel) is replaced by a formation.

@@ fenOnWorld
**Carving the fen** (`fenOnWorld`, a step in `WORLD_GEN_STEPS`). When the real world is generated, starting from the water tile at (53, 52) in the southern bay, a **flood fill** turns every connected water tile within a rectangle (x 44–62, y 48–56) into swamp. Only water is changed, so the coastline stays as it was and the fen fills the bay exactly. The rectangle is remembered as `G.swamp`.

@@ fenBoatToOpenWater
**Rescuing the boat** (`fenBoatToOpenWater`, a step in `WORLD_READY_STEPS`, run each time the land is worked out). A save from before the fen existed might have the boat parked where the swamp now is. If so, rings of tiles round it are searched outwards for the nearest **deep** water, and the boat (and the party, if aboard) is moved there.

The first world was worked out before the Sky Tree, the dens and the fen had added themselves, so this file, the last of them, works it out once more.
