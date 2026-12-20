---
title: The lily and rose gardens at street level
summary: Version 3.243 made St. Joseph's lily garden and Our Lady's rose garden into real gardens on Coralhaven's side-on chapel street: stone-edged beds, tall Madonna lilies, rose bushes, and a climbing rose round Mary's niche, all painted with seeded randomness so they look the same every visit.
shots: map_coralhaven
---
@@ ^
Coralhaven's streets are drawn side-on at street level ([[towns/streets/2540-coralhaven-at-street-level.js]]); each street is painted once into a canvas by `stPaint(id)`. This hook adds to the **chapel street**'s painting, drawing straight onto its 3× canvas (`setTransform(3, …)` so the code can work in game pixels).

**Seeded randomness**: `dbgRng('garden')` is a random number generator started from a fixed seed (the word "garden"), so the "random" placement of every petal and leaf comes out the same each time the street is painted. `r(a, b)` gives a number between `a` and `b`. `F` is the street's ground line.

**Small drawing helpers**: `rect`, `ell` (an ellipse, never smaller than 0.1 so it can't fail), `line` (a round-capped polyline) and `poly` (a filled polygon).

@@ "const bed = nx =>"
**`bed(nx)`**: a garden bed 52 pixels wide centred at `nx`: a shadow, dark soil with 22 random clods, and a low **whitewashed coral wall** in front with a highlight on top, a shadow below and joints every 6.5 pixels, plus end posts.

@@ "const leaf = (x, y, dx, dy, c) =>"
**`leaf(x, y, dx, dy, c)`**: a leaf as a four-point diamond from `(x, y)` to `(x + dx, y + dy)`, its width set by turning the direction a quarter turn (`dy × 0.25`, `−dx × 0.25`): a perpendicular offset, which makes any direction work.

@@ "const lily = (x, yb, h, face) =>"
**`lily(x, yb, h, face)`**: a **Madonna lily**: a stem leaning slightly (`face` is −1 or 1), three pairs of blade leaves up it, then the flower enlarged 1.55 times around its own centre (translate, scale, translate back): first a soft grey copy offset in four directions (so white petals stand out against the whitewashed wall), then five white petals forming a trumpet, gold stamens, and on tall stems a closed bud on a side shoot.

@@ "const rose = (x, y, s, c) =>"
**`rose(x, y, s, c)`**: a bloom as three overlapping ellipses (a darker outer layer, the main colour, a lighter centre) with a dark curved line suggesting a fold of petal.

**`bush(x, yb, w, h, cols)`**: 14 leafy ellipses in two greens, 6 pointed leaves, and roses scattered over it (about one per pixel of half-width) in the given colours.

@@ "const J = 120;"
**St. Joseph's garden** (centred at x = 120, between the diner and the chapel): a bed with banks of lilies either side of the pedestal, tallest at the back and leaning outwards, shorter ones in front with leaf clumps, and lilies climbing the sides of his niche.

@@ "const M = 232,"
**Our Lady's garden** (x = 232, the same distance on the other side of the chapel door): rose bushes in five shades of red and pink, two big and two small, and a **climbing rose** round her niche. The arch's path is built from three parts along a parameter `t` from 0 to 1: straight up the left side (until 0.35), a **semicircle** across the top (slightly flattened, × 0.9), and straight down the right. A green stem follows it, with leaf clusters at every point and roses at every other.

Finally, a few fallen **petals** on the cobbles: red and pink in front of Mary, white in front of Joseph.
