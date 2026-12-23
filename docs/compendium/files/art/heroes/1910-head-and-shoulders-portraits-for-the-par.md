---
title: Party portraits
summary: The 32 × 32 head-and-shoulders portraits in the party menu, each hero drawn with rectangles.
---
The party menu shows each hero as a small bust, "in the spirit of the SNES-era Final Fantasy menus". Each portrait is 32 × 32 pixels, drawn with nothing but filled rectangles, and cached as a picture. Highlights and shadows come from `pShade` ([[art/0055-the-drawing-toolkit.js]]).

@@ ^
`PORT_CACHE` keeps every portrait already drawn, keyed by hero, promotion and state.

@@ drawPortrait
**`drawPortrait(h)`** returns a portrait for hero `h` as an image address (a `data:` URL the menu can put in an `<img>`).

The cache key combines the hero, whether they're promoted (`P`, a new look after class advancement), and whether they're knocked out (`k`) or stoned (`s`), since those change the picture. A cached portrait is returned straight away.

Otherwise a 32 × 32 canvas is made. `R(X, Y, W, H, col)` fills a rectangle and `D(X, Y, col)` one pixel. The skin colour comes from the hero's sprite palette, with three shades made from it: `sk2` and `sk3` darker, `skL` lighter.

**In parts (v3.262).** So that no function runs past 150 lines, `drawPortrait` is split into named parts, each a function of its own just below it: `drawPortraitCanvas`; `drawPortraitBust`; `drawPortraitFighter`; `drawPortraitThief`; `drawPortraitWhite`; `drawPortraitBlack`; `drawPortraitSummoner`; `drawPortraitOutlineFrame` (outline the frame). Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "/* backdrop"
**The backdrop**: four nested squares, each a little lighter blue than the one around it: a soft vignette that makes the bust stand out from the menu.

@@ "const body = (main, dark, lite)"
**Shoulders.** `body` draws rows from y = 23 down to the bottom, each row wider than the last (`16 + (y − 23) × 2.2` pixels, at most 30) and centred (`x0 = 16 − w/2`; `w >> 1` halves a whole number). A dark edge on each side and a light stripe near the left make the shoulders look round, lit from the left.

`neck` is a small skin-shadow block with two darker lines.

@@ "const face = (o = {})"
**The face**, shared by every hero, with options:

- The head is a 12 × 13 block with its corners trimmed by single rows and columns, so it reads as an oval. The right side and chin are shaded (`sk2`), and a light patch sits on the left cheek: the light comes from the left, like everywhere in the menus.
- Ears stick out one pixel on each side.
- **Eyes**: closed (one dark line each) when knocked out or stoned; otherwise whites, an iris in the hero's colour, a dark pupil in the corner and a dark upper lid.
- **Brows** above them, and two extra pixels that tilt them down at the inner end for a stern look (`o.stern`, Garrick).
- A shaded nose, and a mouth: a straight line, or a smirk (Vesh) that rises at one end.
- Optional blush on both cheeks (Ilse and Senna).

@@ "if (key === 'fighter')"
**Garrick.** Plain: a blue tunic with steel shoulder plates (light top edges) and a gold detail. Promoted (Paladin): pale armour, a red cape behind both shoulders, and a cross in the tunic colour on the chest with gold above.

Then the face (stern, brown eyes, eyes shut when down), and swept-back hair built from overlapping rectangles: a spike to the left, a mass on top, highlight rows (`hl`) and shadow rows (`hd`) to give it shape, and sideburns. Promoted, a gold circlet with a jewel sits on top.

@@ "} else if (key === 'thief')"
**Vesh.** A smirk and dark brows, scruffy dark hair under a bandana whose knot trails off to the right in three steps. Unpromoted he wears a scarf around the lower face; promoted, a dark mask over the lower face and a coloured band on the bandana.

@@ "} else if (key === 'white')"
**Ilse.** A white hood with a trim colour, framing the face and falling past the shoulders, shaded darker on the right. A little golden hair shows at the sides, a white highlight runs across the top of the hood, and a blue mark sits on its front. Promoted: a gold band, a jewel on the forehead and gold trim.

@@ "} else if (key === 'black')"
**Morrow.** A deep hood fills most of the frame, and the face inside is almost black (`#16161c`) with two glowing yellow eyes (each with a white glint) — grey when he's down. A long beard spills out of the hood in widening then narrowing rows, shaded on the right. Promoted, a coloured band crosses the hood.

@@ "} else if (key === 'summoner')"
**Senna.** Long hair behind the shoulders (drawn first, so the robe covers it), a robe with a gold collar and pendant, blush, hair with highlights, a gold circlet with a pink jewel, and two small horns at the top. Promoted, the robe gains a coloured trim.

@@ "/* outline the frame"
**Finishing.** A one-pixel dark border frames the portrait.

For a knocked-out or stoned hero, the finished pixels are read back (`getImageData`), each turned grey (darker when knocked out), and, for stone, given a faint warm tint; then written back. The portrait is turned into a data URL, cached and returned.

@@ ffmPortrait
**`ffmPortrait(h)`** is what the party menu calls ([[ui/0670-the-party-menu-in-the-classic-style.js]]): the hero's `drawPortrait`, as an image address.
