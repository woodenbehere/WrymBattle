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

The game has drawn things in two ways over its life, and both are still in use:

1. **Pixel sprites at 1×.** The original art: each sprite is a little map of letters, one per pixel, and a palette saying what colour each letter is (see [[sprites-and-palettes|Sprites and palettes]]). Drawing a sprite fills one 1 × 1 rectangle per pixel.
2. **Hand-drawn art at 3×.** From version 3.178 on, battle, fishing, the walk-in maps and many other scenes draw at **three times** the detail. The canvas itself is made 3 × bigger (768 × 432), and the drawing is scaled by 3, so ordinary code still thinks in 256 × 144 coordinates, but a 3× picture can put a detail on each of the nine real pixels inside one game pixel. Heroes, monsters, dragons, summons, townsfolk, animals, fish and furniture all have hand-drawn 3× versions (see [[hand-drawn-art|Hand-drawn art]]).

The function `setZoom(z)` changes the canvas size; [[art/heroes/2070-high-detail-battle-sprites.js]] hooks it so battle and fishing always draw at 3×.

## Draw once, copy every frame

Drawing a detailed dragon shape by shape takes a few milliseconds, far too slow to do 60 times a second. So almost everything is drawn **once** onto a hidden canvas (one created with `document.createElement('canvas')` and never put on the page), and then *copied* onto the screen each frame with `ctx.drawImage(hidden, x, y)`, which is very fast.

These hidden canvases are kept in caches keyed by everything that affects the picture: `MON_HD` for monsters (keyed by design and palette), `HR.cache` for heroes, `DRG.cache` for dragon frames, `PORT_CACHE` for portraits, and so on. A recoloured monster gets its own entry, drawn once in its own colours.

Variants are cached the same way: each hero has a normal picture, a grey one (knocked out or stoned), a pure white one (the hit flash) and a sickly green one (poisoned), all drawn once.

## When phones throw pictures away

Phones save memory by quietly wiping canvases while an app is in the background. A cached canvas can come back blank. [[art/2090-hand-drawn-summons.js]] guards against this: `hrKeep(canvas)` saves a copy of the pixels and remembers one solid pixel to check; `hrEnsure(canvas)` checks that pixel (at most once a second) and, if it's gone transparent, puts the saved copy back. The game calls `hrEnsure` before drawing any cached picture, and resets the checks whenever the app comes back to the front.

## Colour arithmetic

Pictures are given a few base colours and work out their own lights and shadows:

- **`pShade(hex, k)`** ([[art/heroes/1910-head-and-shoulders-portraits-for-the-par.js]]) lightens a colour toward white when `k` is positive (`0.3` is 30% of the way) and darkens it toward black when negative. Almost every highlight and shadow in the game is a `pShade` of a base colour.
- **`hdMix(a, b, t)`** ([[minigames/fishing/2130-hand-drawn-fishing.js]]) mixes two colours, `t` of the way from `a` to `b`.
- **`greyOf(hex)`** ([[art/0050-sprites-12px-wide-facing-left.js]]) turns a colour into a slightly purplish grey for knocked-out and petrified sprites.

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
