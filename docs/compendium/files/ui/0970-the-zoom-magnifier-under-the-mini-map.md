---
title: The zoom magnifier
summary: Version 3.33: in the touch interface, a magnifier button under the mini map zooms the view out (1×, 1.5×, 2×, 3×) on the world map and in towns that allow it; the choice is remembered.
shots: overworld
---
@@ ^
**`TZ`**: the zoom steps. The last choice is read back from `localStorage`.

@@ "const tZoom = document.createElement('button');"
**The button**: a magnifying glass (SVG) and the current zoom. Its `pointerdown` is stopped (capture phase) so tapping it doesn't also count as a tap on the game. A tap moves to the next step, wrapping round (`(i + 1) % length`), saves it, and says what the view is now. Some towns can't zoom out as far, so it says the zoom they'll actually use (`czMax`).

@@ syncTZoom
**`syncTZoom(force)`**: shows the button only on the world map or a zoomable town, places it just under whichever mini map is showing, and sets the game's zoom (`setZoom`) to what it should be there: the chosen zoom on the world map, at most the town's limit in a town, 1 anywhere else. It's only changed if it's different, since changing it resizes the canvas.

@@ "'touchFrame',"
It's checked every frame of the touch interface, and when the touch interface is turned on or off.
