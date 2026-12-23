---
title: The homestead on the world map
summary: A small living picture of the real homestead, four tiles by three, showing every building you've built, your crops, trees and animals, the season, and lamps after dark.
shots: homestead-on-map homestead-on-map-winter
---
@@ ^
**The idea.** The homestead is 40 × 30 tiles inside. On the world map it covers 64 × 48 pixels, so **1.6 pixels stand for one tile** and everything can sit where it really is: field top left, orchard top right, the horseshoe lane round the ponds in the middle. Buildings are drawn larger than that scale, or you couldn't tell a barn from a coop.

**Why it isn't part of the world picture.** The world is painted once and copied from then on ([[world/0190-world-map.js]]), and its seasonal colouring takes a second or two to redo ([[world/3000-the-land-changes-with-the-seasons.js]]). The homestead changes whenever you plant a seed, so it has a small canvas of its own that's laid over the map.

@@ onHomestead
**`onHomestead(x, y)`**: is this spot part of it? It's used for going in, coming out and landing the airship. The step below it turns one forest tile to grass, where the wood came down over a corner of the fence.

@@ hmState
**`hmState()`** gathers everything the picture depends on and nothing else; **`hmKey`** turns that into text. If the text is the same as last time, nothing on the picture can have changed. Counts are made coarse on purpose (up to three cows stand for a herd), and snow goes in quarters, so the picture isn't repainted for changes you couldn't see.

@@ hmPaint
**`hmPaint(s)`** paints it in layers, back to front: `hmLand` (lane, field, crops, well, scarecrow, archery range, volleyball court), `hmPlants` (orchard and vineyard), `hmPonds`, `hmBuildings`, `hmAnimals`, `hmFence`. `f` fills one rectangle and is all it uses. The ground isn't painted, so the map's own grass or snow shows through.

- **Crops**: a green dot when just sown, a stem halfway, and the crop's own colour (`CROPS`) when ripe.
- **Orchard**: a stake for an empty spot, a sapling, then a tree, with fruit on it in that fruit's season.
- **`shed`** draws nearly every building from its width, heights and three colours: dark outline, walls, then a roof one row at a time, each row a little wider. In deep snow all but the lowest row turns white. The colours are taken from the buildings inside.

@@ hmPicture
**`hmPicture()`** looks at the key every 30 frames and repaints if it's different. **`hmScreen`** gives its place on the screen, or nothing when it's out of sight, using the same rounding as `mapRender` so it never slides against the ground.

@@ drawHomestead
**`drawHomestead()`** copies the picture and adds the **smoke**: three puffs for each chimney with a fire under it, each rising, drifting on a sine wave and fading as `t` goes from 0 to 1.

@@ hideBehindHomestead
**`hideBehindHomestead`**: someone just north of it stands behind the orchard and the farmhouse roof. The part of the picture that overlaps them is drawn over them again.

@@ "'drawBlood',"
**Lamps after dark**: drawn after the night's darkness, so they shine through it. Two faint rectangles make the glow round each window.

@@ "'mapUpdate',"
**Going in.** Only *stepping onto* it counts: if you were already on that ground (an old save, say), you can walk off freely.
