---
title: Morrow hates the dark
summary: Version 3.252: when Morrow leads through a town at night (or anywhere in Gloamhollow), he casts a little torch that floats above his head, lighting the street around him.
shots: street_g_west
---
@@ ^
**`mtOn()`**: how strongly the torch should burn, from 0 to 1: only when **Morrow is leading** (and not during Vesh's night) in a town; as dark as it is (`nightAmt`), but at least 0.7 underground in Gloamhollow, where it's always dim.

@@ "layer('castleRender', 'morrow-torch'"
Drawn after everything else (a [[hooks-and-layers|layer]] on `castleRender`), above the leader's head (`S.pScreen`), scaled for perspective on a street:

- **Once a night per town**, he casts it: a line in the log (one of three), and the flame **flares** as it appears, growing in over 0.6 seconds. "A night" is counted from noon to noon (`day − 1` before noon), so midnight doesn't count as a new night.
- **The light it throws**: a big warm radial glow centred a little below the flame (on the ground and walls around him), and a bright halo around the flame itself, both added with `lighter` compositing. Its size flickers with the flame.
- **The flame**: an orange tongue (three quadratic curves: up each side to a tip that leans with the flicker, and round the bottom), a yellow heart inside it, and a white core. The flicker `fl` is the sum of two sine waves at unrelated speeds (11 and 17.3), which never quite repeats, and the whole torch **bobs** gently.
- **Embers**: four sparks drifting up off the tip and fading.
