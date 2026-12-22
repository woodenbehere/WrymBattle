---
title: How the game draws
summary: No image files: every picture is drawn by code onto canvases, at a tiny resolution or at 3× detail, and cached.
shots: battle_wyrm map_farmhouse overworld chess-3d
---
Drakes of Dusk and Dawn has **no image files** apart from its app icons. Every hero, monster, dragon, tree, building, portrait, chess piece and fish is drawn by JavaScript onto an HTML `<canvas>` while the game runs. This part of the book explains how.

## The canvas

A canvas is a grid of pixels the code can draw on with commands like "fill this rectangle with this colour". The game's screen is one canvas, `cv`, set up in [[core/0020-a-few-busy-functions-tapping-drawing.js]]:

- It's **256 × 144** game pixels, the size of a 16-bit console's picture stretched to 16:9.
- The page scales it up to fill the screen with smoothing **off**, so every game pixel becomes a sharp square block on your phone.
- Drawing calls use `ctx`, the canvas's 2D drawing context: `ctx.fillStyle = '#c84a3a'; ctx.fillRect(x, y, w, h);`.

## Two levels of detail

!shot closeup_goblin_slime | The 3× level of detail, close up: each monster is a hand-drawn design painted once with smooth shapes, snapped to its own colours and outlined, then copied every frame

The game has drawn things in two ways over its life, and both are still in use:

1. **Pixel sprites at 1×.** The original art: each sprite is a little map of letters, one per pixel, and a palette saying what colour each letter is (see [[sprites-and-palettes|Sprites and palettes]]). Drawing a sprite fills one 1 × 1 rectangle per pixel.
2. **Hand-drawn art at 3×.** From version 3.178 on, battle, fishing, the walk-in maps and many other scenes draw at **three times** the detail. The canvas itself is made 3 × bigger (768 × 432), and the drawing is scaled by 3, so ordinary code still thinks in 256 × 144 coordinates, but a 3× picture can put a detail on each of the nine real pixels inside one game pixel. Heroes, monsters, dragons, summons, townsfolk, animals, fish and furniture all have hand-drawn 3× versions (see [[hand-drawn-art|Hand-drawn art]]).

The function `setZoom(z)` changes the canvas size; [[art/heroes/2070-high-detail-battle-sprites.js]] hooks it so battle and fishing always draw at 3×.

## Draw once, copy every frame

Drawing a detailed dragon shape by shape takes a few milliseconds, far too slow to do 60 times a second. So almost everything is drawn **once** onto a hidden canvas (one created with `document.createElement('canvas')` and never put on the page), and then *copied* onto the screen each frame with `ctx.drawImage(hidden, x, y)`, which is very fast.

These hidden canvases are kept in caches keyed by everything that affects the picture: `MON_HD` for monsters (keyed by design and palette), `HR.cache` for heroes, `DRG.cache` for dragon frames, `PORT_CACHE` for portraits, and so on. A recoloured monster gets its own entry, drawn once in its own colours.

Variants are cached the same way: each hero has a normal picture, a grey one (knocked out or stoned), a pure white one (the hit flash) and a sickly green one (poisoned), all drawn once.

## When phones throw pictures away

Phones save memory by quietly wiping canvases while an app is in the background. A cached canvas can come back blank. [[art/0055-the-drawing-toolkit.js]] guards against this: `hrKeep(canvas)` saves a copy of the pixels and remembers one solid pixel to check; `hrEnsure(canvas)` checks that pixel (at most once a second) and, if it's gone transparent, puts the saved copy back. The game calls `hrEnsure` before drawing any cached picture, and resets the checks whenever the app comes back to the front.

## Colour arithmetic

Pictures are given a few base colours and work out their own lights and shadows:

- **`pShade(hex, k)`** ([[art/0055-the-drawing-toolkit.js]]) lightens a colour toward white when `k` is positive (`0.3` is 30% of the way) and darkens it toward black when negative. Almost every highlight and shadow in the game is a `pShade` of a base colour.
- **`hdMix(a, b, t)`** (same file) mixes two colours, `t` of the way from `a` to `b`.
- **`greyOf(hex)`** ([[art/0050-sprites-12px-wide-facing-left.js]]) turns a colour into a slightly purplish grey for knocked-out and petrified sprites.

