---
title: Hand-drawn dragons
summary: The six dragon looks, each painted at 3× in ten wingbeat frames with a separate head in four jaw positions, built from splines, tubes, scales and wings; and how battle, the title screen and the opening chronicle draw them.
shots: battle_wyrm battle_frostwyrm battle_earthwyrm battle_skywyrm
---
The great dragons are the most detailed pictures in the game. Version 3.222 redrew all of them from scratch with `hdPaint` (vector shapes snapped to a palette; see [[hand-drawn-art|Hand-drawn art]]). The same code draws six **looks** (`L`), chosen by the dragon's `look` value:

| L | Dragon | What sets it apart |
|---|---|---|
| 1 | the Ember Dragon | red, the classic bat-winged dragon |
| 2 | the Molten Dragon (Ember, phase 2) | dark hide split by glowing lava seams, burning wing bones |
| 3 | Frostfang, the Rime Dragon | icicles on its wings, branching antlers of ice |
| 4 | Gravemaw, the Earth Dragon | tattered wings, boulders, moss and crystals on its back, ram horns of old stone |
| 5 | Zephyrion, the Sky Dragon | feathered wings, golden horns, a feathered mane, clouds round its legs |
| 6 | Maelstrom, the Water Dragon | finned wings, a fin-frill, gills and shimmering scales |

The colours for each are in `DRG_PAL` ([[data/2640-drg-pal.js]]), named by role: `B`, `B2`, `B3` the hide from dark to light, `D`/`DD` deep shadow, `BEL` belly plates, `MEM` wing membrane, `RIB` wing bones, `HORN`, `EYE`, `TOOTH`, `MOUTH`, `TONG` (tongue), `SP` spines, `CLAW` and `out` (the outline).

**Frames.** A dragon is drawn as a body (everything but the head) in **ten frames** of a wingbeat, and a head in **four jaw positions** (closed, a third, two thirds, wide open). Any body frame can be combined with any head, so the jaw can open while the wings beat: 14 pictures instead of 40.

@@ ^
`DRG` holds the settings: 10 frames (`NF`); where the head is placed on the body (`HX`, `HY`) and its size (`HW`, `HH`, 80 × 80); the cache; the order dragons were drawn in; and when a frame was last painted.

