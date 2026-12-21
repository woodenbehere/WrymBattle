---
title: Bees around the hives
summary: Version 3.144.1: five bees per hive fly lazy figure-of-eight loops out over the wildflowers, and as dusk falls each one, at its own moment, pulls in towards the hive door and slips inside; at dawn they come back out.
shots: map_farm
---
@@ ^
**`beeRoam()`**: how far out the bees fly, from 1 in full daylight to 0: it falls as darkness rises (`nightAmt`), reaching 0 when it's three quarters dark.

**Drawing** (a [[hooks-and-layers|layer]] on `castleRender`, on the farm when bees are out), for each hive and each of its five bees:

- **A seed** `sd` from the hive and bee number gives each bee its own speed (`sp`), loop size (`R`, 8 to 30 pixels) and starting point, using the fractional part of multiples of it (`(sd × 0.37) % 1`) as cheap fixed "random" numbers.
- **The loop**: `x = sin(φ) × R` and `y = sin(2φ) × R × 0.45`. Because y goes round **twice** as fast as x, the path is a **figure of eight** (a Lissajous curve). A fast small jitter on top (`sin(t × 9)`, `cos(t × 11)`) makes the flight buzzy.
- **Bedtime**: each bee has its own threshold (`th`), later for each bee. As `roam` falls past it, `s` goes from 1 to 0, and the bee's position is blended between its loop and the hive's door. The blend uses **smoothstep**, `s² (3 − 2s)`, which starts and ends gently instead of moving at a constant rate, so bees glide home rather than snap.
- **The bee**: a shadow, a dark outline, a yellow body with a stripe, a head on whichever side it's flying towards (from the sign of `cos φ`, the direction of motion), and **wings** that flicker between up and out 12 times a second.

Bees off screen are skipped.
