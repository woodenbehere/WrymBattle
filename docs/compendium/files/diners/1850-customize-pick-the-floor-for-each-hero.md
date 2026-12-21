---
title: Customizing a diner's floor
summary: Version 3.154 added a Customize tab: buy a new floor for each diner (classic checker, cherry checker, terracotta, herringbone oak, harlequin or flagstone), once per diner, and switch between the ones you own for free.
shots: map_diner_village
---
@@ DFLOORS
**`DFLOORS`**: the floors, each with a name, description and price.

@@ dFloorPaint
**`dFloorPaint(k, tx, ty, f)`**: paints one 16 × 16 floor tile in the top-down view, each a small exercise in **pattern-making** with rectangles:

- **Checker** (black and white, or red and cream): four 8 × 8 squares, the colour chosen by `(x + y) % 2`, which alternates in both directions. A faint line along the top suggests the edge of the tile.
- **Terracotta**: pale grout, then four 7 × 7 clay tiles inset by a pixel, one in three a darker clay (by position, so it's random-looking but fixed), each with a light top edge.
- **Herringbone oak**: boards drawn as **diagonal runs of pixels**, going one way in the top half and the other way in the bottom half (the offsets `o + j` and `o + 16 − j`, wrapped with `% 16`), so they meet in the zig-zag of parquet; alternate boards in two shades.
- **Harlequin**: a cream tile with a teal **diamond**, built from horizontal lines that grow to the middle (`j × 2` wide) and shrink after; neighbouring tiles alternate two teals.
- **Flagstone**: grey slabs of different sizes, laid so the joints don't line up from one tile to the next (wide slabs on even columns, two narrower ones on odd), in three shades.

It returns `false` for the original wood, so the ordinary floor is drawn.

@@ dinerFloorTile
**`dinerFloorTile`**: the current diner's floor, if it has one bought.

@@ dinerFloorTiles
**`dinerFloorTiles`** (one of `drawExtraTile`'s extra tiles): every plain floor tile in a diner is painted with it.

@@ dFloorPrev
**`dFloorImg(k)`**: a **preview** of each floor, 3 × 2 tiles painted onto a small canvas and turned into an image address (`toDataURL`), made once and kept, for the list.

@@ dinerDecor
**`dinerDecor(t, D)`**: each floor with its preview, name and description, and **Installed**, **Install** (owned) or **Buy**.

@@ "'drawDiner',"
The **Customize** tab shows it.

@@ "dOv.addEventListener('click', e => {"
**Buying or installing**: pay if it isn't owned yet (and add the cost to the diner's investment, with its upgrades, so the balance sheet counts it), set the floor, and if you're standing in that diner, **rebuild** its map and redraw its tile picture so the new floor appears at once.
