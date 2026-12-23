---
title: Repainting textures the phone threw away
summary: When the app comes back from the background, check the cached world, minimap and castle textures and repaint any that came back blank.
---
The game paints big pictures once and keeps them in off-screen canvases (the world map's ground, the minimap, the inside of a building) so it doesn't redraw them every frame. Phone browsers, short of memory, may quietly **throw these away** while the app is in the background: the canvas still exists but is now empty, and the game would show a blank map. Version 3.77 added a check.

@@ texLost
**`texLost(cv)`**: reads one pixel near the canvas's corner (`getImageData`). If it's completely transparent (alpha 0), the texture was lost. The pictures are painted edge to edge, so a transparent corner can only mean that.

@@ repaintLost
**`repaintLost()`**: if any world texture is lost, paint the world map again (`repaintWorld()`); if inside a building and its texture is lost, repaint it (`drawCastleTex()`). Then redraw the menus.

@@ "document.addEventListener('visibilitychange', () => {"
Run when the app becomes visible again (twice: straight away and 0.4 s later, since some browsers wipe the canvases a moment after showing the page), when the page is shown from the browser's back/forward cache (`pageshow`), and when the window regains focus.
