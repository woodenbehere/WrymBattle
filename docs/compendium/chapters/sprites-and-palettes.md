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

!shot closeup_world_tiles | The original 1× art, close up: on the world map the party leader is still a 12-pixel sprite drawn letter by letter from its map

`drawSprite(c, spr, x, y, o)` in [[art/0050-sprites-12px-wide-facing-left.js]] draws a sprite with its **feet at `x, y`**: centred across, standing on `y`. It walks every row and column, skips `.`, looks up the colour and fills a 1 × 1 rectangle. Options in `o`:

- `flip` mirrors it (sprites are drawn facing left, toward the enemies);
- `ko` or `lie` draws it lying down, by swapping rows and columns;
- `ko` or `stone` swaps in the grey palette;
- `white` draws every pixel white, for the hit flash.

Since v3.263 `drawSprite` reads in one place: it calls each later feature's step by name (`drawSpriteDirect` picks the 3× battle heroes, Bobby walking, a horse, a poisoned hero squatting or Morrow's glittering robe), and the pixel-by-pixel drawing above is `drawSpritePixels`, which everything falls back to.

```try
id: sprite-pixels
title: Draw Garrick pixel by pixel
kind: art
show: drawSpritePixels
inputs: Standing = {} | Facing right = { flip: true } | Knocked out = { ko: true } | Hit flash = { white: true }
ideas: Change Garrick's tunic colour `b` to `'#b33d3d'` | Draw a second hero beside him, `SPR.thief`, at x = 22 | In the code above, change `fillRect(…, 1, 1)` to `2, 2` and see each pixel bleed into its neighbour | Turn the stone and knocked-out grey palette back to colour by replacing `spr.grey` with `spr.pal`
---
const c = picture(26, 18, { zoom: 10, bg: '#1c2a1f' });
const garrick = { ...SPR.fighter, pal: { ...SPR.fighter.pal } };
garrick.pal.b = '#3d6fb3'; // his tunic: try another colour
drawSpritePixels(c, garrick, 13, 16, input);
```

```try
id: grey-palette
title: The knocked-out grey, worked out from each colour
kind: art
show: greyOf
ideas: Remove the `* 0.5 + 18` to see a plain greyscale | Change `l - 5` and `l + 6` to `l + 10` and `l - 10` for a warm grey instead of a purple one | Change the weights `0.3, 0.59, 0.11` to `1/3` each
---
const spr = SPR.white;
const keys = Object.keys(spr.pal);
const c = picture(keys.length * 8 + 30, 34, { zoom: 6, bg: '#22202a' });
keys.forEach((k, i) => {
  c.fillStyle = spr.pal[k]; c.fillRect(i * 8, 0, 7, 7);
  c.fillStyle = greyOf(spr.pal[k]); c.fillRect(i * 8, 9, 7, 7);
});
const grey = { ...spr, pal: Object.fromEntries(keys.map(k => [k, greyOf(spr.pal[k])])) };
drawSpritePixels(c, spr, keys.length * 8 + 8, 32, {});
drawSpritePixels(c, grey, keys.length * 8 + 22, 32, {});
table(keys.map(k => [k, spr.pal[k], greyOf(spr.pal[k])]), ['letter', 'colour', 'grey']);
```

## Recolouring for free

Because the colours live in the palette, the same map can be drawn many ways:

- `greyOf` builds a grey palette for every sprite once at start-up.
- Villagers get palettes built by `VPAL({ h: hair, t: tunic, p: trousers, s: skin })`, so a crowd of townsfolk can share three body shapes with endless colour combinations. Poker night's four friends are made this way.
- Monster families share one map with different palettes: wolves, frost wolves and den wolves are the same drawing.

The hand-drawn 3× art kept this idea: each design reads its colours from the creature's palette, so every recoloured cousin gets the detailed art in its own colours.

```try
id: villagers-vpal
title: A crowd from three body shapes
kind: art
show: VMAP, VPAL
ideas: Add a fourth hair colour to `hairs` | Give everyone the same tunic colour and see how much the hair alone tells them apart | Draw a new body shape: copy `kid` into `VMAP.kid2` and change a row
---
seed(4);
const hairs = ['#5a3a24', '#d8b060', '#1c1a20', '#e8e8f0', '#a8502a'];
const tunics = ['#a83a3a', '#3a6ab0', '#5a8a3a', '#6a4a8a', '#c88a2a'];
const shapes = ['man', 'woman', 'kid'];
const c = picture(14 * 10, 2 * 16, { zoom: 5, bg: '#7a9a5a' });
for (let i = 0; i < 20; i++) {
  const body = shapes[i % 3];
  const villager = { map: VMAP[body], pal: VPAL({ h: pick(hairs), t: pick(tunics), d: pick(tunics), p: '#3a3a58' }) };
  drawSpritePixels(c, villager, 7 + (i % 10) * 14, 15 + Math.floor(i / 10) * 16, { flip: i % 2 === 1 });
}
```

```try
id: scale3x
title: Scale3x: enlarging pixel art without the staircase
kind: art
show: hrScale3
inputs: Garrick = 'fighter' | Vesh = 'thief' | Ilse = 'white' | Morrow = 'black'
ideas: In `hrScale3`, delete the line `if (B !== H && D !== F) {` and its closing brace and watch it go wrong | Make the first two pictures use `{ zoom: 4 }` to compare more closely | Try Scale3x twice (`hrScale3(hrScale3(m, 12), 36)`) for 9×
---
const spr = SPR[input], m = spr.map.map(r => r.padEnd(12, '.'));
const paint = (grid, w, title) => {
  const c = picture(w + 2, grid.length + 2, { zoom: title === 'base' ? 9 : 3, caption: title === 'base' ? '1× (each pixel shown ×9)' : title });
  grid.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.' || !spr.pal[ch]) return;
    c.fillStyle = spr.pal[ch];
    c.fillRect(x + 1, y + 1, 1, 1);
  }));
};
// before: every pixel made into a 3 × 3 block
const blocky = m.flatMap(r => { const row = [...r].flatMap(ch => [ch, ch, ch]).join(''); return [row, row, row]; });
paint(blocky, 36, 'Each pixel ×3: staircase edges');
// after: Scale3x looks at each pixel's neighbours and rounds the corners
paint(hrScale3(m, 12), 36, 'Scale3x: rounded edges');
// then hrGrid adds light on the top and left of each colour region, shade on the bottom and right
const G = hrGrid({ map: spr.map, pal: spr.pal });
const c = picture(38, G.H + 2, { zoom: 3, caption: 'Scale3x + light and shade (hrGrid)' });
G.C.forEach((row, y) => row.forEach((col, x) => { if (col) { c.fillStyle = col; c.fillRect(x + 1, y + 1, 1, 1); } }));
```

## From 1× to 3×: Scale3x

When the battle screen moved to 3× detail, the pixel heroes were first enlarged with **Scale3x** (`hrScale3` in [[art/heroes/2070-high-detail-battle-sprites.js]]), a classic pixel-art enlarger. Simply making each pixel a 3 × 3 block keeps every staircase edge; Scale3x looks at each pixel's eight neighbours and, where two neighbours form a diagonal edge, fills the corner sub-pixels to round it off. Then `hrGrid` adds light along the top and left of each colour region and shade along the bottom and right, so flat sprites gain a little volume. Hand-placed details (two eyes instead of one pixel, stitches, belts) went on top. Later still, each hero was redrawn from scratch: see [[hand-drawn-art|Hand-drawn art]].
