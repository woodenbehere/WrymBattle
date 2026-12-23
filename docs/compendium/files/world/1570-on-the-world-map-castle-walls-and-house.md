---
title: Going behind things on the world map
summary: Everyone on the world map (the party on foot or riding, a waiting horse, the parked airship, the boat) is drawn from back to front, and walls, houses, mountains, forests and landmarks hide whoever is behind them.
shots: behind-wall overworld
---
The world map is **one flat picture**: the ground is drawn first, then the party on top. Left at that, someone walking just north of a wall would appear to stand **on** it. The classic 2D cure is to **draw the front parts again**: after each figure, copy the bits of the picture that stand in front of it over the top.

Version 3.108 did this for walls and houses, for someone on foot, and the Sky Tree and the Tower of Aether each had a version of their own. Riding was never covered, nor were mountains, trees, villages or castles. Version 3.270 replaced all of it with this one rule.

@@ TALL
### Which tiles stand up

**`TALL`** lists the tiles that hide you, by kind: walls, houses, rock (mountains and the cave mouths in them) and trees.

**`tallBelow(at, tx, row)`**: does the tile below this one stand in front of someone in this row? Usually yes if it's tall. The exception is a wall, ridge or wood that **carries on up past them**: then they're beside it, and hiding their side would look wrong. So the tile level with them must not be of the same kind. Houses each stand alone, so they always count.

@@ standing
### The landmarks' outlines

Castles, villages and Ember Peak aren't tiles: they're pictures painted across several. To hide someone properly the game needs each one's exact **outline**.

**`landmarksStanding()`** gets them without a second set of drawings. Everything on the map is painted with coloured rectangles (`fillRect`), so the landmarks' own painting code is run once with a **pretend canvas** (`outline`) that paints nothing and just writes the rectangles down. Change a castle's picture and its outline changes with it. Features that paint their own places (the homestead, the far isles, the Sky Tree) add theirs through `WORLD_STANDING`. The list is kept until the map is painted again.

**`landmarkMask`** turns the rectangles into a small black-and-clear picture, the **mask**, and notes its `base`: the line on the ground it stands on. `covers` says whether a point is hidden behind something big.

@@ coverCv
### Hiding one figure

**`coverFigure(F)`** is given a figure: where it is on the map, and a box around it (left, top, width and height from its feet). It works out that box in the world picture's own pixels, taking the camera and the zoom into account, then:

1. **Tiles.** For each tile the box touches, in the row below the figure: if it stands in front, that part of the picture is copied over the figure. A house copies only the house, not the grass round it.
2. **Landmarks.** Any whose base is further down the screen than the figure's feet, and which touches the box, is in front. The box is copied from the world picture onto a small spare canvas, everything outside the mask is erased (`destination-in` keeps only what overlaps), and the result is drawn over the figure. The colours come from the finished picture, so snow and autumn leaves are right.
3. **Hidden completely?** Right behind a castle or the Tower of Aether you'd vanish, so the figure is drawn once more at 35% opacity: a faint shape through the wall.

Only a small box is copied each frame, so the cost is around a tenth of a millisecond.

4. **The homestead** isn't part of the world picture (it changes whenever you build or plant), so `hideBehindHomestead` in [[world/3190-the-homestead-on-the-world-map.js]] covers a figure north of it with its own picture.

@@ drawMapFigures
### Everyone, back to front

**`drawMapFigures()`** lists who's on the map, sorts them by how far down it they are, and draws each, then hides it. The order matters: someone north of a wall is drawn and hidden first, so a ship parked **south** of the same wall is drawn after, in front of both. This is the **painter's algorithm**, the same idea the isometric rooms use ([[maps-and-isometric|Maps and the isometric view]]).

Flying the airship you're above everything, so it's drawn last and nothing hides it.
