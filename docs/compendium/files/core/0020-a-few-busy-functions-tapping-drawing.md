---
title: Layers, the canvas and the basic helpers
summary: The layer system for the three busiest functions, the 256 × 144 canvas, and small helpers every file uses.
---
Two things live here: **layers**, a safe way for many features to change the three busiest functions, and the **basic setup** every other file relies on: the screen size, the canvases, references to the page's elements and a few tiny helpers. See [[hooks-and-layers|Hooks and layers]] for the idea behind layers.

@@ ^
`LAYERS` holds one entry per layered function: `interact` (using whatever is in front of you), `castleRender` (drawing any walk-in map) and `tickClock` (the world clock).

@@ layer
`layer(name, label, f)` adds one layer to a function's list.

The first time a function gets a layer, it's set up:

- `base` is the original function, read through **`LAYERABLE`**, a table like `HOOK_REF` that says, for each function that can be layered, how to read it and how to replace it. Adding a fourth layered function means one line in that table. Reading works even before the defining file has run, because function declarations are hoisted: they exist from the start.
- `run(i, self, a)` calls layer number `i` with the arguments `a`. When `i` runs off the bottom of the list (`!ly`), it calls the original. Each layer is given a `next` function that calls `run(i - 1, …)`, the layer below, and notes that it did (`passed`).
- If a layer throws, the error goes to the log with the layer's label, and, if that layer hadn't already passed the call on, it's passed on now. One broken layer is skipped instead of breaking everything under it.
- `disp` starts at the **top** of the list, the most recently added layer, and takes the original function's place. From then on every call to `interact()` goes through the list.

The last line adds the new layer to the end of the list, which makes it the first to run.

@@ "const W = 256"
**The screen.** Everything is drawn onto `cv`, a canvas only 256 × 144 pixels, which the page stretches to fill the screen. Turning off image smoothing keeps each pixel a sharp square.

`$` is a short name for `document.getElementById`.

@@ "const dc = document.createElement"
Two hidden canvases are created here:

- `dc`, 190 × 144, is where the big battle dragon is drawn before being copied onto the screen. Drawing it separately lets the battle fade it (`globalAlpha`) and slide it as one picture.
- `bg` is the battle background, drawn once when a battle starts and copied every frame.

@@ "const stage = $('stage')"
References to page elements the battle and HUD code use all the time: the stage around the canvas, the command menu, the party panel, the layer for floating damage numbers, the banner and the note line.

@@ "const reduce = matchMedia"
Small helpers:

- `reduce` is true when the phone's "reduce motion" setting is on; screen shake is skipped then.
- `rnd(a, b)` is a random number between `a` and `b`, and `pick(list)` a random item.
- `esc(s)` makes text safe to put inside HTML, so a hero named `<b>` shows as typed.
- `FIRE` is the five-colour fire palette, from pale yellow to dark red, used by every flame effect.
- `DX` and `DY` are where on screen the enemy being hit is; each battle sets them.
