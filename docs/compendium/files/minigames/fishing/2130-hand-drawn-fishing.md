---
title: Hand-drawn fishing
summary: The whole fishing scene redrawn at 3×: every fish species from one recipe, a cached backdrop per sky, the boat and the pond's dock, and the scene drawn every frame with weather, night and the catch card.
shots: fishing fishing-fight
---
Version 3.183 redrew fishing by hand at 3× detail. To do it, it introduced **`hdPaint`**, a painter that draws smooth vector shapes and then snaps them to a palette so they look hand-pixelled. That painter turned out to be useful everywhere: monsters, dragons, townsfolk, animals and furniture are all painted with it today (see [[hand-drawn-art|Hand-drawn art]]). The painter was moved to its own file in v3.259 ([[art/0055-the-drawing-toolkit.js]]), where it's explained.

The rules of fishing are in [[minigames/fishing/0420-fishing-at-sea.js]] and [[minigames/fishing/2760-stardew-style-fishing.js]]; this file only draws.

@@ FST
**The fish.** `FST` holds each species' markings: a sardine's dark row and silver sheen, a mackerel's wavy back stripes, a bream's dots and pink fin, a puffer's spines, a flounder's mottling, a tuna's yellow finlets, a perch's vertical bars, a trout's pink band and speckles, a carp's scales and barbels, a swordfish's sickle fin, and so on.

@@ fishArt
**`fishArt(a, sp, L, fr)`: one recipe for every fish.** Draws species `sp` at length `L`, facing right, centred on (0, 0), in tail frame `fr` (the tail flicks between two frames). Colours are made from the species' colour (`col`) and belly colour with `pShade`. The body's height comes from its type: round (0.7 of its length), flat (0.32) or ordinary (0.42).

Squid are drawn their own way: a mantle shape with fins, two-tone with white spots, and eyes; their tentacles are added live when drawn (they wave).

**In parts (v3.262).** So that no function runs past 150 lines, `fishArt` is split into named parts, each a function of its own just below it: `fishArtBody`; `fishArtStripes`; `fishArtFins`; `fishArtFace`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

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

**In parts (v3.262).** So that no function runs past 150 lines, `fishBG` is split into named parts, each a function of its own just below it: `fishBGSky`; `fishBGRocks`; `fishBGPondBed`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ fishBG / water: bands from bright at the top to dark at the floor
- **The water** in bands from bright under the surface to dark at the floor.
- **The floor**: sand at sea, mud at the pond, with rocks; at the pond a sunken log and someone's lost boot; at sea starfish, shells and coral.

@@ fishBoat
**Props**, each painted once: **`fishBoat()`**, the boat at sea, with its mast; **`fishDock()`**, the pond's wooden dock reaching down to the water; **`fishPad(fl)`**, a lily pad (with or without a flower); **`fishReeds()`**; **`fishChestSpr()`**, the sunken chest; and **`fishCloud(i, …)`**, clouds in a few shapes and colours.

@@ fishText
**`fishText(c, txt, x, y, px, col, align)`**: crisp outlined text in the Silkscreen pixel font, for labels in the scene.

@@ fishRender
**`fishRender(dt)`: the scene, every frame.** (The first fishing view had its own `fishRender` in [[minigames/fishing/0420-fishing-at-sea.js]]; this hand-drawn one replaced it, and the old one was removed in v3.257.) The cached backdrop for this place and sky first (`fishSky()` picks the sky colours for the time and weather). Then, on a clear day, the **sun** with a soft glow; **clouds** drifting (more and greyer in cloudy and stormy weather).

**In parts (v3.262).** So that no function runs past 150 lines, `fishRender` is split into named parts, each a function of its own just below it: `fishRenderSky`; `fishRenderChest` (sunken chest); `fishRenderLine`; `fishRenderNightBlueHush` (night: a blue hush, stars, and the moon in its phase). Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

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
