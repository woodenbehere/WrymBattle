---
title: Hand-drawn fishing
summary: The whole fishing scene redrawn at 3×, and the general-purpose painter hdPaint that the rest of the game's hand-drawn art went on to use; every fish species from one recipe, a cached backdrop per sky, the boat and the pond's dock, and the scene drawn every frame with weather, night and the catch card.
shots: fishing fishing-fight
---
Version 3.183 redrew fishing by hand at 3× detail. To do it, it introduced **`hdPaint`**, a painter that draws smooth vector shapes and then snaps them to a palette so they look hand-pixelled. That painter turned out to be useful everywhere: monsters, dragons, townsfolk, animals and furniture are all painted with it today (see [[hand-drawn-art|Hand-drawn art]]). So although this is a fishing file, its first part is one of the most important pieces of graphics code in the game.

The rules of fishing are in [[minigames/fishing/0420-fishing-at-sea.js]] and [[minigames/fishing/2760-stardew-style-fishing.js]]; this file only draws.

@@ hdMix
**`hdMix(a, b, t)`**: a colour `t` of the way from colour `a` to colour `b` (0 is `a`, 1 is `b`), by mixing each of red, green and blue.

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

@@ FST
**The fish.** `FST` holds each species' markings: a sardine's dark row and silver sheen, a mackerel's wavy back stripes, a bream's dots and pink fin, a puffer's spines, a flounder's mottling, a tuna's yellow finlets, a perch's vertical bars, a trout's pink band and speckles, a carp's scales and barbels, a swordfish's sickle fin, and so on.

@@ fishArt
**`fishArt(a, sp, L, fr)`: one recipe for every fish.** Draws species `sp` at length `L`, facing right, centred on (0, 0), in tail frame `fr` (the tail flicks between two frames). Colours are made from the species' colour (`col`) and belly colour with `pShade`. The body's height comes from its type: round (0.7 of its length), flat (0.32) or ordinary (0.42).

Squid are drawn their own way: a mantle shape with fins, two-tone with white spots, and eyes; their tentacles are added live when drawn (they wave).

@@ fishArt / /* tail */
**The tail**: rounded for round fish, forked for the rest, in the fin or tail colour, flicking with the frame.

@@ fishArt / /* fins */
**Fins**: a long fringe along both edges for flat fish; a tall sickle fin for the swordfish; otherwise a dorsal fin, a pectoral fin, pelvic and anal fins; a tuna's finlets.

@@ fishArt / /* body, shaded, with its markings */
**The body**: the outline shape filled, then, clipped inside it, a darker back and a lighter belly, and the species' **markings**: a sheen line, a stripe or band, a row of dark scales, wavy stripes, vertical bars or bands, blotches, dots, spots, speckles, bean-shaped patches, mottling, scales drawn as tiny arcs (for any fish at least 20 long), and so on, each only for the species that has it. A bluegill's dark "ear" flap and a puffer's spines go on top.

@@ fishArt / /* face: eye with a glint
**The face**: an eye with a glint, the mouth (wide for the big-mouthed grouper and bass), a flounder's eyes both on its upper side, a carp's whiskers (barbels), and a swordfish's long bill.

@@ fishSpr
**`fishSpr(sp, L, fr)`: the cached picture.** One painting per species, size (to a third of a pixel) and tail frame, with room for long bills and tall sickle fins, outlined in a very dark shade of the fish's own colour.

@@ "const FHD = {"
`FHD` caches fish pictures, backdrops and props.

@@ fishDraw
**`fishDraw(c, f, x, y, dir, L, fast)`**: draws a fish, facing `dir` (1 right, −1 left, by mirroring with `scale(dir, 1)`).

**The Aether Sea Serpent** (an eel) **writhes**, so it can't be a cached picture: it's drawn fresh every frame as a chain of circles along a travelling sine wave (`sin(S.t × 6 + u × …)`), tapering toward the tail, in three passes (dark outline circles, then the body colour, then a belly stripe), with blue fin ridges and a head with a gold eye.

Every other fish is its cached picture, with the tail frame changing four times a second (ten while fleeing). Squid add six waving tentacles, each a curve whose end sways with time.

@@ fishBG
**`fishBG(PD, sky)`: the backdrop**, painted once per place (sea or pond) and sky colour, and cached.

- **The sky** in eight soft bands from its top colour to its horizon colour, with a checkerboard of the previous band's colour along each seam: **dithering**, the old trick for blending two colours with no in-between colour available.
- **The far shore**: at the pond, rolling hills and a tree line (round trees and pointed pines, varied by arithmetic on their position); at sea, far islands, a sea stack and a lighthouse on the horizon.

@@ fishBG / water: bands from bright at the top to dark at the floor
- **The water** in bands from bright under the surface to dark at the floor.
- **The floor**: sand at sea, mud at the pond, with rocks; at the pond a sunken log and someone's lost boot; at sea starfish, shells and coral.

@@ fishBoat
**Props**, each painted once: **`fishBoat()`**, the boat at sea, with its mast; **`fishDock()`**, the pond's wooden dock reaching down to the water; **`fishPad(fl)`**, a lily pad (with or without a flower); **`fishReeds()`**; **`fishChestSpr()`**, the sunken chest; and **`fishCloud(i, …)`**, clouds in a few shapes and colours.

@@ fishText
**`fishText(c, txt, x, y, px, col, align)`**: crisp outlined text in the Silkscreen pixel font, for labels in the scene.

@@ fishRender
**`fishRender(dt)`: the scene, every frame.** (The first fishing view had its own `fishRender` in [[minigames/fishing/0420-fishing-at-sea.js]]; this hand-drawn one replaced it, and the old one was removed in v3.257.) The cached backdrop for this place and sky first (`fishSky()` picks the sky colours for the time and weather). Then, on a clear day, the **sun** with a soft glow; **clouds** drifting (more and greyer in cloudy and stormy weather).

@@ fishRender / light shafts
Then, under the water: slanting **light shafts**, **swaying weed** (curves whose tips sway with time), rising **bubbles**, the **sunken chest**, and the **fish** (and lily pads and reeds at the pond).

@@ fishRender / the surface: a moving wave line
**The surface**: a moving wave line with a foam lip, and a brighter skin just under it.

@@ fishRender / Vesh, the rod and the line
**Vesh, the rod and the line**: Vesh on the boat (or the dock), the rod, the line with its sag and its colour from the tension, the lure, and splashes.

@@ fishRender / /* weather */
**Weather**: in winter, snow (more and windier in a storm) with small rings where flakes touch the water; rain as slanting streaks with splashes; a storm darkens the scene.

@@ fishRender / night: a blue hush
**Night**: a blue hush over everything, stars, and the moon in its current phase. Ripples show where fish are just under the surface.

@@ fishRender / the line gauge and the catch card
**The line gauge**, during a fight or while hauling treasure: "LINE" and a bar that's green, then yellow above 45%, then flashing red above 75%, with marks at those two points, and "THRASHING!" flashing while the fish pulls.

**The catch card** when you land a fish: a dark band across the screen, the fish drawn large, its name, its size in gold, and "NEW!" or "RECORD!".

