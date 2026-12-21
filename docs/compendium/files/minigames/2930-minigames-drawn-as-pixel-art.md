---
title: Mini-games drawn as pixel art
summary: The sugar, coffee, roasting and coffee-bar scenes are drawn at 3×, then sampled down to the game's own 256 × 144 pixels and enlarged again, so they look like true pixel art; text is drawn afterwards at full sharpness.
shots: sugar-mill coffee-bar roastery
---
The homestead's mini-games (making sugar, processing coffee, roasting and the coffee bar) were first drawn smoothly at 3× detail. Version 3.241 made them match the rest of the game's pixel look **without redrawing them**: each frame is drawn as before onto a hidden 3× canvas, then **point-sampled** down to 256 × 144 (one sample per game pixel: hard edges, no blur) and blown back up crisp. Text would become unreadable at 1×, so it's set aside during drawing and added afterwards at full resolution.

The scenes themselves are in the homestead's coffee and sugar folders; this file wraps their drawing functions.

@@ ^
`PXMG.q` is the queue of text waiting to be drawn, or `null` when no pixel-art frame is being drawn.

**`pxmgOff(G)`** gives each game (`G` is its state object) a pair of hidden canvases the first time: `big`, 768 × 432 (3×), and `sm`, 256 × 144 (1×), with smoothing off on the small one.

@@ pxmgFrame
**`pxmgFrame(G, fn, self, args)`: one pixel-art frame.**

1. The big canvas is cleared, and the game's drawing context `G.c` is **swapped** for the big canvas's context, so the game's own drawing code (`fn`) draws there without knowing. `finally` swaps it back even if drawing fails.
2. While it draws, any text goes into the queue instead of being drawn.
3. The big picture is copied onto the small canvas at a third of the size. With smoothing off, the browser picks one pixel for each 3 × 3 block: true point sampling.
4. The small picture is copied onto the real canvas, scaled up to fill it, with smoothing off: every game pixel becomes a crisp block.
5. Finally the queued text is drawn on top at full resolution: in the real canvas's coordinates (`k` converts from the 768-wide drawing space), in the pixel fonts Silkscreen or VT323, with a dark outline where asked.

@@ pxmgText
**`pxmgText(c, txt, x, y, col, size, align, stroke, face, origFont)`**: queues one piece of text instead of drawing it, returning `false` when no pixel-art frame is in progress (so the caller draws normally).

`c.getTransform()` gives the current drawing transform (a matrix `a b c d e f`): applying it to `(x, y)` gives where the text would land on the big canvas, and `hypot(a, b)` its current scale. Nearly invisible text is skipped. The font size is scaled to match, and the text's measured width (`mw`) is kept, so the sharp version is squeezed to the same width as the original and fits its space.

@@ "'smLabel',"
**Hooks.** The two text helpers the mini-games use, `smLabel` (labels with an outline) and `baText` (the coffee bar's serif text), queue their text when they can. The two drawing functions, `prDraw` (the step runner: the sugar mill, processing and roasting coffee) and `baDraw` (the coffee bar), are wrapped in `pxmgFrame` whenever their game is open.

@@ "const st = document.createElement('style');"
A small stylesheet gives the mini-games' HTML panels (score boxes, messages, teaching tips, close buttons) square corners and pixel fonts to match.
