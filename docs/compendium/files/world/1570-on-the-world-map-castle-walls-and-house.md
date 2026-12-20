---
title: Walking behind castle walls
summary: On the world map, walls and houses in the row in front of the hero are drawn over him, so walking along a wall puts him behind it rather than on top of it.
---
The world map is drawn flat: the ground texture first, then the hero on top. Walking along the **outside** of the castle's south wall, he would appear to stand **on** the battlements. Version 3.108 fixes that with a classic 2D trick: **redraw the parts of the scene that should be in front** of the character.

@@ ^
After the hero is drawn (not while camping, in the isle view or aboard a vessel):

1. **Which tiles?** The hero's on-screen box (20 pixels wide, from 22 pixels above his feet to 3 below) is converted to world tiles. Only tiles in rows **below** the hero's own row count (`row + 1`), because those are in front of him.
2. **Is there a wall or house** among them? If not, stop.
3. **Redraw.** The drawing is **clipped** to the hero's box, then each wall or house tile is copied again from the world texture (the current animation frame, `tex` or `tex2`) to its place on screen, covering the part of the hero behind it.

The clip means only the bit of wall overlapping the hero is redrawn, a handful of pixels a frame.
