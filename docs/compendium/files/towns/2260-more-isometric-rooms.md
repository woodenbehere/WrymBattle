---
title: More isometric rooms: guild halls, thieves' guilds and diners
summary: Version 3.194 turned the two Adventurers' Guild halls, the four thieves' guilds and every Hero's Diner into isometric rooms, using the farmhouse's tile-by-tile isometric renderer. It adds wall fixtures (banners, notice boards, windows), a stone wall finish, and isometric versions of the tiles these rooms use.
shots: map_guild map_ironguild map_diner_village
---
@@ ^
These rooms don't get hand-painted dioramas like the inns. They use the **automatic** isometric renderer built for the farmhouse ([[homestead/2200-the-isometric-farmhouse.js]]): a map lists its rooms (`isoRooms`) and every tile character has a small 3D painter (`HOME_TILE`) that draws it in place. This file adds the painters these rooms need.

### Wall fixtures

**`WALL_ISO`**: things that hang on the walls, keyed by the tile character in the wall row just behind the room:

- **`n`, a banner**: red with a gold rod and emblem, and two tails at the bottom.
- **`J`, a notice board**: adjacent `J`s are merged into one board (only the leftmost draws, measuring how far the run continues with `nb`), covered in papers (three shades) each with a red pin.
- **`w`, a window**: grey frame, sky blue glass lighter at the top, and glazing bars.

Each painter gets `f(u0, u1, y0, y1, colour)`, a rectangle on the wall in wall coordinates, so the same banner code draws on either wall.

@@ isoWallFixtures
**`isoWallFixtures(a, K, R)`**: walks along the tiles just behind the back wall (row `z − 1`), drawing each fixture with `wz`, then down the tiles beside the left wall (column `x − 1`) with `wx`, slightly darker since that wall faces away from the light. It's called by the farmhouse renderer when painting each room's shell (function declarations are available everywhere in the shared scope, so a file earlier in the order can call it).

@@ isoStone
**`isoStone`**: a **stone finish** for the walls: horizontal mortar lines every 0.45 units of height on both walls, with vertical joints every tile, offset by half a block on alternate courses, like real masonry.

@@ "hrR =>"
**Single-room maps**: the farmhouse renderer works out which room you're in (`HOME_CUR`) from your tile; standing on a doorway can belong to no room. For maps with only one room, that room is always the one shown.

@@ "const runOf = (nb, ch) =>"
### Isometric tiles

**`runOf(nb, ch)`**: how many tiles of the same kind continue to the left and right, for furniture that joins up.

@@ "Object.assign(HOME_TILE, {"
New tile painters:

- **`p`, a potted plant**: a clay pot (two cylinders) with two layers of leaves.
- **`t`, a table**: tables side by side **join into one long table**: the edges facing a neighbour of the same kind get no gap and no legs. Each tile gets something on it, picked from its position (`(X × 7 + Z × 3) % 4`): a mug, a plate of food, an open book with a quill, or nothing.
- **`x`, a counter**: panelled front, a top overhanging slightly, joined with neighbours; a mug on the left end, a ledger on the right.
- **`Z`, shelves**: the farmhouse's bookshelf.

@@ "'ʗ': (a, K, X, Z) =>"
- **`ʗ`, the dagger target** in the thieves' guilds ([[minigames/daggers/2060-dagger-throwing.js]]): a wooden tripod and seven concentric painted rings (each a 20-sided polygon standing upright, `sin(t) × r × 1.11` for height), with two daggers stuck in it.

@@ "'ʘ': (a, K, X, Z) =>"
- **`ʘ`, the strongbox** beside it, with a gold lock and banding, for the high-stakes game.

@@ "'χ': (a, K, X, Z) =>"
- **`χ`, a chalkboard menu** on an easel in the diners: three legs, a wooden frame, green board, chalk lines of different lengths and a yellow price.

@@ "'ψ': (a, K, X, Z) =>"
- **`ψ`, the till**: the kitchen counter tile (`δ`) with a grey cash register on it and three gold coins.

@@ "const AUTO_ST = {"
### The rooms

**`AUTO_ST`**: colour schemes: grey stone for the guild, warmer stone for Ironhold's, a darker grey with purple for the thieves, and wood with red for the diners.

@@ autoRoom
**`autoRoom(M, st, o)`**: describes a whole map as one room: from tile (1, 1), the full size minus the border, with a front door and options (`o`: stone walls, windows on the left or back wall, lamps).

@@ autoIso
**`autoIso(id, st, o)`**: makes a map isometric: marks it `isoHome` (drawn by the farmhouse renderer) with that single room. Applied to the guild, Ironhold's guild, all four thieves' guilds (`DG_ORDER`), and every map whose id starts `diner_`.
