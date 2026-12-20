---
title: The rod and line above the weather
summary: The rod and the line above the water are drawn again after clouds and rain, so the weather never hides them.
shots: fishing
---
When it rains or clouds roll in, the weather is drawn over the fishing scene and was covering the rod and line above the water. This hook draws them again on top.

@@ ^
After the scene is drawn (`fr9(dt)`), drawing is **clipped** to the part of the screen above the surface (`ctx.rect` then `ctx.clip()`: anything drawn outside that rectangle is ignored), so the underwater part of the line isn't doubled. The rod is a brown line from Vesh's hands to the tip. The line runs from the tip to the lure as a quadratic curve that sags in the middle: 8 pixels normally, and during a fight less the tighter the line (`10 − tension / 8`), turning red above 70% tension. `save()` and `restore()` undo the clip afterwards.
