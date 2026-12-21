---
title: The isometric farmhouse, and the tile-by-tile renderer
summary: Version 3.188 drew the farmhouse as isometric dioramas, one room at a time; walking through a doorway moves the view to the next room. The renderer built here paints each room from its tiles (every tile character has a little 3D painter) and became the engine for most isometric rooms in the game: guilds, diners, castles, the chapel, shops, farm buildings and the airship below deck.
shots: map_farmhouse map_guild map_castle
---
@@ ^
**`HOME_ROOMS`** ([[data/2190-home-rooms.js]]): the farmhouse's rooms, each with a name, its rectangle on the tile map (`x`, `z`, `W`, `D`), colours (`st`), doors, windows, rugs and lights. Other maps give their own list as `isoRooms`.

**`homeView(R)`**: the view for one room: the scale `s` that makes it fit the screen (never above 1), and the origin that centres it. A room `W` × `D` tiles spans `(W + D) × 10` pixels across and `(W + D) × 5` down plus about 39 pixels of wall; `s` is the largest scale at which that fits inside 236 × 138.

@@ homeRoomAt
**`homeRoomAt(tx, ty, RL)`**: which room a tile is in. A doorway on a room's left or back wall belongs to that room too (the second loop: a tile one step outside on exactly one of those two sides, `!==` acting as "either but not both").

@@ isoOr
### Furniture that can face either wall

**`isoOr(a, K, X, Z, or)`**: furniture is described in **wall coordinates**: `u` runs along the wall, `w` out from it. Against the back wall (`or = 'z'`), `u` is X and `w` is Z; against the left wall (`'x'`), they swap. `tr` does the swap, and the returned helpers (`B` box, `F` flat face, `P` point, `D` disc, `C` cylinder) call the painter's kit ([[towns/2180-isometric-inns.js]]) with the swapped coordinates. So a bookshelf is written once and stands correctly against either wall.

@@ "const leafy = (a, o, u, w, y, n, r, c1, c2) =>"
**`leafy`**: a cluster of leaf ellipses arranged in a circle (each `0.63` radians round from the last), at three heights, for plants.

@@ "const FURN_ISO = {"
**`FURN_ISO`**: the catalog furniture ([[homestead/0650-the-farmhouse-the-catalog-mail-order-fur.js]]) in 3D, one tile each: an oak table on four legs, a rocking chair, a bookshelf of coloured books, a fern, a sunflower, a brass lamp, a dresser, a grandfather clock with its pendulum, a fish tank, an armour stand, a piano, a dragon trophy, rugs, the hearth and the magazine stand.

@@ "const FURN_WALL = new Set(["
**`FURN_WALL`**: pieces that stand against a wall (and so turn to face it).

@@ "const HOME_TILE = {"
### The house's own fixtures

**`HOME_TILE`**: a 3D painter for every fixed-furniture tile character. Each gets the tile's position in the room and `nb(dx, dz)` to read its neighbours. Pieces bigger than a tile are drawn **once**, by their top-left tile, which checks that the tiles to its left and behind aren't part of the same piece (`if (nb(-1, 0) === 'κ' || nb(0, -1) === 'κ') return;`). Among them:

- **`κ`** the big bed (two by two): headboard with slats, frame, mattress, two pillows, a green quilt;
- **`α`** the icebox, **`δ`** counters, **`β`** the stove, **`γ`** the sink and pump, **`ε`** the island;
- **`ζ`**, **`ξ`** couches and **`η`** the low table; **`θ`** the dining table and **`ι`**, **`ο`** chairs;
- more for the diners' and Bobby's furniture (`ɖ`, `ɚ`, `ɓ`…), and a chessboard (`ɮ`).

