---
title: The hand-drawn horse
summary: Version 3.205 painted the horse at the heroes' level of detail, from the side, the front and the back, in two trot frames, with or without its saddle and bridle; the rider is drawn between the horse's body and head when coming towards you. A horse left on the world map waits where you got off, and can be called from the action ring.
shots: map_stable overworld
---
@@ ^
### Painting the horse

**`horseCanvas(coat, view, fr, part, tack)`**: paints one horse with the hand-drawing kit, cached by all five choices (joined into a key with `|`). The **side** view is 25 × 18 game pixels, the front and back 16 × 18. Chestnut, palomino and bay horses have a white **blaze** down the face; chestnut, black and bay have white **socks**.

- **Side view**: the four **legs** first, the far pair in shadow and the near pair in the coat colour; at the trot (`fr` 1) the **diagonal pairs** swing together (near front with far hind), as a real trotting horse's do. Each leg has a knee and a hoof. Then the **tail** (a curve), the **body** (ellipses for the barrel, chest and rump), the **neck, mane and head** (a polygon with the mane along its top edge, ears, an eye, a nostril, the blaze). With `tack`: a saddle blanket, the saddle, girth, stirrup and the bridle and reins.
- **Front view** in two parts: the **body** (chest, front legs, shoulders) and the **head** (face, forelock, ears, blaze, bridle). They're separate so the rider can be drawn in between.
- **Back view**: the hind legs and broad rump, the tail down the middle, the front legs just visible between, and the saddle seen from behind.

@@ horseKey
**`horseKey(coat, view, fr)`**: a sprite entry for each coat, view and frame (`horse_chestnut_f_1`). It has an empty pixel map; it's only a marker (`hrHorse`) telling `drawSprite` to use the painting. **`horseSpr(coat, fr)`** returns the side view's entry, for anything that wants the horse as a sprite.

@@ drawHorseSprite
**Drawing** any horse sprite (`drawHorseSprite`, which `drawSprite` uses for horses): its painting at a third size, crisp, mirrored only for the side view.

@@ horseTrack
### Which way the rider faces

**`horseTrack(x0, y0)`**: after each movement step, compares the new position with the old. Mostly vertical movement (more than 1.1 times the horizontal) means seen from the **front** (moving down) or **back** (moving up); otherwise the side. Kept in `S._hview`. Called on the world map and the farm.

@@ riderPose
**`riderPose`**: the leading hero in the right pose (their detailed sprite if there is one).

@@ drawRider
**`drawRider(c, x, y, moving, flip, lead)`**: horse and rider, where the hero would stand. A shadow (narrower when seen end-on), then:

- **Side**: the horse, then the rider sitting on it.
- **Front**: the horse's **body**, then the rider, then the horse's **head** over the rider's legs. This **layering** is how the rider appears to sit *behind* the horse's neck without any masking.
- **Back**: the horse, then the rider from behind.

Moving, it alternates trot frames eight times a second and bobs a pixel.

@@ hpDraw
**`hpDraw()`** draws the horse picker's coats: each painted horse, copied onto a small canvas and scaled up with crisp pixels.

@@ drawParkedHorse
### A horse waiting on the world map

**`drawParkedHorse()`**: if you got off on the world map, the horse stands where you left it, drawn relative to the party (the party is always at the centre of the screen), skipped when far off screen, and its legs hidden in forest or swamp like the rider's ([[homestead/animals/2370-hand-drawn-rabbits-cows-and-sheep-at.js]]). The horse is kept in `hz`, not `H`, so the global screen height `H` is still visible for the off-screen test. Whether it's drawn before or after the party, and what hides it, is worked out with everyone else on the map ([[world/1570-on-the-world-map-castle-walls-and-house.js]]).

@@ horseWaitsOnMap
**Walking back to it** (`horseWaitsOnMap`, called by `mapUpdate`): once you've moved more than 18 pixels away (`mapLock`, so you don't remount the moment you step off), coming within 9 pixels mounts you again, unless you're sailing or in a dialogue.

@@ "'sysChips',"
**The action ring**: when the horse is waiting far away (48 pixels or more), **Ride** becomes **Call** ([[homestead/animals/2400-calling-the-horse-it-gallops-up-from-wh.js]]); while it's on its way or close by, the entry is removed.

@@ horseCanvas
**`horseCanvas`**, in parts (v3.262). So that no function runs past 150 lines, `horseCanvas` is split into named parts, each a function of its own just below it: `horseCanvasLegsFarPair`; `horseCanvasBlaze`; `horseCanvasBridle`; `horseCanvasBody`; `horseCanvasHead`; `horseCanvasBack`; `horseCanvasSaddle`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.
