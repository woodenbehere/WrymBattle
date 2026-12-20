---
title: Camp scenes on a sharper layer
summary: Camp scenes are drawn on their own canvas, three times the game's resolution, laid over the map, so the heroes appear in their hand-drawn detail.
---
The heroes are hand-drawn at three times the game's pixel size ([[art/heroes/2070-high-detail-battle-sprites.js]]), but the map's canvas is only 256 × 144. A camp scene drawn there would show the heroes coarse. Version 3.181 gives camp scenes their own canvas at 3× (`HR.Z`) for as long as they play.

@@ campOvOpen
**`campOvOpen()`** creates the overlay canvas (768 × 432), placed right after the game canvas in the page and positioned exactly over it, with pixelated scaling and no response to taps (`pointer-events: none`). `place()` lines it up with the game canvas, allowing for scrolling, and is called every frame in case the screen changed.

@@ "'campScene',"
**Redirecting the drawing.** While the camp scene starts, `addFx` is **temporarily replaced**. Every effect the scene creates (the scene itself) is wrapped so that each frame it:

1. Re-places the overlay and clears it.
2. Sets a **scale of 3** (`setTransform(HR.Z, 0, 0, HR.Z, 0, 0)`). The scene's code still draws in game coordinates (256 × 144), but everything comes out three times as big and sharp.
3. Draws onto the overlay instead of the game canvas.
4. Sets `HR.campCtx`, which tells the hero-drawing code it's drawing into a 3× canvas and should use full-detail art.

The scene code itself is unchanged. The replacement is put back straight after the scene starts (`finally`), so only the camp scene's effects are affected, and when the scene ends, the overlay is removed.
