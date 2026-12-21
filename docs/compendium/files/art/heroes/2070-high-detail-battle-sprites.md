---
title: High-detail battle sprites (3×)
summary: The battle screen draws at three times the detail; heroes are enlarged with Scale3x, shaded, given faces and details, cached in four variants and drawn in place of the pixel sprites.
shots: battle_wyrm battle_goblin_slime_wolf
---
Version 3.178 made the battle screen draw at **3×**: the canvas becomes 768 × 432 and everything is scaled by 3, so a hero's 12-pixel sprite can be drawn 36 pixels wide with real detail. This file turns each pixel sprite into a detailed picture, caches it, and swaps it in whenever a hero is drawn in battle. The next file, [[art/heroes/2080-hand-drawn-battle-sprites.js]], replaced the enlarged sprites with heroes drawn from scratch, but it reuses everything here (`hrBuild` checks for the hand-drawn art first). See [[sprites-and-palettes|Sprites and palettes]] for the background.

@@ ^
`HR` holds the settings: on, the zoom (3), and the cache of finished pictures. `hrShade` is just `pShade` under another name.

@@ hrScale3
**`hrScale3(m, w)`: Scale3x.** Turns a letter map `w` wide into one three times as big, rounding off staircase edges.

`g(x, y)` reads a letter, treating anything outside the sprite as `.`. For each pixel `E`, its eight neighbours are read:

```
A B C
D E F
G H I
```

Each pixel becomes a 3 × 3 block `e[0..8]`, all `E` to begin with. When the pixel sits on an edge (the pixels above and below differ, and the pixels left and right differ), each corner of the block takes the neighbouring colour if two neighbours agree there: the top-left corner becomes `D` if `D` and `B` are the same, and so on. The middle edges use a slightly longer rule so straight lines stay straight. The effect is that a diagonal staircase of single pixels becomes a smooth diagonal line, while flat areas and straight edges are unchanged. It's a standard algorithm for enlarging pixel art.

`HR_KEYS` lists the ten sprites that get this treatment: the five heroes and their promoted versions (`P`).

@@ hrGrid
**`hrGrid(spr)`: enlarge and shade.** The sprite's map is padded to 12 wide, enlarged with Scale3x to 36 wide, and each letter turned into its palette colour (`C`).

Then every coloured pixel (except eyes) is checked against its neighbours **of the same letter**:

- if the pixel to its right or below is a different letter, it's on the bottom-right edge of its region: 22% darker;
- otherwise, if the pixel above or to its left is different, it's on the top-left edge: 16% lighter;
- otherwise, if two pixels to the right or below is different, it's just inside the shadow edge: 9% darker.

So every region of colour (hair, tunic, boots) gets a lit top-left rim and a shaded bottom-right rim: a cheap way to make flat sprites look rounded, lit from the top left. `g` keeps the letters so later code knows which part each pixel belongs to.

@@ hrCanvas
**`hrCanvas(G, fn)`: grid to picture.** Makes a canvas one pixel bigger on every side than the grid, and writes pixels straight into its image data (four numbers per pixel: red, green, blue, alpha), which is much faster than thousands of `fillRect` calls.

`fn` maps each colour to the colour to draw. That's how the variants are made from one grid: `fn` can return the colour unchanged, grey it, make it white, or tint it sick. Every empty pixel that touches a solid one gets the outline colour (`#1a1220`), or what `fn` makes of it, giving the sprite a one-pixel dark outline.

The finished canvas goes through `hrKeep` so it can be restored if a phone wipes it (see [[graphics-basics|How the game draws]]).

`hrHex` turns an `rgb(…)` string back into `#rrggbb`.

@@ hrBuild
**`hrBuild(k)`: the detailed hero.** If hand-drawn art exists for this hero (`HR_ART`, from the next file), it's drawn with `hrPaint` and returned; that's the path every hero takes today.

