---
title: Every dungeon in isometric
summary: Version 3.198 draws dungeons in an isometric 3D view: rock walls stand up as blocks painted once as stamps, the floor is the dungeon's own tile art skewed into place with a single transform, everything is sorted back to front, and unexplored tiles stay black. Also burglary houses and the diners' host podium in isometric.
---
Before this version, dungeons were drawn flat from above, like the world map. Version 3.198 draws them **isometric**: seen from above at an angle, so walls stand up as blocks. The idea behind it, and the shared painter's kit `isoKit`, are explained in [[maps-and-isometric|Maps and the isometric view]]; this page covers how dungeons are built for it. The drawing itself, `dunRender`, is in [[dungeons/2420-dungeons-that-feel-like-dungeons.js]].

**The projection.** A point at tile `(X, Z)` and height `Y` is drawn at:

> screen x = x0 + (X − Z) × 10 × s
> screen y = y0 + ((X + Z) × 5 − Y × 9) × s

(`ISO_A`, `ISO_B`, `ISO_C` are 10, 5 and 9). Moving along X goes right and down, along Z left and down, and up in Y straight up. A square tile becomes a diamond twice as wide as it is tall.

@@ ^
**Sizes**:

- `DUN_S` (1.6): the dungeon's scale;
- `DUN_H` (1.45): how tall a wall is, in tiles;
- `DUN_R` (0.6): people are drawn at 60% of a tile, so rooms feel about three times roomier.

`DUN` holds everything built for the current dungeon.

@@ dunStamp
**`dunStamp(draw, hgt)`: a stamp.** One tile's worth of art (a block of rock, a chest), painted **once** into a small canvas with the isometric kit, at high resolution (`hdPaint`). After that it's drawn with a single `drawImage` wherever that kind of tile stands, which is much faster than painting every block from polygons every frame. `hrKeep` keeps a copy of the pixels in case the phone wipes the canvas (see [[core/1310-phones-can-throw-away-big-off-screen-ca.js]]).

@@ dunBuild
**`dunBuild()`** builds the stamps for this dungeon's palette (snowy or not):

- **`block(h, k)`**: a block of rock `h` tall: a `box` (top and two visible sides, the right one darker), a darker inner face, a light edge along the top, and two patches of lighter and darker stone on top (placed differently for `k` = 0, 1, 2, so neighbouring blocks don't look identical). In the snow, the top and the upper band of each side are white.
- **Variants:**
  - crystals (`gem`) set into a block's faces;
  - lore tablets (`metal`);
  - the crevice (`j`);
  - open and closed chests (with a gold glint);
  - the mushroom (`O`);
  - ice crystals (`e`);
  - ice (`I`);
  - Frost Lilies (`z`);
  - the stairs up (`U`).

@@ "/* the floor: the dungeon's own tile art, with anything that now stands up painted over as plain floor */"
**The floor** is the dungeon's own flat texture (`ctex`, drawn by [[drawMtTile]]), copied, with every tile that will now **stand up** (rock, chests, stairs…) repainted as plain floor, since those are drawn as blocks on top.

@@ "const kind = [],"
**Which walls stand tall.** For each rock tile, `kind` says:

- `1`: it has open floor in one of its 8 neighbours (a wall you can see);
- `3`: it's buried in solid rock (never drawn at all, which saves a lot of drawing).

(There's no `2`, so the `kind === 2` branch in `dunRender` below never runs: a leftover.)

`dunSig()` is a **signature** of what could change the stamps: the map, which chests are open and which lilies picked. If it changes, everything is rebuilt.

@@ dunOn
**`dunOn()`**: is a dungeon showing?

@@ "layer('castleRender'"
**Taking over drawing.** In a dungeon (outside a cutscene), `dunRender` draws instead of the flat map.

@@ "'castleUpdate',"
**Movement.** While moving in a dungeon, `IM.iso` is set to `'dun'` so the movement code works in isometric directions, then cleared.

@@ "'czZoomable',"
Dungeons don't use the zoomed-out view, and always use the high-resolution scene (`hrScene`). Entering a map clears `DUN`, so it's rebuilt for the new one. Chests, mushrooms, ice, lilies, stairs and crystals become things you can **use** by facing them (`BUMP_EXTRA`).

@@ "AUTO_ST.house = {"
### Night burglary in isometric

The houses Vesh can sneak into at night (`h_…` maps) get an **automatic isometric room**: one 9 × 6 room with a door, two windows and a rug, in a house colour scheme (`AUTO_ST.house`).

@@ "'homeRender',"
They're **dark**: over the room, a radial gradient from clear around the thief to dark navy (82%), so you see only a small circle of light.

@@ "HOME_TILE['ʮ'] ="
### The host's podium

A new isometric tile for the diners: a wooden **podium** by the door, built from boxes (base, column, a sloped top with a gold trim), with a white menu book, a red bookmark and a little gold bell. The server waits behind it instead of blocking the way in.
