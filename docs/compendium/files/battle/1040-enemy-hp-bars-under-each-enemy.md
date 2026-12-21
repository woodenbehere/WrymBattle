---
title: Enemy HP bars
summary: A name and HP bar (and MP bar, for enemies with magic) under each enemy, as HTML elements placed over the canvas.
shots: battle_goblin_slime_wolf
---
Version 3.44 added health bars under each enemy, so you can see who's nearly beaten.

@@ foeBarsFrame
**`foeBarsFrame()`**, every frame, only during a battle:

- **Which enemies:** every monster still on the field, but not the Ember Wyrm (its health shows elsewhere).
- **Building the bars:** a name, an HP bar and, for enemies with MP, an MP bar. The HTML is only rebuilt when the set of enemies changes (their labels joined together make a key, stored in `data-k`), not every frame.
- **Placing them:** under each enemy, as **percentages** of the game screen (the enemy's position ÷ the screen's 256 × 144 size), so they stay in place however big the screen is. Each bar is about as wide as the monster (between 22 and 64 game pixels), kept just inside the bottom of the screen.
- **Filling them:** HP and MP as fractions of the maximum. Dead enemies' bars hide.

@@ "onFrame(() => foeBarsFrame()"
It runs once a frame as one of the main loop's frame jobs, called through its name so any later hook on `foeBarsFrame` is used (`onFrame`, [[core/0080-helpers-timing-fx-particles.js]]).