```try
id: colour-ladder
title: A ladder of lights and shadows from one colour
kind: art
show: pShade, hdMix
inputs: Dragon red = '#c84a3a' | Slime green = '#5aa04a' | Garrick blue = '#3d6fb3' | Gold = '#c99a3c'
ideas: Change the steps to run from `-0.9` to `0.9` | In `pShade`, mix towards a warm white (`255, 240, 200`) instead of pure white and see the highlights turn golden | Mix two of the colours above with `hdMix` in the third row
---
const base = input; // the colour picked above
const steps = [-0.6, -0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45, 0.6];
const c = picture(steps.length * 12, 30, { zoom: 6 });
steps.forEach((k, i) => {
  c.fillStyle = pShade(base, k); // the shades the art uses for shadow and light
  c.fillRect(i * 12, 0, 12, 12);
});
for (let i = 0; i < 9; i++) {
  c.fillStyle = hdMix(base, '#3a6ac8', i / 8); // a blend from the base colour to blue
  c.fillRect(i * 12, 16, 12, 12);
}
table(steps.map(k => [k, pShade(base, k)]), ['k', 'colour']);
```

```try
id: hit-flash
title: The hit flash, a white silhouette
kind: art
show: monCanvas
pull: MON_ART.slime
bare: MON_ART
ideas: In the white branch, change `'#ffffff'` to `'#ff4040'` for a red flash | Change `'source-in'` to `'source-atop'`, then to `'destination-out'`, and compare | Change the outline colour `out: '#140c14'` in the call to hdPaint
---
const slime = MON.slime;
const normal = monCanvas(slime, false), white = monCanvas(slime, true);
const c = picture(normal.width * 2 + 12, normal.height + 4, { zoom: 3, bg: '#23303a' });
c.drawImage(normal, 2, 2);
c.drawImage(white, normal.width + 10, 2);
print(`The slime is drawn once at ${normal.width} × ${normal.height} pixels, then the flash is made from it.`);
```

```try
id: glow-lighter
title: Light that adds up: 'lighter'
kind: art
ideas: Change `'lighter'` to `'source-over'` and the glows stop brightening where they overlap | Change the glow colour to `'#40a0ff'` for magic | Add a fourth glow
---
// The game's torches, lava and spells draw glows with globalCompositeOperation = 'lighter'.
const c = picture(96, 64, { zoom: 5, bg: '#1a1420' });
c.globalCompositeOperation = 'lighter';
for (const [x, y] of [[36, 30], [56, 30], [46, 44]]) {
  const g = c.createRadialGradient(x, y, 0, x, y, 22);
  g.addColorStop(0, pShade('#e0683c', 0.2));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 96, 64);
}
```

```try
id: draw-once
title: Draw once, copy every frame
kind: logic
pull: MON_ART.wolf
bare: MON_ART
ideas: Change `times` to 200 | Try `MON.wolf` instead of the slime
---
const times = 60;
const def = MON.wolf;
const draw = () => hdPaint(def.w + 2, def.h + 2, { tx: 1, ty: 1, out: '#140c14', draw: a => MON_ART.wolf(a, (ch, f) => def.pal[ch] || f, pShade) });
let t = performance.now();
let cv;
for (let i = 0; i < times; i++) cv = draw();
const paint = performance.now() - t;
const c = picture(cv.width, cv.height, { zoom: 3 });
t = performance.now();
for (let i = 0; i < times; i++) c.drawImage(cv, 0, 0);
const copy = performance.now() - t;
table([['Paint it from shapes', (paint / times).toFixed(3) + ' ms'], ['Copy the finished picture', (copy / times).toFixed(3) + ' ms']], ['Each time', 'Takes']);
print(`Copying is about ${Math.round(paint / Math.max(copy, 0.001))} times faster, so the game paints each monster once and copies it every frame.`);
```

## Tricks with compositing

The canvas can combine new drawing with what's already there in different ways (`globalCompositeOperation`):

- `'source-in'` or `'source-atop'` with a white fill turns a picture into a white silhouette of itself: the hit flash.
- `'lighter'` adds colours together, so overlapping orange glows brighten like real light: lava glow, torches, magic.
- `'destination-out'` cuts holes: night is a dark layer with holes cut out where the lights are (see [[light-weather-seasons|Light, weather and seasons]]).

## Where to read next

- [[sprites-and-palettes|Sprites and palettes]]: the original pixel sprites and how they're drawn.
- [[hand-drawn-art|Hand-drawn art]]: the two painters (`hrPaint` and `hdPaint`) behind every 3× picture, and how heroes, monsters and dragons are built with them.
- [[maps-and-isometric|Maps and isometric rooms]]: tiles, the world map, and the 3D-looking rooms.
- [[light-weather-seasons|Light, weather and seasons]].
