---
title: Campfire scenes
summary: When the party rests, one of five little scenes plays by the fire for about five and a half seconds: a feast with fireworks, falling stars, a song, a night watch, or a sparring match. All drawn in code.
---
Resting at camp used to be a fade to black. Version 3.45 made it a moment with the characters: one of five short scenes, chosen at random, each a tiny animated painting. Every scene is a function of the time `t` since it started, redrawn every frame; there are no image files. Many later camp files build on this one.

@@ ^
**`cRand(k)`: a repeatable random number.** `sin(k × 127.1 + 311.7) × 43758.5453`, keeping only the fractional part. It looks random but always gives the **same** answer for the same `k`. That's essential when redrawing every frame: stars placed with `Math.random()` would jump about every frame, but stars placed with `cRand(k)` stay put. (This formula is a well-known trick from shader programming.)

@@ campSpr
**`campSpr(c, key, x, y, o)`** draws a hero by key (`'fighter'`, `'thief'`…), with options such as `flip` (facing the other way) and `lie` (lying down).

@@ campFire
**`campFire(c, x, y, t, big)`**, the campfire:

- **Logs**: two darker logs crossed on a longer one.
- **Glow**: a **radial gradient** of warm orange fading to nothing, lighting the ground around it.
- **Flames**: five vertical bars of alternating orange and yellow. Each one's height flickers with its own sine wave (`sin(14t + 1.7k)`), and the outer ones are shorter (`− |k − 2| × 2`), so together they make a flame shape.
- **Core**: a pale core that jitters.
- **Sparks**: four sparks rising and fading. Each one's progress `ph` loops from 0 to 1 (`(0.9t + k/4) % 1`), sets its height and its transparency, and they're spaced a quarter apart so there's always one rising.

@@ campBackdrop
**`campBackdrop(c, t, a)`**, the night:

- **Sky and ground** are one gradient. Its colour jumps sharply at 62–63%, which draws the horizon in a single fill.
- **Stars**: 46 stars at `cRand` positions, each twinkling at its own phase.
- **Crescent moon**: a pale circle with a sky-coloured circle drawn slightly offset on top, which "bites" a crescent out of it.
- **Treeline**: dark triangles every 13 pixels, with repeatable random heights.
- **Tent**: a light triangle with a darker triangle for its shaded side, and a dark doorway.

@@ "feast(c, t) {"
**The feast.**

- Ilse, Senna and Morrow sit by the main fire.
- At a smaller fire, **Garrick turns a boar on a spit**: two posts and a bar; the boar is two ellipses whose top shifts and changes shade with `sin(3t)` as it turns. Drips of fat fall and smoke rises. Vesh waits with a plate.
- **Morrow's fireworks**, 14 of them, launched one after another:
  - Each **rocket** flies from his hand towards its burst point. Across, it moves at an even pace; up, it follows `1 − (1 − q)²`, an ease-out, so it slows as it rises like a real rocket. It has a faint trail.
  - It then **bursts** into a ring of 12 sparks, spreading outwards (`r` grows), fading, and drooping as gravity pulls on them (`+ q² × 6`), with a white flash at the moment of the burst.

@@ "stars(c, t) {"
**Falling stars.** Four heroes lie on their backs around a small fire; Senna sits up, pointing. Five **shooting stars** streak across in turn, each a short line with a gradient from bright to transparent, so it has a tail. After two seconds, a **constellation** fades in: six stars joined by faint blue lines.

@@ "song(c, t) {"
**A song.** Vesh sits on a log, swaying, playing a lute (a body ellipse and a neck). **Musical notes** float up and away from it, alternating left and right, fading as they rise; every other one has a flag. The others sit round the fire, and **fireflies** drift and blink in the dark.

@@ "watch(c, t) {"
**The night watch.** Four heroes sleep under blue blankets, with "z"s rising from each (text drawn with `fillText`). **Garrick paces** back and forth, his position a slow sine wave; he turns to face the way he's walking (whether the cosine, its rate of change, is negative). His **lantern** casts a warm radial glow and swings with him. In a tree, an **owl**'s yellow eyes blink every 2.3 seconds.

@@ "spar(c, t) {"
**Sparring.** Garrick and Vesh take turns to **lunge** (`sin(ph·π)`, out and back) with wooden practice swords; when the blades meet, sparks fly. Ilse bounces with excitement, Morrow watches holding a glowing book, and Senna has three little coloured spirits **orbiting** her (angles from time, spaced a third of a circle apart, with a different vertical rate so they loop).

@@ campCaption
Each scene has a one-line caption.

@@ campScene
**`campScene(ms)`** picks a scene, shows its caption, and plays it with `addFx` for 5.6 seconds (or `ms`). It fades in over the first 10% and out over the last 10% (`globalAlpha`). `zOver()` makes it draw in plain screen coordinates whatever the map's zoom. An error in a scene is logged rather than breaking the rest.
