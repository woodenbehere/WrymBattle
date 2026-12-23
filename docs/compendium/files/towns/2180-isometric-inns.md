---
title: Isometric inns
summary: Version 3.187 rebuilt every inn as a pair of little dioramas seen from above at an angle with the front walls cut away: the tavern hall downstairs and the guest room upstairs. This file introduced the isometric toolkit the castles, the chapel and the homestead later reused: the projection, a painter's kit of 3D boxes, cylinders and walls, furniture cut into pieces for depth sorting, and steering by screen direction.
shots: inn_village inn_highmere inn_coralhaven inn_stormhaven
---
@@ ^
### The projection

Each room is a 3D space measured in tiles: **X** runs right-and-down along the left wall, **Z** runs left-and-down along the right wall, **Y** is height. **`isoP(v, X, Y, Z)`** turns a 3D point into a screen point:

- screen x = x0 + (X − Z) × 10
- screen y = y0 + (X + Z) × 5 − Y × 9

Moving one tile in X goes 10 pixels right and 5 down; one tile in Z, 10 left and 5 down; one unit of height, 9 pixels up. The 2:1 ratio of `ISO_A` to `ISO_B` gives the classic pixel-art isometric look. **`ISOV`** holds each view's size (`W` wide, `D` deep, `RH` room height) and where its origin sits on screen; `s` scales a view up.

@@ "const HALL_TABLES = ["
**`HALL_TABLES`** and **`ROOM_BEDS`**: where tables and beds are.

@@ isoGrid
**The maps underneath**: the dioramas are only pictures; walking still uses an ordinary tile grid. **`isoGrid(W, D, fn)`** makes one with a solid border, and `fn` fills in the furniture using the inn's tile characters (`INN_TILES` from [[towns/2150-walk-in-inns.js]]), so bumping into the bar, the piano or a bed works exactly as before.

@@ isoHallGrid
**The hall** (12 × 10): the bar along the back, the **stairs up** (`U`, at 7–8 on the back wall), the piano, four tables, the fireplace, the desk, a plant, and the open front with the door.

@@ isoRoomGrid
**The guest room** (10 × 7): five beds, four nightstands between them, the wardrobe, a plant, and the stairs down (`N`).

@@ isoKit
### The painter's kit

**`isoKit(v)`** returns drawing helpers that take 3D coordinates and paint with the hand-drawing kit at 3× ([[minigames/fishing/2130-hand-drawn-fishing.js]]):

