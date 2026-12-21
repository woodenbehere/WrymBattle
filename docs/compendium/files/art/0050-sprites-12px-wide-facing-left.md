---
title: Pixel sprites
summary: drawSprite, which draws a 12-pixel-wide letter-map sprite one pixel at a time, and the grey palettes for knocked-out heroes.
---
The game's original sprite drawer. Sprites are maps of letters with a palette (see [[sprites-and-palettes|Sprites and palettes]]); the data itself, `SPR`, is in [[data/0040-spr.js]].

@@ greyOf
**`greyOf(hex)`** turns a colour into grey for knocked-out and petrified heroes.

`parseInt(hex.slice(1), 16)` turns `'#3d6fb3'` into one number. `n >> 16` shifts it right 16 bits to get the red part, `(n >> 8) & 255` the green and `n & 255` the blue. The brightness is the standard mix of 30% red, 59% green and 11% blue (the eye is most sensitive to green). It's then halved and lifted by 18, so the grey is darker and flatter than the original: a knocked-out hero looks drained. The final colour has a touch less red and a touch more blue than pure grey, which reads as a cool, stony grey.

@@ "for (const k in SPR)"
At start-up, every sprite gets a `grey` palette with the same letters as its normal one, each colour passed through `greyOf`.

@@ drawSprite
**`drawSprite(c, spr, x, y, o)`** picks how each sprite is drawn (v3.262; this used to be eight hooks and an older wrapper):

- **A hero standing about on the farm** (flat): `drawPartyOnFarm`, which faces them the right way and draws Morrow's missile.
- **Anything else** goes to **`drawSpriteDirect`**, which tries, in order: Bobby walking, front, back or side on (`drawBobbyWalking`); a horse's painting (`drawHorseSprite`); registering a townsperson for the 3× treatment (`hrRegisterTownsfolk`); the **3× hand-drawn** picture where that's used (`drawSpriteHd`); a **poisoned** hero's crouch (`drawSickSprite`); and otherwise the letter-map sprite, pixel by pixel (`drawSpritePixels`, below), with Morrow's sparkle on top (`drawSpriteSparkle`).
- Afterwards a party member's place on screen is noted for their speech bubble (`PTY_SCR`).

@@ drawSpritePixels
**`drawSpritePixels(c, spr, x, y, o)`** draws sprite `spr` on canvas context `c` with its feet at `x, y`. `w` is the sprite's width (12 unless the sprite says otherwise with `wd`), `h` its height in rows.

The palette is chosen first: grey when knocked out or stoned; `null` for the white hit flash (every pixel is then drawn white); otherwise the normal palette.

@@ drawSprite / if (o.ko || o.lie)
**Lying down.** A knocked-out or lying sprite is drawn rotated a quarter turn: pixel `(i, j)` is drawn at `(h - 1 - j, i)`, so rows become columns. It's placed so its middle is at `x` and it rests on the ground. A letter missing from the palette is drawn mid-grey (`'#777'`) rather than left out.

@@ drawSprite / const ox = Math.round(x - w / 2)
**Standing.** The top-left corner is worked out from the feet (`x` minus half the width, `y` minus the height), rounded to whole pixels. Then every letter that isn't `.` is drawn as a 1 × 1 rectangle in its colour. With `flip`, the column is mirrored (`w - 1 - i`) so the sprite faces right.

This draws one rectangle per pixel, which is slow compared to copying a cached picture; that's fine for a few 12 × 14 sprites, and the 3× hero sprites that replaced it in battle are cached (see [[art/heroes/2070-high-detail-battle-sprites.js]]).
