---
title: The Chapel of the Tide in isometric
summary: Version 3.196 rebuilt Coralhaven's chapel as an isometric room: the rose window and lancets in stained glass on the back walls, the red carpet up the aisle, and 3D pews, altar, tabernacle, confessional and holy water font, with coloured light falling through the windows by day and the Seraph's glow during the vision.
shots: map_chapel
---
@@ ^
**`ISO_PR`**: the isometric room currently being painted, so tile painters can work out a tile's place in the whole map. (It's declared here, but the farmhouse renderer, [[homestead/2200-the-isometric-farmhouse.js]], sets it.) **`CHAPEL_GLASS`**: six stained-glass colours.

**`chapelIsoPaint(a, K, v)`** paints the walls and floor, flat on the room's background:

- **The rose window**, high on the back wall over the altar: a pale stone surround, then two rings of eight coloured segments, each a **wedge** (a fan of points from the centre round 1/8 of the circle, `ring`), the outer ring's colours offset from the inner's; a gold centre and a white heart; and eight lead spokes. Its height is stretched by 1.1 because the wall's units are a little squashed on screen.
- **`lancet`**: a tall narrow window, two panes wide and four high, each pane coloured by its position, with lead between them. Two beside the rose window, and three down the left wall (drawn with `wx`, a shade darker).
- **The red carpet** up the aisle with gold edges, and the altar step.

@@ chapelPiece
**`chapelPiece(a, K, X, Z, tx, ty)`**: the chapel's solid furniture. The chapel's map marks all of it with the same wall character (`` ` ``), so this function tells them apart by **position** in the map (`tx`, `ty`):

- **The tabernacle** on its shelf, gold, with two doors, and the sanctuary lamp beside it.
- **The altar**: a white-clothed table three tiles wide, a red-and-gold frontal with a gold cross, and two candles in gold holders.
- **The pews**: one seat-width per tile, with ends only on the outermost tiles, so three tiles read as one pew. People sitting in it are drawn behind its back.
- **The confessional**: three bays, red curtains on the outer two (stripes for the folds, a gold rail) and a panelled door with a gold cross for Father Anselm in the middle, with a little lamp on top.
- **The holy water font**: a stone base, a slender stem, a basin, and blue water with a highlight.

Each returns its **depth** for sorting against the people in the room.

**In parts (v3.262).** So that no function runs past 150 lines, `chapelPiece` is split into named parts, each a function of its own just below it: `chapelPiecePews`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "HOME_TILE['`'] ="
The wall tile's painter is set to call `chapelPiece`, but only in the chapel. Elsewhere it draws nothing.

@@ "MAPS.chapel.isoHome = true;"
**The room**: one isometric room covering the chapel, with a stone checkerboard floor, white walls, `chapelIsoPaint` for its walls and floor, the door at the front, and two candle lights by the altar.

The chapel's flat artwork ([[towns/0770-the-chapel-of-the-tide-in-coralhaven.js]], [[towns/0800-the-tabernacle-and-sanctuary-lamp-and-th.js]], [[towns/0810-steeple-drawn-over-walkers-behind-it.js]]) is now seen only during cutscenes, when the isometric view steps aside (`S.cut`).

@@ chapelLight
### Light

After the room is drawn (`chapelLight`, which `homeRender` calls), using **`lighter`** compositing so colours add like light:

- **By day**, for each of the three side windows, three faint coloured bands (red, blue, gold) slanting across the floor from the wall: the sun shining through the glass.
- **During the vision**, the Seraph's pulsing golden glow and three circling specks (the same effect as `seraphGlow`).
- **The sanctuary lamp**: the same red glow and irregular flicker, the product of two sine waves, as the flat chapel.