Otherwise (the original 3.178 path): enlarge and shade with `hrGrid`, then add details by hand with small helpers (`px`, `rect`, `has`).

**In parts (v3.262).** So that no function runs past 150 lines, `hrBuild` is split into named parts, each a function of its own just below it: `hrBuildTrimPixels`; `hrBuildPerHeroTouches` (---- per-hero touches ----). Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ hrBuild / single trim pixels inside cloth
**Stitches.** A single trim pixel in the middle of a cloth area would become an ugly 3 × 3 block. Instead it's turned back into cloth with a small plus-shaped stitch of the trim colour. For the robed heroes, two faint vertical fold lines are shaded into the robe.

@@ hrBuild / the face: two eyes
**The face.** The old sprite has a single eye pixel. Its position is found, and that 3 × 3 area is replaced by a proper face: two eyes with irises and highlights, brows (in a dark version of the hair colour), lashes for Ilse and Senna, a shaded nose and a mouth. Morrow's face is shaded by his hood instead, with glowing eyes.

@@ hrBuild / per-hero touches
**Per-hero details.** Garrick gets a proper sword in his hand and a shine on his helmet; Vesh a slim dagger held point-down, a belt and a pouch; Ilse a staff with a crook and a gold cross on her chest; Morrow strands in his beard; Senna flowing highlight strands through her hair and a circlet with a jewel.

@@ hrToHex
`hrToHex` makes sure every colour is in `#rrggbb` form (the grey function returns `rgb(…)` strings). Each of the ten sprites is tagged with its `hrKey`, so the drawing hook below can recognise it.

@@ hrSet
**`hrSet(k)`: the cached set.** `sig` is a fingerprint of the sprite's palette and map; if it hasn't changed since last time, the cached set is returned. Otherwise the detailed grid is built once and turned into four pictures:

- `n`: normal;
- `grey`: knocked out or stoned (outline nearly black);
- `white`: the hit flash (no outline);
- `sick`: poisoned, every colour passed through `sickCol`.

`spk` lists every hair and body pixel, where Morrow's sparkles may appear.

@@ "const hrBig ="
**Drawing at 3×.** `hrBig` is true while the big world map is open. **`hrScene()`** says where the 3× sprites are used: battles and fishing, towns and interiors unless zoomed out (`hrTown`), the inns, the airship's decks, the painted isometric rooms, the big farm buildings, the dungeons (also while fading in) and the street scenes. Each of those used to be added by its own file, wrapping the one before; since v3.262 they're all written in `hrScene` itself.

The `setZoom` hook forces the zoom to 3 in those scenes. The `render` hook checks every frame: entering battle or fishing switches to 3× if needed; leaving them switches back to normal and re-syncs the touch zoom. Both are wrapped in `try` so a problem here can't stop the frame.

@@ drawSpriteHd
**`drawSpriteHd`.** When a hero sprite (`hrKey`) is drawn on the main screen at 3× (or on the camp-scene canvas), the cached 3× picture is drawn instead; `drawSprite` uses this for them, and draws anything else the old way.

`L` is one real pixel in game units (1/3). The picture is chosen from the variants: grey, white, sick or normal.

- **Lying down**: rotated a quarter turn with `translate` and `rotate`.
- **Flipped**: mirrored with `scale(-1, 1)` around the sprite's centre.
- **Poisoned**: the sprite wobbles sideways (`Math.sin(S.t * 5 + x) * 0.6`, rounded) and is drawn in two pieces: the top as it is, and the legs squashed shorter, so the hero crouches.
- **Sparkles** (Morrow's robe, `spr.sparkle`): four sparkles twinkle on random hair or body pixels. Each sparkle has a "slot" that changes about twice a second; a hash of the slot number (`sin(...) × 43758.5453`, keeping only the fraction) picks a random but repeatable pixel, and `sin(phase × π)` fades it in and out. Each is a bright pixel with four dimmer ones around it: a tiny star.

