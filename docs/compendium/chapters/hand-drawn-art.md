---
title: Hand-drawn art
summary: The two painters behind every detailed picture, and how heroes, monsters, dragons and summons are built with them.
shots: battle_wyrm battle_ogre_salamander_bogfrog battle_mandrake_bat_imp fishing-fight
---
From version 3.179 on, the game's characters were redrawn "by hand": each design is a function that draws shapes (rectangles, polygons, ellipses, curves) at three times the old detail. Two small painting toolkits do the work. Both draw onto a hidden canvas once; the result is cached and copied each frame (see [[graphics-basics|How the game draws]]).

## Painter 1: hrPaint, a pixel grid

`hrPaint(W, H, oy)` in the drawing toolkit, [[art/0055-the-drawing-toolkit.js]], gives a design an empty grid of colours, `W` wide and `H` tall, and a set of drawing tools that set grid cells:

| Tool | Draws |
|---|---|
| `a.px(x, y, c)` | one pixel |
| `a.rect(x, y, w, h, c)` | a filled rectangle |
| `a.line(x0, y0, x1, y1, c)` | a one-pixel line, using **Bresenham's algorithm**: it steps along the longer direction one pixel at a time and keeps an error count to decide when to step sideways, so the line never has gaps or doubled pixels |
| `a.poly(points, c)` | a filled polygon: for every pixel in its bounding box, it counts how many edges a line to the right would cross (odd means inside), then traces the outline |
| `a.ell(x0, y0, x1, y1, c)` | a filled ellipse inside a box: a pixel is in if `u² + v² ≤ 1`, where `u` and `v` are its distances from the centre divided by the radii |
| `a.face(x, y, o)` | a small face looking left: two eyes with lashes and irises, brows or feminine lashes and blush, a shaded nose and a mouth |

Each cell also remembers a *tag* (`g`), a letter for what part it belongs to (hair, cloth, skin), so later steps can shade or sparkle only certain parts. The five heroes' battle sprites (`HR_ART`) are drawn this way, 36 pixels wide, and so are their walking poses ([[art/heroes/2210-heroes-walk.js]]). Because the result is still a grid of exact colours, it stays true pixel art: every pixel was put there on purpose.

```try
id: hrpaint-tools
title: hrPaint's tools on a 36-pixel grid
kind: art
show: hrPaint
ideas: Change `1.02` in `ell` to `0.6` and the ellipse goes square-ish | Draw a line from the top-left to the bottom-right corner | Give the face `{ fem: true }` | Make the polygon a star with more points
---
const a = hrPaint(36, 30, 0);
a.rect(2, 2, 10, 6, '#3d6fb3');
a.line(2, 12, 33, 20, '#e2b25a');
a.ell(16, 1, 33, 11, '#5aa04a');
a.poly([[4, 28], [10, 14], [16, 28]], '#c84a3a');
a.ell(19, 15, 33, 29, '#eabf98');
a.face(22, 19, { s: '#eabf98', brow: '#5a3a24' });
const c = picture(36, 30, { zoom: 8, bg: '#2a2533' });
a.C.forEach((row, y) => row.forEach((col, x) => { if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); } }));
```

```try
id: hdpaint-steps
title: From smooth shapes to pixel art, step by step
kind: art
show: MON_ART.slime
bare: MON_ART
inputs: Bog slime = 'slime' | Night slime (same design, its own colours) = 'n_slime'
ideas: In the slime's design, change one ellipse's size or colour and compare the three steps | Raise the threshold `cut` from 110 to 200 | Try `ow: 2` for a two-pixel outline
---
const def = MON[input] || MON.slime;
const C = (ch, f) => def.pal[ch] || f;
const draw = a => MON_ART.slime(a, C, pShade);
const box = [def.w + 2, def.h + 2];
const step = (o, caption) => {
  const cv = hdPaint(box[0], box[1], { tx: 1, ty: 1, draw, ...o });
  const c = picture(cv.width, cv.height, { zoom: 3, caption, bg: '#23303a' });
  c.drawImage(cv, 0, 0);
};
step({ quant: false }, '1. smooth shapes, drawn at 3×');
step({}, '2. snapped to the design\'s own colours');
step({ out: '#140c14' }, '3. with a dark outline: the game\'s version');
```

## Painter 2: hdPaint, vector shapes snapped to a palette

`hdPaint(w, h, o)`, in the same toolkit file (it was written for the fishing scene and then used everywhere) works differently. It uses the canvas's own smooth vector drawing at 3× scale:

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

!shot closeup_goblin_slime | Monsters drawn with hdPaint: smooth ellipses and curves, snapped to each monster's palette, with a one-pixel dark outline

