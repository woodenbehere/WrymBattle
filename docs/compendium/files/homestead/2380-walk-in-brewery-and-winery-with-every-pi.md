---
title: Walk-in brewery and winery
summary: Version 3.204 made the brewery and winery rooms you walk into, isometric and full of equipment: a copper kettle, lauter tun, malt mill and hop bales in the brewery; a basket press, crushing tub and grape crates in the winery; four fermenting vats that bubble while a batch works; and round casks drawn with a convex hull. Cows and sheep in the barn also lie down to rest now and then.
shots: map_brewery map_winery map_barn
---
@@ ^
**`BW_ROOM`**: the room inside each building. **`BW_VATS`**: where the four vats stand.

@@ bwBuild
**`bwBuild(at)`**: returns a `build` function for each building's 14 × 10 map: stone walls, and each piece of equipment on its tile, each with its own **Cyrillic letter** (`Ж` the kettle, `Ф` a vat, `П` the press…), chosen because no other map uses them. Sacks (`Щ`) fill the tiles big pieces overhang.

@@ "for (const c of 'ЖЩЮЯФЦШЧЪПДЛБЬ') C_BLOCK.add(c);"
All are solid, and walking into any (except the sacks under the big pieces) does something.

@@ "const BW_ST = {"
**Colours**: warm stone for the brewery, a terracotta floor for the winery. **`bwVats()`**: the vats in use in the building you're in.

@@ bwPaint
**`bwPaint`**: painted onto the walls: in the brewery, copper **pipes** with joints and a **pressure gauge**, and climbing **hop bines**; in the winery, a **wine rack** of bottle ends; lamps in both.

@@ "const bwHoops = (K, a, x, z, r, ys) =>"
### The equipment

**`bwHoops`**: iron hoops around a round vessel, at given heights. Then a 3D painter for each piece (`HOME_TILE`, drawn by the farmhouse renderer, [[homestead/2200-the-isometric-farmhouse.js]]):

- **Brewery**: the **copper kettle** over a brick firebox; the **lauter tun**, a smaller copper vessel with a sparge arm; the **malt mill**, a hopper on a frame with rollers and a crank wheel; bales of **dried hops**; sacks of malt; buckets, a mash paddle and a funnel; a workbench with bottles, a hydrometer jar and a brewing log.
- **Both**: a cradle of **oak casks** two high; and the **fermenting vats**, tall oak with iron hoops, showing a working batch through the top (with an airlock in the brewery or a cloth in the winery) when in use.
- **Winery**: the **basket press**, oak slats on a stone bed with a great iron screw, a cross-bar and a spout; the **crushing tub** heaped with grapes; lug crates of grapes (and apples for cider); the bottling table with a corker.

@@ "for (const at of ['brewery', 'winery']) {"
### The rooms

Each building becomes a map: its greeting depends on how many vats are working (`hello` is a getter, read fresh each time); entering brings the farm up to date; and it's an isometric room (`isoHome`) with stone walls, a checkerboard floor, a window, and lights over the kettle or press. They're indoors, so taken off the `OUTDOOR` list.

@@ "layer('interact', 'farm@13122'"
**Using things**: the farm doors now lead inside. A **vat** in use tells you what's in it and when it'll be ready; an empty one, the **kettle** or the **press** opens the brewing menu ([[homestead/1710-orchard-vineyard-bees-brewing-crops-brew.js]]). Everything else describes itself.

@@ vatsArtCheck
**Living details** (`vatsArtCheck` and `vatsFx`, which `homeRender` calls before and after drawing the room):

- **Repainting**: when a batch starts or finishes, the vats must change, so a signature of the vats is kept and the cached painting thrown away when it changes.
- **Bubbles** rise from each working vat (white in the brewery, pink in the winery, drifting a little).
- **In the brewery**: the firebox **glows** under the kettle with an irregular flicker (two sines multiplied), and steam rises from the kettle.

@@ barnAnimalsRest
### Animals resting

In the barn (`barnAnimalsRest`, one of the steps of `wanderNPCs`), each cow or sheep that's standing still has a small chance every frame of lying down (`dt / 45`, which works out to about once every 45 seconds on average whatever the frame rate), for 18 to 45 seconds; then it gets up and wanders its pen again, and won't eat for a while. Not while it's feeding.

@@ "'barnNpcs',"
When the barn's animals are listed afresh, lying ones stay put.

@@ bwCask
### Drawing a round cask

**`bwCask(a, K, x0, x1, y, z, r)`**: a cask lying on its side. In isometric view its outline is a complicated shape, so it's built from geometry:

1. **`ring(x, rr)`**: 24 points round a circle of radius `rr`, standing upright across the cask at position `x`, projected to the screen.
2. Three rings: the two ends (84% of the radius) and the **bulging** middle (full radius).
3. **`hull(pts)`**: the **convex hull** of all 72 points, the smallest convex shape containing them all, like a rubber band stretched round them. It uses **Andrew's monotone chain** algorithm: sort the points left to right, then sweep once to build the lower edge and once (reversed) for the upper, each time dropping the last point while it would make a turn the wrong way (the **cross product** `cr` tells which way three points turn). Filling the hull gives the cask's silhouette.
4. **Bands** of lit and shadowed staves along it, iron **hoops** (rings drawn as lines), and a planked **head** with a tap at the front end.
