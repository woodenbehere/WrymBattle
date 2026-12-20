---
title: St. Joseph's statue and the lily garden
summary: Version 3.113 balanced Our Lady and her roses with St. Joseph holding the Christ Child, in a bed of white lilies, on the other side of Coralhaven's church door.
shots: map_coralhaven
---
@@ ^
**`LILY_BEDS`** and **`JOSEPH_AT`**: the garden's tiles, left of the church door, mirroring the rose garden ([[towns/0810-steeple-drawn-over-walkers-behind-it.js]]); Coralhaven's `build` makes them solid.

@@ lilyGardenArt
**`lilyGardenArt(c)`**:

- **Soil and stone edging** under every tile.
- **`lily(X, Y)`**: one white lily: a stem, a white trumpet of petals and a yellow centre.
- **`bed(X, Y, s)`**: green strap leaves, a few taller stalks, and a dozen lilies, with one in seven left as a **bud** instead, chosen by `(i + s) % 7` where `s` comes from the bed's position, so the beds differ.
- **St. Joseph**: a white statue (to match Mary's) with a gold halo, white hair and beard, a brown mantle, a **lily staff** (his traditional emblem) in his right hand, and the **Christ Child** on his left arm with his own small halo; a lily on each side of the pedestal.

The code comments name each part of the figure.

@@ "dov7 =>"
Painted over Coralhaven's ground after the normal drawing.

@@ "MAPS.coralhaven.npcs.push({"
Talking to the statue (an invisible `blank` person on its tile) gives a short reflection on St. Joseph.
