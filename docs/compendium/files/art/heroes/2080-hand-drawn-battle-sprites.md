---
title: Hand-drawn battle heroes
summary: hrPaint, the pixel painter, and the five heroes drawn from scratch with it, 36 pixels wide, in their plain and promoted looks.
shots: battle_wyrm battle_frostwyrm
---
Version 3.179 redrew each hero from scratch instead of enlarging the old 12-pixel sprite. Each hero is a function in `HR_ART` that paints with rectangles, polygons, lines and ellipses on a 36-pixel-wide grid. [[art/heroes/2070-high-detail-battle-sprites.js]] picks these up through `hrBuild`, shades and outlines them, and caches them. The chapter [[hand-drawn-art|Hand-drawn art]] explains the painter in general.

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

@@ HR_ART
**`HR_ART`**: one function per hero, `(a, P, prom)`: the toolkit, the hero's palette, and whether they're promoted.

**Garrick (`fighter`).** The colours are read from the palette and shaded with `pShade` into light and dark versions: skin (`s`, `S1`), helmet (`hm`, `hmH`, `hmD`), gold (`g`), boots (`k`), body (`b`). Promoted, his armour uses the palette's armour colours and he has a red cape.

`P._lift` and `P._sw` come from the walking animation ([[art/heroes/2210-heroes-walk.js]]): how far each foot is lifted and how far the arms swing, so the same design draws every step of the walk.

Promoted, the cape comes first (two polygons, the far half darker) so the body covers its top.

@@ HR_ART / legs and boots
Legs: two rectangles, each shortened by its foot's lift, with a light edge on the left leg and a dark edge on the right. Boots: rectangles with a darker toe and a light top line. Promoted, a dark band crosses the greaves.

@@ HR_ART / /* body */
The tunic or breastplate is a four-sided polygon, wider at the hips, followed by shading, a belt and a buckle.

@@ HR_ART / pauldrons
Shoulder plates (`pauldrons`) in the armour or dark body colour, then the arms as polygons angled forward, with hands of skin.

@@ HR_ART / sword
His sword, held upright in front: a blade three pixels wide (dark edge, bright middle, light edge), a pointed tip, a gold crossguard with a light and a dark end, his fist around the grip, the grip and the pommel.

@@ HR_ART / /* head */
The head: the neck in shadow, then the face as an eight-sided polygon (redrawn in 3.202.1 so the helmet's dome doesn't spill over it), its right side in shadow and a line of stubble along the jaw. Then the helmet over it, with highlights and a dark rim, and the face's features. Promoted, the helmet becomes a crowned paladin's helm.

@@ HR_ART / thief(a, P, prom)
**Vesh (`thief`).** In a low ready stance: legs set wide as polygons, a belted tunic, a scarf whose tail trails behind (further when promoted), arms forward with a dagger.

@@ HR_ART / a mess of green hair
Plain: a mess of green hair swept back, drawn as overlapping ellipses with highlights and dark locks.

@@ HR_ART / a dark hood, mask and red headband
Promoted: a dark hood, a mask over the lower face and a red headband, the look of a master thief.

@@ HR_ART / white(a, P, prom)
**Ilse (`white`).** A staff first (behind her), a long robe as a polygon flaring at the hem with folds, sleeves and hands, then the hood: an ellipse framing the face, with trim, highlights and the face itself. Promoted, gold trim and ornaments.

@@ HR_ART / black(a, P, prom)
**Morrow (`black`).** A staff (taller when promoted), a long robe, then his head.

@@ HR_ART / the hood, deep in shadow
Plain: a deep hood where only the glowing eyes and the white beard catch the light.

@@ HR_ART / a tall pointed hat
Promoted: a tall pointed hat with a green band and a great white beard: the archmage.

@@ HR_ART / summoner(a, P, prom)
**Senna (`summoner`).** Hair falling down her back is drawn first, then (promoted) a rose-pink mantle from the shoulder, the robe, a sash and belt, sleeves and hands, neck and collar, the head, bangs and a lock framing the face, a gold circlet, horn ornaments in her hair (raised when promoted), and boots that lift as she walks.

@@ ISLE_SEA_RM
**A stray piece of battle rules.** This section has nothing to do with drawing; it was added in the same release and ended up in this file. Battles on the island or on the open sea pay **one eighth** of the usual experience and gold:

- The `encounter` hook looks at the monsters about to appear: if all of them are sea monsters, or the party is on the island, it notes the multiplier `1/8` in `S._rmNext`.
- The `startBattle` hook copies it to `S.battleRM` for this battle and resets the note, so the next battle starts from 1. The victory screen in [[core/0830-flow.js]] multiplies the rewards by it.

Errors fall back to the normal multiplier. (This is listed under Optimizations & corrections as code to move.)
