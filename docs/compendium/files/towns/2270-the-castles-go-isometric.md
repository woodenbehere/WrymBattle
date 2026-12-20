---
title: The castles go isometric
summary: Version 3.195 turned Castle Valemont, the Royal Hall of Ironhold and Castle Arcanum isometric, room by room. Doorways and archways are found automatically from the walls around each room; flat things such as carpets go into the room's background; and there are isometric pillars, torches, beds, chests and the throne-room fixtures.
shots: map_castle map_ironhall map_arcanum
---
@@ ^
### Finding the doorways

The castles have many rooms, and marking every doorway by hand would be tedious. **`autoScan(R)`** reads them from the map: for each of a room's four sides, it walks along the tiles just **outside** the room and collects **runs** of open tiles (anything that isn't a wall, `` ` ``, `#`, `K`, or a wall fixture). `runs` is a small state machine: `s` is where the current run started, or −1 when not in one.

- A run **3 tiles or wider** is an **archway**: you can see through it into the next room. Archways are only drawn on the two back walls (the front walls are cut away).
- Narrower runs are **doors**.

The farmhouse renderer ([[homestead/2200-the-isometric-farmhouse.js]]) calls this for rooms marked `scan`.

@@ isoArches
**`isoArches`**: each archway is drawn on its wall as a trimmed frame around a dark opening, with the floor of the next room and its skirting visible at the bottom.

@@ "const FLOOR_ISO = {"
### Things on the floor

**`FLOOR_ISO`**: tiles that are flat, painted into the room's background (its *shell*) rather than as standing pieces:

- **`r`, the red carpet**: red, with a gold edge on any side that doesn't continue into more carpet (or the throne dais `T`, or the exit `E`), and a gold mark in the middle.
- **`E`, the entrance mat**: gold border, red field.
- **`A`, a rune circle**: violet lines around the edge of a group of `A` tiles (only on sides without another `A`, so a 3 × 3 group gets one outline) with a cross in each tile.

@@ isoFloorDecals
**`isoFloorDecals`**: paints every such tile in the room; each painter can look at its neighbours (`nb(dx, dz)`).

@@ isoBed
**`isoBed(a, K, X, Z, nb, head, roy)`**: a bed two tiles long. Beds side by side merge into one wider bed: only the leftmost tile draws, measuring the width `w`. The headboard is drawn first (it's at the back), then the frame, the mattress, a pillow per tile, the cover with a turned-down sheet, and the footboard. A **royal** bed (`roy`) has gold posts, a taller carved headboard and a purple cover. It returns the bed's depth for sorting.

@@ "const sh8 = c =>"
`sh8`: a slightly lighter shade, for tops.

@@ "Object.assign(HOME_TILE, {"
**New tile painters**:

- **`P`, a pillar**: a stone base, a tall column (3.35 units), and a square capital.
- **`T`, a torch on the wall**: a bracket and a flame.
- **`Q` and `B`**: the royal bed and an ordinary bed.
- **`K`, a bookcase**: three shelves of books.
- **`c` and `C`**: a chest and a gilded chest.

@@ isoChest
**`isoChest`**: a chest, closed with its lock, or **open** with its lid tipped back, if its key is in the opened-chests list. Its position in the whole map is the room's origin plus the tile (`ISO_PR`, the room being painted).

@@ "const dct = drawCastleTex;"
### Repainting when something changes

Isometric rooms are painted once and cached (`HOMEART`). When a chest is opened or a door unlocked, the map is redrawn (`drawCastleTex`). For scanned rooms, a **signature** of the whole map grid plus the opened chests is compared with the last one; if it differs, the cached paintings are thrown away so the rooms are repainted with the change.

@@ "AUTO_ST.castle = {"
**Colour schemes**: grey stone for Valemont, dark stone for Ironhold's hall, violet-grey for Arcanum.

@@ autoCastle
**`autoCastle(id, st, checker)`**: makes a castle isometric. Each of its existing rooms (`M.rooms`, the named areas used for the room title) becomes an isometric room, with doors found by scanning, stone walls and a **checkerboard** floor. Rooms that share a name get their x position added so each is unique.
