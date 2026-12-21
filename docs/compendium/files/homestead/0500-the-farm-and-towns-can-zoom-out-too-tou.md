---
title: Zooming out on the farm and in towns
summary: The touch magnifier (pinch or the zoom button) can zoom out on walk-in maps too: on the homestead, its buildings, Ironhold, the towns and the diners. This small file decides where that's allowed, how far, and how the canvas is set up for it.
shots: map_farm
---
@@ ^
**`czZoomable()`**: can this walk-in map be zoomed out? The homestead, its buildings (if they're big enough to need it), Ironhold, any town, and the diners; never the airship. Later files add exceptions, such as inns and street scenes, which always fill the screen.

@@ czZoomable
**`czZoomable()`**: can this map be zoomed out? Never in a street scene, an inn, an isometric room, a dungeon or on the airship's decks, which are drawn their own way (v3.262 gathers those six hooks here). Otherwise **`czPlace()`** decides: the farm and its buildings, Ironhold, the towns and the diners.

@@ czMax
**`czMax()`**: the furthest you can zoom out: until the whole map fits on screen (the map's width in pixels over the screen's, or its height over the screen's, whichever is smaller), and never less than 1.

@@ czActive
**`czActive()`**: is a walk-in map zoomed out right now?

@@ zWorld
**`zWorld()`**: sets the drawing **transform** before the scene is drawn. Zoomed out on a walk-in map, the canvas itself has been made bigger (`setZoom`, [[towns/streets/0490-at-dusk-villagers-in-view-walk-off.js]]), so the scene is drawn **1:1** into it with no scaling, staying pixel-sharp. On the world map, zooming out keeps the view centred by shifting the origin. Otherwise the transform scales everything by the zoom.
