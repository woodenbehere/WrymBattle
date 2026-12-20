---
title: The heroes on a layer above the command ring (switched off)
summary: Version 3.84 drew the heroes a second time on a see-through canvas above the touch command ring; 3.86 moved the ring beside the party and switched this off, but the code is still here.
---
On phones, battle commands appear as a **ring of buttons**. In version 3.84 the ring sat over the party and hid the heroes, so this file drew the heroes a second time on a transparent canvas (`actorCv`) laid exactly over the game, above the ring.

**This is switched off.** Version 3.86 moved the buttons beside the party, and set `show = false`. The canvas still exists (hidden), and both hooks still run every frame, doing almost nothing. It's listed under Optimizations & corrections.

@@ ^
**The overlay canvas** is added to the page, with smoothing off for crisp pixels.

@@ "'drawSprite',"
**Drawing twice.** While the overlay is on, every sprite drawn onto the game canvas that's one of the heroes' (`actorSet`) is drawn again onto the overlay, using the same transform (`getTransform()`) so it lands in exactly the same place.

@@ "'battleRender',"
**Each battle frame** (when on): the overlay is sized and placed over the game canvas (`getBoundingClientRect` gives the canvas's place on the page), cleared, and the set of hero sprites worked out; after the frame it's switched off again. With `show` false, the overlay is just kept hidden.