Each monster design in `MON_ART` is a function `(a, C, pShade)`. `C('b', fallback)` reads a colour from the monster's palette, so one design serves every recoloured cousin. `monCanvas(def)` finds the design whose old pixel map matches this monster's (so a "frost wolf" that shares the wolf's map gets the wolf design), draws it once with hdPaint and caches it per palette. Its white hit-flash version is made by copying the picture and filling it white with `source-in`. The `drawMon` hook then draws the cached picture, flipped to face right, in place of the old pixel sprite.

Each villager type is a line in `TF_SPEC` ([[data/2160-tf-spec.js]]): a body (`man`, `woman`, `kid`…) and the parts to add (a cape, a hood, a beard, a staff), with colours taken from the villager's palette where a value starts with `@`. `tfBuild` paints the figure with hrPaint. (One later file wraps it so street sweepers can hold their brooms.)

```try
id: townsfolk-parts
title: Townsfolk built from parts
kind: art
show: TF_SPEC, tfBuild
hooked: tfBuild
ideas: Add a pirate: `pirate: ['man', { hat: '#1a1a1a', beard: true }]` and put `'pirate'` in the list below | Give the farmer a cape | Change the elder's staff colour
---
const people = ['farmer', 'elder', 'adventurer', 'ranger', 'miner', 'magus', 'angler', 'rogue'];
const c = picture(people.length * 36, 40, { zoom: 3, bg: '#7a9a5a' });
people.forEach((k, i) => {
  const spr = NPCSPR[k] || { map: VMAP.man, pal: VPAL({ h: '#5a3a24', t: '#a83a3a', p: '#3a3a58' }) };
  const G = tfBuild(spr, TF_SPEC[k] || ['man', {}]);
  G.C.forEach((row, y) => row.forEach((col, x) => { if (col) { c.fillStyle = col; c.fillRect(i * 36 + x, 40 - G.H + y, 1, 1); } }));
});
print(people.join(' · '));
```

## Dragons

!shot closeup_wyrm_head | The Ember Dragon's head, close up: drawn separately from the body in four jaw positions, so the jaw can open while the wings beat

The five great dragons ([[art/2650-hand-drawn-dragons.js]]) are the most complex pictures in the game. Each is drawn in **ten frames** of a wingbeat, with the head drawn separately in four jaw positions, so the jaw can open while the wings beat. The shapes use:

- `drgCurve`, a **Catmull-Rom spline**: a smooth curve that passes exactly through a list of points, used for necks and tails;
- `drgTube`, a row of circles along such a curve that shrink from one radius to another: a neck or tail with thickness;
- `drgScales`, rows of small arcs clipped to an ellipse: a scaled belly or flank;
- `drgWing`, a bat, feathered (sky) or finned (tide) wing built from its shoulder, elbow and finger tips.

Frames are drawn lazily (only when first needed, at most one every 60 ms so a battle doesn't stall while they're made) and only the last three dragons' frames are kept in memory.

```try
id: dragon-spline
title: A dragon's neck: a Catmull-Rom spline and a tube
kind: art
show: drgCurve, drgTube
ideas: Move the middle point `[40, 14]` and the neck follows | Change the tube's radii `6, 2` to `9, 3` | Lower `n` in `drgCurve(pts, 14)` to 3 and see the curve break into straight pieces
---
const pts = [[8, 40], [22, 30], [40, 14], [58, 20], [70, 10]];
const cv = hdPaint(80, 50, { out: '#140c14', draw: a => { drgTube(a, pts, 6, 2, '#b84a2a'); drgTube(a, pts, 3.5, 1, '#e8904a', -0.8); } });
const c = picture(240, 150, { zoom: 3, bg: '#2a3244' });
c.drawImage(cv, 0, 0);
c.fillStyle = '#ffffff';
for (const [x, y] of pts) c.fillRect(x * 3 - 2, y * 3 - 2, 4, 4); // the control points: the curve passes through each one
print(`${drgCurve(pts, 14).length} points along the curve from ${pts.length} control points`);
```

```try
id: dragon-wingbeat
title: Ten frames of a wingbeat
kind: art
show: drgPhase, drgFl, drgBob
inputs: Ember Wyrm = 1 | Gravemaw = 2 | Frost = 3 | Sky = 4 | Tide = 5
time: 12
ideas: Make the wings flap twice as far: change `* 5` in `drgFl` to `* 10` | Change `DRG.NF` to 5 for a choppier beat | Show only every other frame
---
const L = input;
const frames = [0, 2, 4, 6, 8];
for (const i of frames) {
  const body = drgBody(L, i), head = drgHead(L, 0);
  const c = picture(570, 432, { zoom: 0.5, caption: `frame ${i}: wing ${drgFl(i).toFixed(1)}`, bg: '#1e2636' });
  c.scale(3, 3); // the frames are painted at 3× detail
  c.drawImage(body, 0, 0, 190, 144);
  c.drawImage(head, DRG.HX, DRG.HY + drgBob(i), DRG.HW, DRG.HH);
}
```

## Summons and townsfolk

Senna's summons ([[art/2090-hand-drawn-summons.js]]) and every villager ([[art/2170-hand-drawn-townsfolk.js]]) are drawn the same way. Townsfolk are built from parts: `tfFace`, `tfHair` and `tfHead` draw faces and hair styles, and a spec per villager type picks the parts and colours, so a town full of different people comes from a few dozen part designs.
