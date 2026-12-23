---
title: Mini-games drawn as pixel art
summary: The sugar, coffee, roasting and coffee-bar scenes are each drawn onto a hidden canvas and finished as pixel art before they're shown; their text is set aside and drawn afterwards at full sharpness. This file does the wrapping and the text.
shots: sugar-mill coffee-bar roastery
---
The homestead's mini-games (making sugar, processing coffee, roasting and the coffee bar) were first drawn smoothly at 3× detail. Version 3.241 made them match the rest of the game's pixel look **without redrawing them**: each frame is drawn as before, but onto a hidden canvas, which is then given hard pixel edges and copied to the screen. That finishing is `pxmgFrame`, in [[homestead/coffee/2980-the-coffee-and-sugar-minigames-finished.js]]. Text would be spoiled by it, so it's set aside during drawing and added afterwards at full resolution.

The scenes themselves are in the homestead's coffee and sugar folders; this file wraps their drawing functions.

@@ ^
`PXMG.q` is the queue of text waiting to be drawn, or `null` when no pixel-art frame is being drawn.

@@ pxmgText
**`pxmgText(c, txt, x, y, col, size, align, stroke, face, origFont)`**: queues one piece of text instead of drawing it, returning `false` when no pixel-art frame is in progress (so the caller draws normally).

`c.getTransform()` gives the current drawing transform (a matrix `a b c d e f`): applying it to `(x, y)` gives where the text would land on the big canvas, and `hypot(a, b)` its current scale. Nearly invisible text is skipped. The font size is scaled to match, and the text's measured width (`mw`) is kept, so the sharp version is squeezed to the same width as the original and fits its space.

@@ "'smLabel',"
**Hooks.** The two text helpers the mini-games use, `smLabel` (labels with an outline) and `baText` (the coffee bar's serif text), queue their text when they can. The two drawing functions, `prDraw` (the step runner: the sugar mill, processing and roasting coffee) and `baDraw` (the coffee bar), are wrapped in `pxmgFrame` whenever their game is open.

@@ "const st = document.createElement('style');"
A small stylesheet gives the mini-games' HTML panels (score boxes, messages, teaching tips, close buttons) square corners and pixel fonts to match.
