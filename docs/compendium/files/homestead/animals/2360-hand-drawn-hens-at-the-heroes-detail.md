---
title: Hand-drawn hens
summary: Version 3.202 drew the hens at the heroes' level of detail: three breeds, each painted with the hand-drawing kit in three poses (standing, stepping and pecking), and timed so a flock doesn't move in unison.
shots: map_coop
---
@@ ^
**`HEN_BREEDS`**: the colours of each breed (white, brown, black-and-green): body, light, dark, wing, wing shadow, and two tail colours.

@@ henArt
**`henArt(k, fr)`**: paints one hen, 15 × 13 game pixels, with the hand-drawing kit `hdPaint` ([[minigames/fishing/2130-hand-drawn-fishing.js]]), which draws smooth polygons (`a.P`), lines (`a.L`) and ellipses at 3× resolution and adds a dark outline (`out`) round the whole figure. In painting order, back to front:

- **The tail fan**: two overlapping polygons, the outer one darker, with feather lines.
- **Legs**: yellow, with toes; in the stepping frame (`fr` 1) one leg is lifted.
- **The body**: a rounded shape with a lighter breast and a darker belly.
- **Neck and head**: in the pecking frame (`fr` 2) the head is lowered (from `(4.1, 4.3)` to `(3.4, 7.6)`), bending the neck down to the ground.
- **The red comb, wattle and yellow beak.**
- **The eye**: a dark dot with a white glint.
- **The wing**: rows of feathers, each a curved line in the wing shadow colour.

**In parts (v3.262).** So that no function runs past 150 lines, `henArt` is split into named parts, each a function of its own just below it: `henArtBody`; `henArtHead`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "const HEN_ART = {};"
**`henCanvas(k, fr)`**: each breed-and-pose is painted once and cached. The three hen monsters are tagged with their breed (`hrHen`).

@@ drawIsoHen
**Drawing a hen** in an isometric room (`drawIsoHen`, which `isoPerson` uses for hens):

- **A per-hen offset** `h`, from her position (`(X × 7.3 + Z × 13.1) % 5`), so each hen keeps her own rhythm.
- **Pecking** for the first 0.45 of every 4-unit cycle (about 0.8 seconds in every 7), otherwise alternating standing and stepping three times a second.
- **A shadow ellipse**, then the cached painting drawn at a third of its size (it was painted at 3×), mirrored if she faces right, with smoothing off so the pixels stay crisp.

It returns the screen position, as `isoPerson` does, for speech bubbles.