@@ drgKey
**The wingbeat.** `drgKey` treats look 0 (the title screen's value) as look 1. For frame `i`, `drgPhase` is how far round the wingbeat it is, as an angle; `drgFl` is how far the wings are raised (`sin`, ±5 units); and `drgBob` is the body's bob, slightly behind the wings (`+ 1` in the angle), so the body rises a moment after the wings push down, like a real wingbeat.

@@ drgCurve
**`drgCurve(pts, n)`: a Catmull-Rom spline.** Given a few points, it returns many points along a smooth curve that passes through every one of them (`n` per segment). For each segment between `p1` and `p2`, the points either side (`p0` and `p3`) shape the curve, using the standard Catmull-Rom formula in `t`, `t²` and `t³`. It's how necks and tails get their smooth S-shapes from a handful of points.

@@ drgTube
**`drgTube(a, pts, r0, r1, col)`**: a thick tube along a curve. It places a circle at every point of the spline, shrinking from radius `r0` to `r1`. Overlapping circles make a smooth, tapering neck or tail.

@@ drgEllP
`drgEllP` returns the points of an ellipse as a polygon (for clipping), and `drgRot` rotates a point around a centre (for the jaw).

@@ drgScales
**`drgScales(a, cx, cy, rx, ry, col, step)`**: rows of small arcs, every other row shifted by half a step like roof tiles, clipped to an ellipse. Each arc is a tiny smooth curve, a "∪" shape: together they read as overlapping scales.

@@ drgWing
**`drgWing(a, L, P, S0, E, tips, trail, near)`: a wing.** `S0` is the shoulder, `E` the elbow, `tips` the finger tips and `trail` the end of the trailing edge. The near wing uses brighter colours than the far one. `R` is a seeded random generator (`hdRand`), so the wing's irregular details come out the same every time.

**Feathered (Sky Dragon)**: for each gap between finger tips, four long feathers fan out from the arm toward the tips, each an ellipse rotated to point from its base to its tip (`atan2` gives the angle, `hypot` the length), with a shaft line.

@@ drgWing / membrane: scalloped between the fingers
**Bat wings (all the others)**: the membrane is a polygon from the shoulder, elbow and finger tips, scalloped inward between each pair of fingers. A lighter panel near the arm and veins add depth.

The Earth Dragon's wing is old and **tattered**: holes and a ragged edge. The Water Dragon's are **fins**: lines of spines with translucent stripes.

@@ drgWing / bones: arm, then the fingers
**Bones** over the membrane: the arm from shoulder to elbow, each finger from the elbow to its tip, and a thumb claw at the elbow. Then **icicles** hang from the Rime Dragon's trailing edge, and **burning seams** glow along the Molten Dragon's bones.

@@ drgBody
**`drgBody(L, i)`: one body frame**, painted with hdPaint on the old 190 × 144 dragon sheet (at 3×, so 570 × 432 real pixels), with a two-pixel outline. `fl` and `bob` come from the frame number, so everything moves with the wingbeat. Parts are drawn back to front:

1. **The far wing**, its shoulder bobbing with the body and its elbow rising and falling with the wingbeat.

**In parts (v3.262).** So that no function runs past 150 lines, `drgBody` is split into named parts, each a function of its own just below it: `drgBodyFarWing`; `drgBodyTorso`; `drgBodyBouldersMossCrystals`; `drgBodyCloudWispsCurl`; `drgBodyNearWing`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ drgBody / tail: a thick tapering curl
2. **The tail**: a thick tapering curl drawn as a tube along a spline, with its own tip: a spade for the fire dragons, ice for Frostfang, stone for Gravemaw, feathers for the Sky Dragon, a fin for the Water Dragon. A ridge of spines runs along it.

@@ drgBody / back leg
3. **The back leg**: thigh, shin and clawed foot from overlapping ellipses.

@@ drgBody / torso
4. **The torso**: a large ellipse in deep shadow with the hide over it, then **belly plates**: a band of pale ellipses with lines between them. Look-specific: lava seams splitting the Molten Dragon's hide; boulders, moss and crystals grown into Gravemaw's back; spines along the back (feathered for the Sky Dragon, fins for the Water Dragon); gill slits and a shimmer of scales on the Water Dragon; cloud wisps curling round the Sky Dragon's legs.

@@ drgBody / neck
5. **The neck**, a tube along a spline up to where the head will be placed, with scales and spines along it, and a feathered mane for the Sky Dragon.

@@ drgBody / front leg
6. **The front leg**, then the claws.

@@ drgBody / near wing, half folded over the body
7. **The near wing**, half folded over the body, in brighter colours.

@@ drgHead
**`drgHead(L, jl)`: the head**, with the jaw open by `jl` thirds. The jaw rotates around the hinge `hg`, up to 0.36 radians (about 20°); `jw(p)` rotates any point of the jaw by that much, so every part of the lower jaw opens together. Painted on an 80 × 80 canvas, offset (`tx`, `ty`) so its coordinates match the body sheet.

**Behind the skull**: horns and frills. The fire dragons have swept-back horns (glowing at the base when molten); Frostfang branching antlers of ice and a frill of icicles; Gravemaw curled ram horns of old stone; the Sky Dragon golden horns sweeping back with a crest of feathers; the Water Dragon a webbed fin-frill fanned behind the jaw.

**In parts (v3.262).** So that no function runs past 150 lines, `drgHead` is split into named parts, each a function of its own just below it: `drgHeadHornsFrillsManes` (horns, frills and manes behind the skull); `drgHeadGoldenHornsSweeping`; `drgHeadBrowEye`; `drgHeadMarkings`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ drgHead / lower jaw first
**The lower jaw** is drawn first, so the open mouth shows under the snout: the jaw, the dark inside of the mouth, a tongue and lower teeth, all rotated by `jw`. The Sky and Water Dragons have barbels hanging from the chin.

@@ drgHead / the skull and snout
**The skull and snout**: the main shape with highlights, nostrils, upper teeth along the edge.

@@ drgHead / the brow ridge and eye
**The brow ridge and eye**: a heavy ridge over a glowing eye with a slit pupil.

@@ drgHead / per-wyrm face details
**Per-dragon face details**: scars, glowing cracks, frost, moss, feathers or scales on the face for each look.

@@ drgFrame
**`drgFrame(L)`: the cache.** Each look has a list of body frames (`b`) and heads (`h`). Only the **three** most recently drawn looks are kept: when a fourth is drawn, the oldest one's pictures are dropped to save memory.

@@ drgGet
**`drgGet(L, i, jl)`: frames on demand.** Painting a frame takes a while, so frames are painted only when first needed, and **at most one every 60 ms**: a new battle shows the dragon at once (the first frame is painted straight away) and fills in the rest over the next second, rather than freezing for all 14.

Until a frame is ready, the nearest painted frame stands in (searching outward from `i` in both directions), and any painted head stands in for the jaw. Each picture is checked with `hrEnsure` in case the phone wiped it.

@@ dragonHD
**`dragonHD(c, d, t, x, y, s, o)`: draw a dragon.** Works on any canvas. `(x, y)` is where the old 190 × 144 sheet's corner would be and `s` the scale, so it drops in wherever the old dragon was drawn.

- The frame is chosen from the time `t` (about one wingbeat every two seconds), and the jaw position from `d.jaw` (0 to 1, rounded to the nearest third).
- `paint` copies the body, then the head on top at its place, bobbing with the body.
- **Silhouettes and the hit flash.** For a silhouette (the opening chronicle) or the white flash when hit, the dragon is first painted onto a spare canvas, then filled with white (or the silhouette colour) using `source-atop`, which only paints over what's already there, and that is copied to the screen.
- `d.mouth` is updated to the mouth's position, where breath attacks start.

@@ dragonHD / if (L === 2) {
**Glow and charge.** The Molten Dragon gets three pulsing orange glows on its belly, added with `'lighter'` so they brighten what's under them like light. A dragon **charging** a breath attack gets a white glint in its eye and a pulsing orange and pale-yellow fireball at its mouth.

@@ "'battleDragon',"
**In battle.** The battle draws the dragon through `battleDragon(d)` ([[core/0110-render.js]]). This hooks it: it draws the hand-drawn dragon at the same spot, and only if that fails does the original (painting `dc` and copying it) run.

@@ "titleCv.width = 1140"
**The title screen.** The title canvas is made 1140 × 432: two dragon sheets side by side at 3×. `drawTitleArt` draws the Ember Dragon on the left and the Molten Dragon on the right, mirrored to face it, each slowly opening and closing its jaw out of step (`ph`). If the hand-drawn version isn't ready, it falls back to the old pixel dragon. It runs every frame while the title is showing. The very first frame draws one dragon and the next adds the other (`titleShown`), because painting both for the first time in one frame would hold up the title.

@@ "'iDragon',"
**The opening chronicle.** The story's opening scenes draw dragons with `iDragon`; this hook draws the hand-drawn dragon instead, smoothly scaled and with any transparency or silhouette the scene asks for, falling back to the old drawing if needed.
