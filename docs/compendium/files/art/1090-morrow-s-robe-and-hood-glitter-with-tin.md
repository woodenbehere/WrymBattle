---
title: Morrow's glittering robe
summary: Tiny light-blue sparks twinkle on Morrow's robe and hood, and green ones on his promoted hat, chosen by a repeatable pseudo-random hash.
---
Morrow's robe twinkles. `drawSpriteSparkle` (called by `drawSprite`) adds three tiny sparks on top of any sprite marked `sparkle`, and three green ones on the hat of a sprite marked `hatSpark`. The 3× battle sprites do the same trick in [[art/heroes/2070-high-detail-battle-sprites.js]].

@@ ^
**`drawSpriteSparkle`** runs after `drawSprite` has drawn a sprite pixel by pixel (v3.262; it used to wrap `drawSprite`). Nothing is added for sprites without `sparkle`, or when the hero is down, lying, stoned or flashing white.

`SPK` caches, per sprite map, the list of pixels where a spark may appear: every hair, hood or robe pixel (`h`, `H`, `b`, `B`).

@@ "for (let k = 0; k < 3; k++) {"
**Three sparks, each twinkling on its own.** For each spark `k`:

- Time is divided into **slots** about 0.45 s long (`now × 2.2`), staggered per spark (`+ k × 0.37`), so the three don't change place together.
- The slot number is turned into a "random" number with a well-known shader trick: take the sine of a number multiplied by a large constant, multiply by 43758.5453, and keep only the fraction. The same slot always gives the same number, so a spark stays on the same pixel for its whole slot, then jumps somewhere new. The sprite's position is mixed in so two Morrows don't sparkle in step.
- `ph` is how far through its slot the spark is, and `sin(ph × π)` rises from 0 to 1 and back: the spark fades in and out. It's skipped while very faint.
- It's drawn as one pixel, pale white at its brightest, light blue otherwise; mirrored if the sprite is flipped.

@@ "if (spr.hatSpark)"
**The hat.** For a sprite with `hatSpark`, three more sparks twinkle on its hat pixels (`t`, `T`) in green, each a little faster than the last and with different hash constants, so the hat glitters out of step with the robe.
