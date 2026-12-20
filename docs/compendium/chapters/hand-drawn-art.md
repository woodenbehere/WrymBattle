---
title: Hand-drawn art
summary: The two painters behind every detailed picture, and how heroes, monsters, dragons and summons are built with them.
shots: battle_wyrm battle_ogre_salamander_bogfrog battle_mandrake_bat_imp fishing-fight
---
From version 3.179 on, the game's characters were redrawn "by hand": each design is a function that draws shapes (rectangles, polygons, ellipses, curves) at three times the old detail. Two small painting toolkits do the work. Both draw onto a hidden canvas once; the result is cached and copied each frame (see [[graphics-basics|How the game draws]]).

## Painter 1: hrPaint, a pixel grid

`hrPaint(W, H, oy)` in [[art/heroes/2080-hand-drawn-battle-sprites.js]] gives a design an empty grid of colours, `W` wide and `H` tall, and a set of drawing tools that set grid cells:

| Tool | Draws |
|---|---|
| `a.px(x, y, c)` | one pixel |
| `a.rect(x, y, w, h, c)` | a filled rectangle |
| `a.line(x0, y0, x1, y1, c)` | a one-pixel line, using **Bresenham's algorithm**: it steps along the longer direction one pixel at a time and keeps an error count to decide when to step sideways, so the line never has gaps or doubled pixels |
| `a.poly(points, c)` | a filled polygon: for every pixel in its bounding box, it counts how many edges a line to the right would cross (odd means inside), then traces the outline |
| `a.ell(x0, y0, x1, y1, c)` | a filled ellipse inside a box: a pixel is in if `u² + v² ≤ 1`, where `u` and `v` are its distances from the centre divided by the radii |
| `a.face(x, y, o)` | a small face looking left: two eyes with lashes and irises, brows or feminine lashes and blush, a shaded nose and a mouth |

Each cell also remembers a *tag* (`g`), a letter for what part it belongs to (hair, cloth, skin), so later steps can shade or sparkle only certain parts. The five heroes' battle sprites (`HR_ART`) are drawn this way, 36 pixels wide, and so are their walking poses ([[art/heroes/2210-heroes-walk.js]]). Because the result is still a grid of exact colours, it stays true pixel art: every pixel was put there on purpose.

## Painter 2: hdPaint, vector shapes snapped to a palette

`hdPaint(w, h, o)` in [[minigames/fishing/2130-hand-drawn-fishing.js]] (it was written for the fishing scene and then used everywhere) works differently. It uses the canvas's own smooth vector drawing at 3× scale:

| Tool | Draws |
|---|---|
| `a.P(points, c)` | a filled polygon |
| `a.E(cx, cy, rx, ry, c, rot)` | a filled ellipse, optionally rotated |
| `a.R(x, y, w, h, c)` | a rectangle |
| `a.L(points, width, c)` | a line through points, with round ends |
| `a.B(points, width, c)` | a smooth curve through points (quadratic curves between the midpoints) |
| `a.clip(points, fn)` | draws `fn`'s shapes only inside a polygon, used for patterns like scales and stripes |
| `a.dot(x, y, c)` | one 3×-pixel |

Smooth drawing on its own would give soft, blurry edges and in-between colours, which isn't pixel art. So when the design has finished, hdPaint **quantises** the picture:

1. Every colour the design used is remembered (`use(c)`).
2. Every pixel that's mostly transparent (alpha below about 110 of 255) is made fully transparent; every other pixel is made fully solid.
3. Each solid pixel is snapped to the **nearest colour the design used**, measuring distance with green counted most and blue least, roughly how the eye judges brightness.
4. Optionally, a dark **outline** is added around the shape (one or two pixels wide).

The result looks hand-pixelled but was drawn with curves, which makes organic shapes (wings, tails, tentacles, fish) much easier to draw well. Monsters ([[art/monsters/2440-hand-drawn-monsters-part-1.js]] and the files after it), dragons, summons, townsfolk, animals and fish all use hdPaint.

## Monsters

Each monster design in `MON_ART` is a function `(a, C, pShade)`. `C('b', fallback)` reads a colour from the monster's palette, so one design serves every recoloured cousin. `monCanvas(def)` finds the design whose old pixel map matches this monster's (so a "frost wolf" that shares the wolf's map gets the wolf design), draws it once with hdPaint and caches it per palette. Its white hit-flash version is made by copying the picture and filling it white with `source-in`. The `drawMon` hook then draws the cached picture, flipped to face right, in place of the old pixel sprite.

## Dragons

The five great dragons ([[art/2650-hand-drawn-dragons.js]]) are the most complex pictures in the game. Each is drawn in **ten frames** of a wingbeat, with the head drawn separately in four jaw positions, so the jaw can open while the wings beat. The shapes use:

- `drgCurve`, a **Catmull-Rom spline**: a smooth curve that passes exactly through a list of points, used for necks and tails;
- `drgTube`, a row of circles along such a curve that shrink from one radius to another: a neck or tail with thickness;
- `drgScales`, rows of small arcs clipped to an ellipse: a scaled belly or flank;
- `drgWing`, a bat, feathered (sky) or finned (tide) wing built from its shoulder, elbow and finger tips.

Frames are drawn lazily (only when first needed, at most one every 60 ms so a battle doesn't stall while they're made) and only the last three dragons' frames are kept in memory.

## Summons and townsfolk

Senna's summons ([[art/2090-hand-drawn-summons.js]]) and every villager ([[art/2170-hand-drawn-townsfolk.js]]) are drawn the same way. Townsfolk are built from parts: `tfFace`, `tfHair` and `tfHead` draw faces and hair styles, and a spec per villager type picks the parts and colours, so a town full of different people comes from a few dozen part designs.
