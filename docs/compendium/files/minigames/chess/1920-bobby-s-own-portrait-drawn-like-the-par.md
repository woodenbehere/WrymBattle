---
title: Bobby's portrait
summary: A 32 × 32 portrait of Bobby, drawn with rectangles in the same style as the party's, shown at the chess board.
shots: chess
---
At the chess board Bobby sits opposite your hero, so he needed a portrait to match the party's. It's drawn exactly like the party portraits in [[art/heroes/1910-head-and-shoulders-portraits-for-the-par.js]]: filled rectangles on a 32 × 32 canvas, shaded with `pShade`, then cached.

@@ ^
`BOBBY_PORT` caches the finished portrait, so it's drawn once.

@@ drawBobbyPortrait
**`drawBobbyPortrait()`**: `R` fills a rectangle and `D` one pixel. Skin, three shades of it, near-black hair with a highlight, and grey for the hair at his temples.

**The backdrop** is four nested squares in warm browns, a lamplit room rather than the party's blue.

@@ "/* flannel shirt and overalls */"
**Flannel and overalls.** The shoulders widen row by row, like the party's (`17 + (y − 23) × 2.2` pixels wide, centred), in a flannel shirt under overall straps, with a collar.

@@ "/* a weathered, friendly face */"
**A weathered, friendly face**: the oval head with its shaded side, ears, smiling crinkled eyes and crow's feet, brows over a creased forehead, a nose, and a bushy black mustache, a little stubble, and black hair with a touch of grey at the temples. The finished picture is turned into an image address and cached.