- **`q(a, pts, c)`**: a flat polygon from 3D corners.
- **`box(a, x0, x1, y0, y1, z0, z1, c, top)`**: a solid block. Only the **three faces you can see** are drawn: the right side (+X, darkest), the front (+Z) and the top (lightest, or the `top` colour). Shading each face differently is what makes it look solid.
- **`disc`**: a flat circle on the floor, which looks like an ellipse in isometric view. Its radii are `1.414 × 10 × r` across and `1.414 × 5 × r` down (√2, because a circle's width runs diagonally across the tile grid).
- **`cyl`**: an upright cylinder (a candle, a keg, a stool leg): a dark bottom ellipse, a rectangle for the side with a highlight strip, and a light top ellipse.
- **`wz`** and **`wx`**: rectangles on the back walls (the wall at Z = 0 and the wall at X = 0), for shelves, windows and pictures.

@@ "const pieces = [];"
**`piece(z, draw)`**: furniture painted as a separate **piece** with a depth `z`, so people can walk in front of and behind it. Each is painted onto a full-screen transparent canvas, then **cropped** to the pixels actually used, and only that box is kept. The piece remembers its position and depth.

**`paintBounds(cv)`** gives that box. `hdPaint` has already visited every pixel to snap the colours and noted the box as it went (`cv._bb`), so usually nothing more is read. Only for a picture painted without snapping are the pixels read back and every alpha value (every fourth byte) scanned for the smallest box containing them. Reading pixels back from a canvas is slow (it can force the browser to move the canvas off the graphics card), so skipping the second read makes entering a room quicker.

@@ isoShell
### The room's shell

**`isoShell(a, K, v, st, o)`**: everything that never moves, painted into one background picture:

- A dark backdrop and a soft shadow under the room.
- **The floor slab's cut edges** at the front, in the trim colour, so it reads as a cut-away model.
- **The floor**: planks in half-tile rows, three alternating shades, joints every 3 tiles offset row by row (`(i × 1.7) % 3`), or a checkerboard for rooms that want one.
- **A rug**, as nested rectangles (a border, then the field, then a pattern).
- **The two back walls**: wallpaper with stripes, a wainscot (wood panelling along the bottom), a cap rail, and a pale **cut edge** along the top and ends, like a sliced dollhouse.

@@ isoPaintHall
### The tavern hall

**`isoPaintHall(st)`**, in the inn's own colours (`INN_STYLE`):

- **On the walls**: bottle shelves behind the bar (seven bottle colours, picked by position) and the inn's sign; the archway with stairs going up; the piano with its bench and a landscape painting; a window, the stage with red drapes, the stone fireplace; wall sconces; a doormat at the open front.
- **As pieces**: the bar counter in five sections (with a brass rail and mugs, a jug, a candle), tables with chairs and candles, the piano, the desk, the plant, the stage.

Each piece's depth is the **X + Z** of its front corner: further back and further left draw first.

**In parts (v3.262).** So that no function runs past 150 lines, `isoPaintHall` is split into named parts, each a function of its own just below it: `isoPaintHallShell`; `isoPaintHallFurniture` (furniture cut into per-tile pieces so people sort in front of and behind it). Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "const QUILT_C = ["
### The guest room upstairs

**`QUILT_C`**: the five beds' quilt colours, one per hero.

@@ isoPaintRoom
**`isoPaintRoom(st)`**: a window over the street, pictures, and as pieces: five beds (frame, mattress, pillow and quilt), four nightstands with lamps, the wardrobe and a plant.

@@ makeInn
### The maps

**`makeInn(town, back)`** builds an inn as two maps (it replaced the first, single-room inn): `inn_<town>` (the hall) and `innr_<town>` (the room), joined by the stairs (`links`). Each paints its diorama on entry (`isoArt`).

@@ isoHallNpcs
**`isoHallNpcs(town)`**: the same people as the original inn ([[towns/2150-walk-in-inns.js]]), moved: the barkeep, clerk, bard, pianist and drunk to set spots, the dancer and traveller given new areas to wander, everyone else to free seats in turn. The maid works upstairs.

@@ "em0 =>"
`ensureMap` builds an inn from either of its ids. Leaving drops the painting to free memory.

@@ isoPerson
**`isoPerson(c, v, spr, X, Y, Z, o)`**: drawing anyone in a painted room, gathered here from six hooks (v3.262), outermost first:

- A hero **sitting about on the farm** is drawn seated (`isoPartySeated`); otherwise the figure is drawn and Morrow's missile added (`isoMissileCharge`). Either way the hero's place on screen is noted for their speech bubble.
- **`isoPersonLifted`**: while the hero jumps, the figure is drawn raised.
- **`isoPersonPosed`**: the hero sitting on a chair or bench (`drawSeatedHero`), or lying on a bed.
- **`isoPersonDrawn`**: animals have their own pictures (`drawIsoAnimal`, `drawIsoHen`); everyone else is a figure (`isoFigure`, below).

@@ isoFigure
### Drawing a frame

**`isoFigure(c, v, spr, X, Y, Z, o)`**: draws someone standing at a 3D point: a soft shadow ellipse on the floor, then the sprite, scaled so every sprite is 15 pixels tall (small sprites are enlarged). If the person has a 3× detailed sprite and a pose (walking, facing back), the detailed pose is drawn instead (`hrDrawPose`).

@@ isoRender
**`isoRender()`**:

1. **The shell**, as one image.
2. **Depth sorting**: a list of everything else to draw (each furniture piece, each person, the leading hero, the sleeping party), each with a depth **X + Z**, sorted from back to front and drawn in that order: the *painter's algorithm*. People get a tiny extra (`+ 0.05`), so someone at the same depth as a table draws in front of it. People on the **stage** are raised 0.4 units.
3. **The hero**: its screen position is saved (`S.pScreen`) for speech bubbles, and if the hero walks into the lower part of the screen, messages move to the top so they don't cover him.
4. **Sleeping**: while resting, each hero lies in a bed, clipped to the bed's outline so the quilt covers them, with floating "z"s.
5. **Light**: warm glows around every lamp, candle and the fire, drawn with **`lighter`** compositing (colours add together, like real light), 1.6 times stronger at night.
6. **Flames**: candle flames, the hearth fire (tongues of quadratic curves with rising sparks), stage footlights, **music notes** from the bard and (in the evening) the pianist.
7. **The inn's name** on the sign, slanted to lie on the back wall: `transform(1, 0.5, 0, 1, …)` is a **shear** that moves each point down by half its x, matching the wall's slope.

The camera offset is set to zero: the diorama always fills the screen exactly.

**In parts (v3.262).** So that no function runs past 150 lines, `isoRender` is split into named parts, each a function of its own just below it: `isoRenderRoom`; `isoRenderFlames`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "layer('castleRender', 'iso@11780'"
A [[hooks-and-layers|layer]] on `castleRender` draws isometric rooms with `isoRender` and **doesn't call `next()`**, so the flat tile drawing is skipped.

@@ isoSteer
### Steering by screen direction

On a flat map, "up" moves north. In an isometric room, pressing **up** should move *up the screen*, which is diagonally back into the room: both X and Z decrease. So in isometric rooms, `isoSteer` (which `castleUpdate` calls for every step in a room) converts the screen direction into grid directions:

- `gx = sx / (2 × 10) + sy / (2 × 5)` and `gz = −sx / (2 × 10) + sy / (2 × 5)`

This is the projection run backwards (the **inverse** of the 2 × 2 matrix in `isoP`). The keys are then temporarily released and the converted direction passed as a joystick direction (`steer`), the normal movement runs, and the keys are restored in `finally`. A touch joystick's direction is converted the same way.

**Diagonal bumps**: moving diagonally on the grid, you can slide along furniture without ever walking straight into it. So if one axis didn't move and the tile that way is something you can use (a person, a chest, furniture), it counts as **bumping into it**, at most once every 1.4 seconds per tile.

@@ "const irC = innRest;"
**Waking up**: after paying for a night you wake upstairs in the guest room (its greeting briefly replaced to say so).

Not if a dream has begun (`S.flags.vision`, [[art/0790-sister-marisol-wears-a-black-and-white.js]]): putting the party back in bed would end it.
