---
title: The original dragon, drawn with shapes
summary: The game's first dragon, drawn every frame from polygons, curves and ellipses onto its own canvas, in six colour schemes, with a moving jaw, flapping wing and charging breath. Now a fallback behind the hand-drawn dragons.
shots: battle_wyrm
---
Before the dragons were hand-drawn ([[art/2650-hand-drawn-dragons.js]]), the dragon was drawn **in code from simple shapes**, every frame, onto its own off-screen canvas `dc` (context `dctx`), which the battle then copies onto the screen. It's still here as a **fallback**: if the hand-drawn version fails for any reason, this one is drawn instead, and the opening chronicle and title screen fall back to it too.

It's a good example of [[graphics-basics|drawing with the Canvas API]]: the whole dragon is about a dozen filled polygons, a few thick curved lines and ellipses, layered from back to front (far wing, tail, back leg, body, neck, head, front leg, near wing), like painting on glass.

@@ poly
**Two drawing helpers.** `poly(c, pts)` fills a polygon from a list of `[x, y]` points (a path moved to the first point, lines to the rest, closed and filled). `ell(c, x, y, rx, ry)` fills an ellipse, skipping it if a radius isn't positive (the Canvas API throws an error for negative radii).

@@ drawDragon
**`drawDragon(t)`** clears the dragon's canvas and works out three motions from the time `t`:

- `bob`: the body rises and falls about a pixel (a sine wave at 2.2 radians a second);
- `fl`: the wing flaps ±5 pixels (a faster sine wave), with the wing tip moving 1.3 times as far as the middle;
- `j`: how far the jaw is open (0 to 1), set by the battle (`d.jaw`), opening when it roars or breathes.

**Colours.** Each part has a named colour: `B` body, `D` dark shading, `BEL` belly, `MEM` wing membrane, `RIB` wing bones, `HORN`, `EYE`, `TOOTH`, `SP` spines. The default is the red Ember Wyrm; look 2 (the Molten phase) is darker with glowing orange; looks 3 to 6 (frost, earth, sky and water) replace the whole set at once with **destructuring assignment** (`({ B, D, … } = { … })`; the brackets are needed so JavaScript doesn't read the `{` as a block).

**In parts (v3.262).** So that no function runs past 150 lines, `drawDragon` is split into named parts, each a function of its own just below it: `drawDragonFarWing`; `drawDragonHead`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "// far wing"
**The far wing** is drawn first, so everything else covers it: a polygon from the shoulder out to three tips that move with `fl`, then lines from the shoulder to each tip for the wing bones.

@@ "// tail"
**The tail**: two thick curved lines (`quadraticCurveTo`, a curve bent towards a control point) with round ends (`lineCap = 'round'`), tapering from 12 pixels to 7, and a dark triangle for the tail spade.

@@ "// back leg"
**The back leg** in the darker colour, since it's further away.

@@ "// body + spines"
**The body** is one ellipse. Seven spine triangles sit exactly on its top edge: for each spine's x, the ellipse's equation gives the height of the edge there (`y = cy − ry·√(1 − ((x − cx)/rx)²)`). The belly is a smaller pale ellipse, with darker vertical lines for the belly plates.

@@ "// neck"
**The neck**: a 15-pixel-thick curve for the neck and a thinner belly-coloured curve along its front. In the **Molten** look, glowing cracks (zig-zag lines) pulse across the body: their brightness follows a sine wave (`0.55 + 0.45 × sin(5t)`, so between 10% and 100%).

@@ "// head"
**The head and jaw.** The lower jaw opens by rotating: `sh2(x, y)` moves a point down in proportion to its distance from the hinge at x = 114, so the tip drops most. When the jaw is open even slightly, the dark mouth inside is drawn first, then the lower jaw, then teeth (once it's open enough to see them). The upper head, its teeth, a dark brow, two horns and the eye go on top. The eye turns white while the dragon is **charging** its breath.

@@ "// front leg"
**The front leg**, in the body colour, in front of the body.

@@ "// near wing, folded"
**The near wing**, folded against the body, with its bones.

Then:

- **The mouth.** Its position is stored in `d.mouth` so the battle knows where breath attacks come from.
- **Charging.** While charging, a pulsing orange glow with a pale centre sits at the mouth.
- **Being hit.** When the dragon is hit (`d.flash`), every other 30th of a second the whole dragon is painted white. The `'source-atop'` compositing only paints over pixels that are already drawn, so the white takes the dragon's exact shape.
