---
title: The farm buildings go isometric
summary: Version 3.197 turned the coop, barn, rabbitry, aviary and greenhouse into isometric rooms. They're too big to fit on screen, so each is painted at a fixed scale onto one large canvas and the view scrolls with you, like the airship's deck; crops grow in the greenhouse beds in 3D.
shots: map_coop map_barn map_rabbitry map_aviary map_greenhouse
---
@@ ^
**`BIG_S`** (0.8): the fixed scale for big rooms. **`bigView(R)`**: the view for a room drawn whole at that scale: the size of the canvas needed (`cw`, `ch`: the room's full width and height on screen plus margins) and where the origin sits on it, so the room's left corner is at the left edge.

@@ bigKit
**`bigKit(v)`**: the painter's kit ([[towns/2180-isometric-inns.js]]) with a better **`piece`** for big rooms. Instead of painting each piece on a full-screen canvas and scanning it, the caller gives the piece's **3D bounding box**; its eight corners are projected to the screen, and the piece is painted only on a canvas just covering them (plus a few pixels' margin). It's then trimmed to the pixels actually used and kept. This makes painting a big room's many pieces far cheaper. The trim uses `paintBounds`, which reads the box `hdPaint` noted while snapping the colours.

@@ "const BIG_ST = {"
**`BIG_ST`**: each building's look: wood and straw for the coop and barn, a flagstone floor for the aviary, glass walls for the greenhouse.

@@ "const BIG_TILE = {"
### Fixtures

**`BIG_TILE`**: 3D painters for the farm buildings' fixtures (the tile characters come from each building's map, in the animals folder). Each returns the piece's bounding box and a drawing function: nest boxes (`ñ`), roosting perches (`Ñ`), feed and water troughs (`ŵ`), stacked hay (`ĥ`), the milking spot (`ḿ`), stall rails (`Ŧ`), rabbit hutches (`ħ`), the harpies' iron cages (`ǂ`), each building's sign (`ć`, which also opens its breeding menu) and the greenhouse pump (`7`). Neighbours are read to join long fixtures.

@@ bigPaint
**`bigPaint(R)`**: paints the whole building once onto its big canvas:

- **The shell**: floor and walls; **straw** scattered over the floor in the coop and barn (hundreds of short strokes, placed by multiplying the index by numbers that don't divide the room size, `(i × 73) % 997`, a cheap way to scatter points evenly without randomness); **glass walls** in the greenhouse, panes between thin frames on both walls; plank aisles and the aviary's flagstones; windows and doors.
- **The fixtures** as pieces, with depths.

@@ "let BIGART = null,"
**`BIGART`** and **`BIGCAM`**: the painted building and the camera, cleared on entering any map.

@@ bigPlots
### Crops in the greenhouse

**`bigPlots(c, V, items)`**: each of the 288 beds is drawn as soil (darker when watered, with three furrow lines) or grass if untilled. Planted crops are added to the depth-sorted list and drawn by growth: a stalk if withered; a seedling with two leaves in its first third; then a growing plant with leaves swaying in a breeze (`sin`, offset by position); and when **ready**, the fruit in the crop's own colours with a highlight and two more on the sides.

@@ bigRender
**`bigRender()`**:

- **The camera** follows the hero smoothly: each frame it moves 20% of the way to where it should be (centred on the hero, clamped to the canvas), and its position is rounded to a third of a pixel so the 3× art doesn't shimmer. (Moving a fixed fraction per frame makes the smoothing depend on the frame rate; see the chapter on the main loop.)
- **The shell** is copied at the camera's offset, then the pieces, the crops, the animals (with their own poses: eating, moving, lying down; birds in the aviary raised to perch height) and the hero, sorted by depth.
- **Sunlight** through the greenhouse glass: faint slanting shafts across the beds.

@@ "for (const [id, o] of ["
**Which buildings**: the coop, barn, rabbitry, aviary and greenhouse are marked `isoBig`, each one room covering the whole map.

@@ "layer('castleRender', 'isoBig@12521'"
**Drawing** (a [[hooks-and-layers|layer]] on `castleRender`): the doorways in the front wall are found once by scanning for exit tiles, then `bigRender` draws the building (except in cutscenes).

@@ "'castleUpdate',"
**Steering** by screen direction ([[towns/2180-isometric-inns.js]]) applies while moving, by marking the map isometric (`IM.iso`) just for the movement step and unmarking it in `finally`. Big rooms can't be zoomed, count as 3× scenes, and bumping into their fixtures does something.
