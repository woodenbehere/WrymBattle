---
title: The opening chronicle
summary: Version 3.51's opening: the chronicle of Orren Vael, archivist of Castle Arcanum, telling the true story behind the Dawn Ballad in eleven illustrated scenes drawn live in code. It plays when a new game starts and can be watched again from Options › About.
---
@@ ^
### The script

**`INTRO`**: eleven lines, each naming the **scene** (`s`) to draw behind it. The story: every child knows the Dawn Ballad of Sir Kael and the knights who slew five dragons; almost none of it is true. The Sky Folk's fleet fell burning when the Ember Dragon woke; four more dragons woke after it; a fifth dragged an island into the sea; a hundred years of the **Long Dusk**. The ones who ended it were not knights but five outcasts (the party), whose glory the crown gave to better-looking men. Orren has spent his life gathering what the songs left out. It begins at dusk, at the foot of Ember Peak.

@@ "const introOv = document.createElement('div');"
**`introOv`**: the opening's screen, a dialog with a heading, a 256 × 144 canvas (the game's own resolution, drawn crisp), the text box, a hint to tap, and a Skip button.

@@ IW
**`IN`**: the current line, when it started, and when to move on.

@@ iR
### Drawing kit

**`iR(k)`**: a **repeatable random number** for any number `k`: `sin(k × 91.7 + 7.3) × 43758.5453`, keeping only the fraction. The sine of a large argument jumps about unpredictably, and multiplying by a big odd number scatters it further; the same `k` always gives the same result. This trick comes from graphics shaders, where there's no random-number generator, and it keeps clouds and sparks in the same places every frame.

@@ iSky
**`iSky(a, b, c2)`**: a vertical gradient sky, two or three colours.

@@ iClouds
**`iClouds(t, sp, y0, col, n)`**: a row of clouds, each two ellipses, drifting at speed `sp` and wrapping round, their sizes from `iR`.

@@ iOff
**`iSpr(spr, x, y, o)`**: a sprite (any sprite, so the ending can draw promoted heroes and other characters too; **`iHero(k, …)`** draws a hero by key through it), drawn on a small 16 × 16 canvas first so it can be turned into a **silhouette**: drawing a dark colour with `source-atop` paints only where the sprite already has pixels, and `sil` sets how dark (1 is a black shape, 0 the normal sprite). Then it's drawn scaled up crisply, with a given opacity. Fading `sil` from 1 to 0 makes a hero step out of shadow.

@@ iDragon
**`iDragon(t, x, y, sc, o)`**: borrows the **battle's dragon drawing**: it temporarily replaces the game's dragon state with its own pose (where it's looking, how open its jaw is), calls `drawDragon` (which paints the dragon onto its own canvas, `dc`), puts the real state back, and copies the picture where it's wanted, scaled, optionally as a silhouette the same way as heroes. One drawing serves both battles and storytelling.

@@ iBook
### The scenes

- **The book** (`iBook`): Orren's open book by candlelight: a warm radial glow, a leather cover and two pages with lines of writing, and a **candle** whose flame flickers (an ellipse that stretches and sways). In the second book scene the writing appears faster.

@@ iKnights
- **The knights** (`iKnights`): a sunset sky and sun, a hill (a curve), and five mounted knights in silhouette with pennants that flutter, riding along the hill, legs stepping. In the next line ("Almost none of it is true") they **fade to ash** one after another, with dark specks drifting up off each.

@@ iFleet
- **The fleet** (`iFleet`): blue sky, two layers of clouds moving at different speeds (**parallax**, which gives depth), and three of the game's **airships** (`drawShip`) bobbing.

@@ iBurn
- **The burning** (`iBurn`): the sky turns from blue to fire over a second (the colours mixed by hand from `r`), the **Ember Dragon** rises from below, jaw opening, and two ships fall, spinning, with sparks, along a **falling curve** (their drop is `ft²`, as things fall), while a third escapes off to the top right.

@@ iMap
- **The map** (`iMap`): a parchment map of the land with four marks, one for each dragon, each with its own little picture: fire on a peak, ice, earth beneath the mines, water in the deep.

@@ iSink
- **The sinking** (`iSink`): the fifth dragon, a huge dark silhouette over the sea, and an island with a tower sinking into the water, with streaks on the water and rising bubbles; at the end a white flash.

@@ iDusk
- **The Long Dusk** (`iDusk`): a blood-red sky, a low sun, black ground, and five dragon silhouettes **circling** (`cos` and `sin` of an angle that grows with time, each a fifth of a turn apart, `1.2566 ≈ 2π / 5`), their wings flapping.

@@ iFive
- **The five** (`iFive`): darkness with a warm glow, and the five heroes appear one by one at twice their size, each first as a shadow and then in colour, with a pool of light at their feet.

@@ iSeal
- **The seal** (`iSeal`): a royal document, the heroes only faint brown shadows on it, and a wax **seal** with the stamp resting on it, then lifting away.

@@ iPeak
- **Ember Peak** (`iPeak`): dusk, the mountain glowing at its crater with **smoke** rising and spreading, and the party walking in from the left, bobbing as they walk.

@@ ISCN
**`ISCN`**: each scene's name to its drawing function.

@@ "ISCN.knightsfade ="
The fading knights are the knights scene with `fade` on.

@@ iFrame
### Playing it

**`iFrame(now)`**: each frame: the scene for the current line (from the time since the line began), then a **vignette** (a radial gradient darkening the edges, like an old film), a fade in from black over the first third of a second, and the tap hint after a moment. Each line moves on by itself after a time that depends on its **length** (1.1 seconds plus a third of a second per word, at least 3.8 seconds), so long lines get time to be read.

@@ introGo
**`introGo(i)`**: starts a line: the old line is given the `out` class (faded out by CSS, then removed a second later) and the new one added and faded in. The new one gets its `in` class **two animation frames** later; adding it straight away would let the browser skip the transition, since it hasn't drawn the starting state yet. The last scene turns on colour (`color`).

@@ introNext
**`introNext()`**: the next line (ignoring taps in the first half second, so a double tap doesn't skip two), or the end.

@@ introEnd
**`introEnd()`**: closes it, remembers it's been seen, and continues the game.

@@ playIntro
**`playIntro(done)`**: starts from the first line. A tap anywhere moves on; Skip, or Escape, ends it; Space or Enter move on.

@@ "const st = $('tStart').onclick;"
**A new game**: the title screen's start button is wrapped to play the chronicle first, unless the press only asks "Tap again" (when `startSlot` says a save would be replaced).

@@ openingOptions
**Options › About** gets (`openingOptions`, which `drawOptions` calls) a "Watch the opening" row, placed near the top.

