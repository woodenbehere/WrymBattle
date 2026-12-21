---
title: Homestead: coffee
summary: From bush to cup: the hidden coffee grove, processing cherries into green coffee, the roastery, the coffee-bar barista minigame at the diners, and the hand-drawn finish that gives the minigames their pixel-art look.
shots: coffee-bar overworld
---
The coffee chain follows the real process, and each step teaches it:

1. **Grow**: [[homestead/coffee/2840-the-hidden-coffee-grove.js]]. The grove hidden at the forest's edge by the swamp, found through a rumour at the diner; clearing, picking, a crew of pickers.
2. **Process**: [[homestead/coffee/2850-processing-coffee-by-hand.js]]. The washed or natural method by hand, and the **general step runner** that the roastery also uses.
3. **Roast**: [[homestead/coffee/2860-the-roastery.js]]. Light, medium or dark, judged by temperature, colour and the first and second crack.
4. **Brew and serve**: [[homestead/coffee/2870-the-coffee-bar.js]]. The barista minigame: grinding, blooming, tamping, pulling shots, steaming milk, tracing latte art.
5. **The look**: [[homestead/coffee/2980-the-coffee-and-sugar-minigames-finished.js]]. Every frame snapped to a palette collected from the drawing itself and inked with outlines, and the equipment redrawn by hand.

The minigames share one structure (a list of step objects, each with `init`, `update`, `draw` and optional `tap`, `act` and buttons), described in the sugar minigame first ([[homestead/sugar/2830-making-sugar-by-hand.js]]).
