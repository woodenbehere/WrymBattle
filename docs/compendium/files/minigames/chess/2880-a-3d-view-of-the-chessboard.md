---
title: A 3D view of the chessboard
summary: The board drawn in 3D: a rotating, tilted camera, turned wooden pieces built from side profiles, and taps and drags in 3D.
shots: chess-3d
---
Version 3.238 added a 3D view of the board: a tilted camera you can spin, and wooden pieces built like a woodturner's, from side profiles. The longest drawing function, `chIsoPiece`, is explained as a whole.

@@ ^
v3.238: the 3D board. `CHI` holds the camera: the current and target rotation angle (`ang`, `target`), the tilt (`phi`, about 52°), the size of one square in pixels (`k`), the centre of the picture, and a drag in progress. Whether 3D is on is kept in `CHP.iso`, with the rest of your chess.

@@ chIsoProj
**chIsoProj(bx, bz, y)** turns a point on the board (column `bx`, row `bz`, height `y`) into a screen position. Centre the board on its middle (−4), rotate it around the vertical axis by the angle `a` (the usual 2D rotation with cos and sin), then tilt it: depth `z` is squashed by sin(tilt) and height lifts the point up by cos(tilt). It also returns the depth, used to draw far things first.

**`chIsoAng()`** is the angle everything is drawn at: the camera’s own, and half a turn more when you have Black (v3.288), so that your pieces are always the near ones.

@@ chIsoUnproj
**chIsoUnproj(sx, sy)** does the reverse for a point on the board’s surface (height 0): from a tap on the screen back to a board position. Undo the tilt, then rotate back by −angle. This is how a tap in 3D finds its square.

@@ "// #region a turned piece: drawn as a solid of revolution from a profile…"
**CHI_PROF**: each piece’s side profile, as a list of [radius, height] points from the base up, like the outline a woodturner follows. A pawn is a wide base, a narrow stem, a collar and a ball.

@@ chIsoPiece
**chIsoPiece** draws one turned wooden piece. Project its base to the screen, choose cream or dark wood, draw a soft shadow, then build the silhouette: walk up the profile on the left side and back down the mirrored right side, and fill it with a left-to-right gradient so it looks lit from the upper left. An ellipse gives it a rounded bottom rim. (The rest of this function, past the lines quoted, adds the rings, the knight’s head and the crowns.)

**In parts (v3.262).** So that no function runs past 150 lines, `chIsoPiece` is split into named parts, each a function of its own just below it: `chIsoPieceBase`; `chIsoPieceBody` (body: the outline from the profile, each side mirrored, filled with a soft left-to-right shade); `chIsoPieceTop`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

**Other sets (v3.287).** The boxwood pieces keep their own shades. For any other set, the dark side, the highlight and the ink are made from its flat color with `pShade`.

@@ chDrawIso
**chDrawIso()** draws the 3D scene. The angle eases toward its target each frame (18% of the gap), so turning is smooth. The canvas is drawn at 3× detail. A warm background and lamp glow, an oval table, then the board as a raised slab: only the sides facing the camera are drawn (a side whose middle is further away, `mid < 0`, is skipped). After this come the squares, highlights and pieces, sorted back to front.

The squares, the rim and the edge take the colors of the board you chose. The labels say who has which side.

**On an upright phone** (v3.289) only the middle of the picture shows, so the size of a square (`CHI.k`) is worked out from the angle: a board seen corner-on is wider than one seen straight, so it's drawn a little smaller while it turns.

@@ chDraw
The hook that switches views: when 3D is on, draw the 3D scene, then run the old flat `chDraw` with its painting turned off (its `fillRect`, `drawImage`, `fillText` and `fill` temporarily do nothing). That way the flat code still updates the names, score line and messages without painting the flat board over the 3D one. When 3D is off, the flat board draws as before at 3×.

@@ chIsoUi
**chIsoUi()** adds the 3D buttons once per game: a toggle (“3D view”/“Flat view”) and two turn buttons that rotate the board in 45° steps. Both choices are kept (`CHP.iso`, `CHP.ang`), for every save slot and the title screen.

@@ "const cvs = H.cvs,"
Touch in 3D. A press starts a possible drag; moving more than 6 pixels sideways turns it into a spin (the angle follows your finger). A press without a drag is a tap: first try the square under the finger (`chIsoUnproj`); if that square is empty, try the tall piece drawn in front of it (each piece records its on-screen box in `CHG.hits`, and the nearest one wins). Then it’s an ordinary `chTap`, so all the rules above apply unchanged.
