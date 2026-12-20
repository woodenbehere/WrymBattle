---
title: Sorting people against long furniture
summary: A fix to isometric depth sorting: someone standing beside a counter, the kitchen island or a long table is sorted against each tile of it by where they actually are, so nothing in front of them is drawn behind and nothing behind is drawn over them.
shots: map_farmhouse
---
@@ ^
**The problem**: depth sorting uses one number per thing, `X + Z`. That works for things a tile wide, but a person standing beside a long counter can be **in front of** one end of it and **behind** the other. One number can't say both, so someone would be drawn over a counter they stood behind, or vanish behind one they stood in front of.

**`isoDepthFix(items)`**: for each person (an item with a position, `hx`, `hz`), every one-tile furniture piece that knows its tile (`b`) is checked:

1. Two screen-friendly coordinates: **`u = X − Z`** is the horizontal position on screen, **`d = X + Z`** is depth.
2. A tile from `x0` to `x1` and `z0` to `z1` covers horizontal positions from `x0 − z1` to `x1 − z0`. Tiles that don't overlap the person horizontally (with a little slack for their width) or are far away in depth are skipped.
3. At the person's horizontal position, the tile's **front edge** has depth `df = 2 · min(x1, z1 + u) − u`. (Along the edge `X = x1`, depth is `2 · x1 − u`; along the edge `Z = z1` it's `2 · z1 + u`; the front edge is whichever comes first.)
4. If the person's depth is at or beyond that front edge, they're **in front** of this tile, so they must draw after it (`lo` is raised to its depth); otherwise they're **behind** it and must draw before it (`hi` is lowered).

Finally the person's depth is nudged to just above `lo`, or just below `hi` if that's also required, by a thousandth.

The furniture tiles are marked by `homePaint` ([[homestead/2200-the-isometric-farmhouse.js]]), which records `b` (the tile) for pieces that use the default depth.
