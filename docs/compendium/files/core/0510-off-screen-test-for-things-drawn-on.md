---
title: Zoom, the off-screen test and the big map
summary: Skip drawing things that are off screen (allowing for zoom), switch the canvas back to screen coordinates, and the world map's zoomed-out full view.
shots: overworld
---
The world map can zoom out to show more of the world. Code that draws things on the map needs to know what's visible at the current zoom, and the full view needs its buttons.

@@ zOff
**`zOff(x, y, m)`: is this off screen?** True if a point (in screen coordinates at zoom 1) is outside the screen by more than margin `m`. When zoomed out on the world map, more of the world is visible, so the screen is treated as bigger by `(zoom − 1) / 2` of its size on each side. Drawing code calls it to skip things nobody can see (a big saving with hundreds of trees and houses).

@@ zOver
**`zOver()`** sets the canvas transform to a plain scale by the zoom: from now on, drawing is in screen coordinates (as opposed to `zWorld()`, which places the world). Used for overlays like the HUD that sit on top of the scene.

@@ "const ZOOMS = [2, 3, 1.5];"
**The full view.** `ZOOMS` are the zoom-out levels the View button cycles through (2×, 3× and 1.5× as much of the world). The View button is created hidden and added to the stage.

@@ setBig
**`setBig(on)`** turns the full view on or off: a class on the page (which hides the menus), the ✕ and View buttons, the zoom, and a message explaining it the first time. Esc or ✕ closes it.

@@ "'mapCmd',"
The world map's commands gain `'big'`, which opens the full view.