Other files add many more (shop counters, pillars, beds, the chapel's furniture).

@@ homeCouch
**`homeCouch`** and **`homeChair`**: shared painters for couches (a base, a back, arms, cushions, turned to face the right way) and chairs.

@@ homePaint
### Painting a room

**`homePaint(R)`** builds a room's picture, once:

1. **The shell** (one picture): floor and walls ([[towns/2180-isometric-inns.js]]'s `isoShell`); for automatic rooms, stone, wall fixtures, floor decorations, archways and any custom painting ([[towns/2260-more-isometric-rooms.js]], [[towns/2270-the-castles-go-isometric.js]]); **rugs** as nested rectangles with a fringe; **windows** on either wall (frame, sky-blue glass lighter at the top, a glazing bar, curtains, a rail); a **sampler** (embroidery) if the room has one; **door openings** on the back and left walls (a frame and a dark gap); and **doormats** at the front and right doorways.
2. **The furniture**: every tile of the room whose character has a painter becomes its own **piece** (cropped, see the inns), with a depth. A painter can return its own depth (beds and long tables do); otherwise it's `x + z + 1`.

The result is cached per room (`HOMEART`) until you leave the map.

@@ "const FURN_CACHE = {};"
**`furnArt(id, or, s)`**: catalog furniture is painted **once** per piece, orientation and scale at a reference spot, and then **stamped** (copied) wherever it stands, since it can be moved around.

@@ "let HOMEART = {},"
**`HOME_CUR`**: the room currently shown. Entering another map clears the cache and the current room.

@@ homeRender
**`homeRender()`**: drawing a painted (isometric) room, with what later features add (v3.262; each was a hook):

1. Rooms whose picture shows what's going on in them are **repainted** when that changes: the roastery, the sugar mill, the brewery and the winery (`roasteryArtCheck`, `millArtCheck`, `vatsArtCheck`).
2. In a map with only one room, that room is always the current one.
3. The room itself (`homeRooms`, below).
4. Light and life laid over it: the chapel's windows and the Seraph (`chapelLight`), the darkness of a house on a night burglary (`burglaryDark`), the vats bubbling (`vatsFx`), the mill's steam and fire (`millFx`), and the roaster's smoke (`roasteryFx`).

@@ homeRooms
### Drawing a frame

**`homeRooms()`**:

1. **Which room**: the one you're standing in; if you're on a threshold that belongs to no room, the last one shown; failing that, the third room, or the last one on maps with fewer.
2. **The shell**, as one image.
3. **People in doorways** (`inDoor`): someone standing in a back or left doorway is *behind* the wall's face, so they're drawn through a **clipping mask** that shows only the door opening. The mask is built with the `evenodd` rule: a big rectangle with the wall's shape and the opening cut out of it; the overlapping area (the wall) is excluded. A slight shadow is laid over them.
4. **Rugs** stamped flat first, then a list of everything else to draw with a depth: furniture pieces, catalog furniture, townsfolk and animals (sleeping people lie down, on a bed if there's one), the hero (or, on the airship, the hero climbing the ladder), and a pulsing **marker** on the tile where the next piece of furniture would go (yellow if it fits, red if not).
5. **Depth sorting**: `isoDepthFix` ([[homestead/2340-a-person-standing-beside-long-furniture.js]]) adjusts the depths for people beside long furniture, then everything is drawn from back to front.
6. **Light** (`lighter` compositing): lamps and the hearth, the room's lights, a shaft of light down the airship's gangway, candles on the dining table; at night the windows go dark blue with a few stars; by day a faint shaft of sunlight falls from each left-wall window across the floor.
7. **The hearth's fire**: five flickering tongues of flame and a bright base.

**In parts (v3.262).** So that no function runs past 150 lines, `homeRooms` is split into named parts, each a function of its own just below it: `homeRoomsCurrent`; `homeRoomsDraw`; `homeRoomsPeople`; `homeRoomsLights`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "layer('castleRender', 'isoHome@11945'"
A [[hooks-and-layers|layer]] on `castleRender`: any map marked **`isoHome`** is drawn by `homeRender` (except during cutscenes), and the flat view is skipped. The farmhouse is the first such map.

