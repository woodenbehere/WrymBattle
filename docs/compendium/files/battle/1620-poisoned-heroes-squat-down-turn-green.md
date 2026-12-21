---
title: Poisoned heroes look sick
summary: Poisoned heroes crouch, wobble, turn green and have green bubbles rising over their heads.
---
Version 3.104 made poison visible at a glance. Three effects, each simple, together very readable at this tiny size.

@@ ^
**`sickCol(c)`: a sickly version of any colour.** It splits a `#rrggbb` colour into red, green and blue (`>> 16`, `>> 8`, `& 255` pick out each byte of the number), works out its **brightness** `L` (the standard weights 0.3, 0.59, 0.11, because eyes are most sensitive to green), then:

- red is cut to 62%;
- green is kept at 72%, plus some brightness, plus 48 (capped at 255);
- blue is halved.

Everything goes greenish but keeps its light and shade, so the sprite is still recognisable. Results are kept in a `Map` (**memoisation**: each colour is only worked out once), since this runs for every pixel of every poisoned sprite every frame. Later the hand-drawn heroes use it too, to make their sick versions.

@@ drawSickSprite
**Crouching.** For a poisoned hero (not knocked out, lying down or stoned), the letter-map sprite is drawn by hand here (`drawSickSprite`, which `drawSprite` uses for it) instead of normally:

- **Two rows are left out** of the legs (6 and 4 rows from the bottom), so the hero is two pixels shorter and appears to squat.
- The whole sprite **wobbles** sideways by a pixel (a sine of time, offset by the hero's position so they don't wobble together).
- Every pixel is drawn in its sick colour (or white while flashing from a hit).
- Two extra pixels on each side at the bottom **splay the feet**, so the crouch reads at this size.

@@ drawPoisonBubbles
**`drawPoisonBubbles(c, x, top, seed)`**, called from the battle's drawing for each poisoned hero: five bubbles, each:

- **circling** the hero's head (angle from time, spaced a fifth of a circle apart);
- **rising** over and over: `rise` goes from 0 to 1 and wraps round (`% 1`);
- 2 pixels, growing to 3 near the top, then fading out over the last 15% of the rise;
- with a light highlight pixel;
- at the very top, popping into two specks.

`seed` (different for each hero) keeps their bubbles out of step.
