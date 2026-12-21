---
title: Diner floors in the isometric view
summary: Version 3.222.1: the floors you buy for a diner also show in the 3D isometric view, each pattern redrawn in perspective.
shots: map_diner_village
---
@@ ^
Each diner's isometric room is renamed to its map's id (`diner_village`), so its cached picture can be found and thrown away when the floor changes.

@@ isoDinerFloor
**`isoDinerFloor(a, K, W, D, k)`**: the patterns again, in **floor coordinates** (x across, z back, y up = 0), drawn with the isometric kit's flat shapes (`K.q`, a four-cornered shape in 3D; `T` fills a rectangle of floor), so they're projected into perspective automatically:

- **Checker**: half-unit squares in two colours, then grout lines along both directions.
- **Terracotta**: inset clay tiles in three shades (picked by `(i × 7 + j × 3) % 3`, a fixed scramble), each with a lighter back edge.
- **Herringbone**: each board a slanted parallelogram, alternate boards leaning opposite ways, with dark lines between the rows.
- **Harlequin**: a teal diamond per square unit, with a lighter facet.
- **Flagstone**: rows of slabs of random widths (from `hdRand(77)`, a **seeded** random generator, so the same slabs appear every time), each row offset by half, with a light edge.

@@ "'isoShell',"
After the room's shell is drawn, the bought floor is painted over the standard one.

@@ "dOv.addEventListener("
Choosing a floor throws away every diner's cached room picture so it's repainted.
