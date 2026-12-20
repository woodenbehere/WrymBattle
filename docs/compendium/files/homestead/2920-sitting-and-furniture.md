---
title: Sitting, and furniture that does things
summary: Version 3.240 lets your hero sit on chairs, couches and armchairs (or curl up on the daybed) in the farmhouse and diners, drawn with the legs folded under; and furniture does things: read a book from the shelf, hug the teddy bear, play the harp, whistle to the songbird, pour tea, tap the fish tank, with little hearts, notes, bubbles and sparkles.
shots: map_farmhouse map_diner_village
---
@@ ^
### Sitting down

**`SIT_TILE`**: the fixed seats: dining chairs facing front (`ι`) and back (`ο`), and the couches (`ζ`, `ξ`), each with the seat height (`y`), which way you face (`v`), and how far into the tile you sit (`dz`). **`SIT_FURN`**: catalog seats: the chair, the princess armchair, and the daybed (lie down).

**`sitDown(tx, ty, spec, what)`**: remembers where you were standing, moves you onto the seat, and records the sitting pose in `S.sitting`. **`sitStand()`**: puts you back where you were.

@@ "'castleUpdate',"
**Getting up**: any step stands you up, but only after you've **let go** of the controls once (`armed`), because you sat down by walking into the seat and would otherwise stand straight back up. While seated, the townsfolk carry on moving. Entering another map or going to the world map also stands you up.

@@ "'isoPerson',"
### Drawing a seated hero

The heroes' sprites only stand, so sitting is **assembled**:

- Lying on the daybed uses the lying-down drawing.
- Otherwise, the trouser colour is found by counting colours in the sprite's lowest rows and taking the most common one that isn't the outline (`k`).
- **Folded legs** (when facing front): thighs coming towards you, knees, shins and boots in front of the seat, drawn as outlined rectangles in that trouser colour and the boot colour.
- **The body** is drawn lowered by the leg length minus the hip height, **clipped** at the hips (`c.clip()` to a rectangle), so the standing legs are cut off and the folded ones show instead. The game's characters are "chibi" (large heads, short legs: the legs are about a fifth of the sprite), so the body only drops a row or two.
- A soft shadow under the seat.

@@ "const BOOKS = ["
### Furniture that does things

**`BOOKS`**: five books to pull from the shelf, each with a line from it.

@@ "const FURN_DO = {"
**`FURN_DO`**: what each catalog piece does when you walk into it:

- **Bookshelf**: a random book.
- **Teddy bear** and **unicorn**: a hug, with hearts (and sparkles).
- **Harp**: a rising arpeggio, the notes of a C major chord played one after another (MIDI notes 60, 64, 67, 72…, every 110 milliseconds) on the game's synthesiser ([[audio]]), with floating notes.
- **Songbird cage**: a four-note whistle on the flute voice.
- **Tea party table**: pour rose tea for everyone, at most once every two game hours, which is meant to restore 10% HP and 15% MP. It reads `mhp` and `mmp`, though, which heroes don't have (their maximums are `maxhp` and `maxmp`), so it restores nothing. See Optimizations & corrections.
- **Vanity**, **dollhouse**, **fairy lights**, **roses**, **tulips**, **clock**, **fish tank**, **lamp**: a line each, some with sparkles, hearts or bubbles.

@@ sitFx
**`sitFx(k, n)`**: adds `n` little effects above the hero: hearts, notes, bubbles or sparkles, each slightly offset and starting a fraction of a second after the last.

@@ "layer('castleRender', 'sit-fx'"
They float up 18 pixels, swaying, and fade, drawn after everything else: a heart is two circles and a triangle, a note a stem, a head and a flag, a bubble a ring, a sparkle a small cross. They advance by a fixed 1/60 of a second per frame rather than the real frame time, so on a 120 Hz screen they rise twice as fast.

@@ "layer('interact', 'sit'"
### Tapping and bumping

In the farmhouse and diners (not on Vesh's night): walking into your own seat stands you up; a catalog seat seats you (the daybed with a cozy line); other catalog furniture does its thing (or says its piece); a fixed chair or couch seats you, unless someone's already sitting there in a diner.

@@ "for (const c of 'ιοζξ') BUMP_EXTRA.add(c);"
Chairs and couches count as things you can bump into, so walking into one sits you down, just as walking into a person talks to them.

@@ "'isoDepthFix',"
**Depth**: a seated hero is drawn just **after** a chair whose back is behind them, or just **before** one whose back faces you (sitting on a back-facing chair, you're hidden behind its back), by finding the chair's piece and placing the hero a hair's breadth either side of it.
