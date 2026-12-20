---
title: Sprites and palettes
summary: The original pixel art: pictures written as rows of letters, coloured by a palette, drawn one pixel at a time.
---
The game's first art, and the base for much of what came later, is **pixel sprites written as text**. Each sprite is a small map of letters plus a palette.

## A sprite is text

Here is Garrick, from `SPR` in [[data/0040-spr.js]]:

```js
fighter: {
  pal: { h: '#a7b0ba', H: '#6c7580', s: '#c48a5e', e: '#1b1012', b: '#3d6fb3', … },
  map: [
    '....HHHH....',
    '...hhhhhhH..',
    '...seshhhH..',
    …
    '..kkk.kkk...',
  ],
},
```

- `map` is a list of rows, each 12 characters wide. Each character is one pixel.
- `.` means transparent.
- Every other letter is looked up in `pal`, the palette, to get its colour. By convention `h`/`H` is hair or helmet (light and dark), `s` skin, `e` eyes, `b`/`d` body (main and dark), `k` boots, `w` a white trim, `g` gold.

Writing art as text makes it easy to change a colour everywhere at once (change the palette), and to make variants: a promoted Garrick (`fighterP`) has the same idea with a new map and palette. Monsters (`MON` in [[data/0150-mon.js]]), villagers (`NPCSPR` in [[data/0290-npcspr.js]]) and many small objects use the same format.

## Drawing one

`drawSprite(c, spr, x, y, o)` in [[art/0050-sprites-12px-wide-facing-left.js]] draws a sprite with its **feet at `x, y`**: centred across, standing on `y`. It walks every row and column, skips `.`, looks up the colour and fills a 1 × 1 rectangle. Options in `o`:

- `flip` mirrors it (sprites are drawn facing left, toward the enemies);
- `ko` or `lie` draws it lying down, by swapping rows and columns;
- `ko` or `stone` swaps in the grey palette;
- `white` draws every pixel white, for the hit flash.

Nine later files hook `drawSprite`: battle poses, Morrow's glittering robe, poisoned heroes squatting, the 3× battle heroes, and more. So the plain version here is mostly a fallback.

## Recolouring for free

Because the colours live in the palette, the same map can be drawn many ways:

- `greyOf` builds a grey palette for every sprite once at start-up.
- Villagers get palettes built by `VPAL({ h: hair, t: tunic, p: trousers, s: skin })`, so a crowd of townsfolk can share three body shapes with endless colour combinations. Poker night's four friends are made this way.
- Monster families share one map with different palettes: wolves, frost wolves and den wolves are the same drawing.

The hand-drawn 3× art kept this idea: each design reads its colours from the creature's palette, so every recoloured cousin gets the detailed art in its own colours.

## From 1× to 3×: Scale3x

When the battle screen moved to 3× detail, the pixel heroes were first enlarged with **Scale3x** (`hrScale3` in [[art/heroes/2070-high-detail-battle-sprites.js]]), a classic pixel-art enlarger. Simply making each pixel a 3 × 3 block keeps every staircase edge; Scale3x looks at each pixel's eight neighbours and, where two neighbours form a diagonal edge, fills the corner sub-pixels to round it off. Then `hrGrid` adds light along the top and left of each colour region and shade along the bottom and right, so flat sprites gain a little volume. Hand-placed details (two eyes instead of one pixel, stitches, belts) went on top. Later still, each hero was redrawn from scratch: see [[hand-drawn-art|Hand-drawn art]].
