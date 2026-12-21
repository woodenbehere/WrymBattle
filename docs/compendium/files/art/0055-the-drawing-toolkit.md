---
title: The drawing toolkit
summary: The painters and colour helpers all the hand-drawn art is made with: pShade and hdMix for colours, hrPaint for pixel figures, hdPaint for smooth shapes snapped to a palette, hdRand, and hrKeep/hrEnsure to survive phones wiping canvases.
---
Every hand-drawn picture in the game (heroes, monsters, dragons, summons, townsfolk, animals, furniture, the fishing scene) is made with the few tools in this file. They were first written next to the scene that needed them (the portraits, the battle heroes, the summons, fishing) and gathered here in v3.259, so there is one file to read. They are all plain function declarations, which JavaScript **hoists** (makes available before the line that defines them), so it doesn't matter which file runs first. The ideas behind them are in [[hand-drawn-art|Hand-drawn art]].

@@ pShade
**`pShade(hex, k)`** lightens or darkens a colour.

The colour is split into red, green and blue (0–255 each) the same way as `greyOf`. Then each channel goes through `f`:

- `k > 0` moves the channel `k` of the way toward 255: `v + (255 - v) * k`. So `pShade(c, 0.3)` is 30% of the way to white.
- `k < 0` scales the channel down: `v * (1 + k)`. So `pShade(c, -0.3)` keeps 70% of each channel, 30% darker.

The result is clamped to 0–255, rounded, and turned back into a `#rrggbb` string (`toString(16)` writes hexadecimal; `padStart(2, '0')` makes `a` into `0a`).

Because it works from the base colour, a design can say "the shadow of the cloak" as `pShade(cloak, -0.3)` and it stays right when the cloak's colour changes with a promotion or a recolour.

@@ hdMix
**`hdMix(a, b, t)`**: a colour `t` of the way from colour `a` to colour `b` (0 is `a`, 1 is `b`), by mixing each of red, green and blue.

@@ hrPaint
**`hrPaint(W, H, oy)`** sets up a painting: `C` holds the colour of each pixel and `g` a tag letter for what part it belongs to (`'.'` when empty). `oy` shifts everything down, so a design drawn for a 42-pixel-tall hero lines up at the bottom of a taller canvas.

`set(x, y, c, t)` is the one place pixels are written: coordinates are rounded, the vertical offset added, anything outside the canvas ignored, and the tag stored (`'x'` if none is given).

@@ hrPaint / const line =
**`line`: Bresenham's line algorithm.** To draw from `(x0, y0)` to `(x1, y1)` with no gaps and no doubled pixels, it steps one pixel at a time. `dx` is the horizontal distance and `dy` the vertical one (made negative, which simplifies the arithmetic); `sx` and `sy` are the step directions. `e` is a running error: how far the drawn pixels have drifted from the true line. Each step, doubling the error and comparing it to `dy` and `dx` decides whether to step across, down, or both. It uses only whole-number addition, which made it the classic way to draw lines on early computers.

@@ hrPaint / const a = {
**The toolkit `a`**, handed to each design:

- `px` and `line` as above, and `rect` for filled rectangles.
- `poly(points, c, t)`: a filled polygon. For every pixel in the polygon's bounding box it runs the **even-odd test**: imagine a line from the pixel going right, and count how many polygon edges it crosses. An odd count means the pixel is inside. The `for (i = 0, j = p.length − 1; …; j = i++)` loop walks every edge from point `j` to point `i`. Afterwards the outline is traced with `line` so thin parts aren't lost.
- `ell(x0, y0, x1, y1, c, t)`: a filled ellipse inside a box, using `u² + v² ≤ 1` where `u` and `v` are a pixel's distance from the centre divided by the radii (`1.02` lets edge pixels in, for a fuller shape).
- `has(x, y)`: is something already drawn there?

@@ hrPaint / face(x, y, o)
**`face(x, y, o)`**: a face looking left, 8 pixels across. For each eye: lashes on top, the white and the iris in the next rows, and the lash colour (or a glow colour, for Morrow) at the outer corner. Feminine faces (`fem`) get extra lashes flicking out and pink blush; others can get brows. A two-pixel shaded nose sits between the eyes, and a mouth below (rose-coloured for `fem`) unless `noMouth`.

@@ hdPaint
**`hdPaint(wl, hl, o)`: the painter.** Makes a canvas `wl × hl` game pixels in size at 3× (`K = 3`), with a transform so designs are written in game units; `o.tx`/`o.ty` move the origin (so a fish can be drawn centred on 0, 0).

`use(c)` records every colour the design uses: that set becomes the palette.

**The toolkit**, given to the design's `o.draw(a)`:

| Tool | Draws |
|---|---|
| `a.P(points, c)` | a filled polygon |
| `a.E(cx, cy, rx, ry, c, rot)` | a filled ellipse, optionally rotated |
| `a.R(x, y, w, h, c)` | a rectangle |
| `a.L(points, width, c)` | a line through points with round ends and joins |
| `a.B(points, width, c)` | a smooth curve through points: each point is a control point, and the curve passes through the midpoints between them (quadratic curves), so it bends smoothly without corners |
| `a.clip(points, fn)` | draws `fn`'s shapes only inside a polygon (for stripes and spots that stay inside a fish's body) |
| `a.dot(x, y, c)` | one real pixel, snapped to the 3× grid |
| `a.g` | the raw canvas context, for anything else |

**In parts (v3.262).** So that no function runs past 150 lines, `hdPaint` is split into named parts, each a function of its own just below it: `hdPaintCanvas`; `hdPaintQuantize`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ hdPaint / if (o.quant !== false && pal.size) {
**Snapping to the palette** (unless `quant: false`). The pixels are read back:

1. Pixels less than about 43% opaque (alpha below `o.cut`, 110 of 255 by default) become fully transparent; all others fully solid. No soft edges.
2. Each solid pixel's colour is replaced by the **nearest colour the design used**. "Nearest" is measured as `2·Δred² + 3·Δgreen² + Δblue²`: green differences count most and blue least, roughly matching how bright each looks to the eye, so a shade that's close in brightness wins.

Smooth curves and anti-aliased edges are thereby turned into a picture made only of the artist's chosen colours, which is exactly what hand-made pixel art is.

While visiting every pixel it also notes the **box** the solid pixels cover (`cv._bb`, when there's no outline to add). The isometric furniture pieces use it to trim themselves without reading the canvas back a second time.

@@ hdPaint / if (o.out) {
**The outline** (with `o.out`): every empty pixel touching a solid one becomes the outline colour: with `ow: 2`, anything within two pixels (including diagonals), otherwise just the four neighbours. The result is protected against phones wiping it (`hrKeep`).

@@ hdRand
**`hdRand(seed)`**: a seeded random number generator (Park–Miller: multiply by 16807, keep the remainder after dividing by 2³¹ − 1). The same seed always gives the same sequence, so "random" details like scale patterns or speckles come out identical every time a picture is painted.

@@ hrKeep
**Guarding cached pictures.** Phones can wipe small cached canvases while the app is in the background, and the picture comes back blank. Two functions guard against it (they're used for every cached picture in the game, not just summons):

**`hrKeep(cv, data)`** saves a copy of the canvas's pixels on the canvas itself (`_keep`), and finds the first clearly solid pixel (alpha over 200) to use as a **probe** (`_probe`).

@@ hrEnsure
**`hrEnsure(cv)`** is called before drawing a cached picture. At most once a second per canvas, it reads the probe pixel; if it has gone transparent, the canvas was wiped, so the saved pixels are put back (and the size restored if that was lost too). Cheap enough to call every frame.
