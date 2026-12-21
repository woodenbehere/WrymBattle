---
title: Sugarcane and the sugar mill
summary: Version 3.234 added sugarcane, which regrows from its stubble, and a sugar mill that turns it into raw or white sugar and molasses the way it was really done, with a roller mill, a clarifier, a train of copper kettles, coolers and a centrifugal. The first batch is made by hand (the minigame in the next file); after that a batch can be started in one step, or a hired hand runs the mill every morning. Molasses becomes rum in a new pot still in the brewery.
shots: map_farm map_greenhouse map_brewery
---
@@ ^
### New crops, goods and buildings

Everything starts as entries in the game's shared tables:

- **`CROPS.sugarcane`**: a summer crop, 12 days, seed 150 G, sold raw for only 45 (it's worth much more milled). `regrow: 8` is how long it takes to grow back after cutting.
- **`GOODS`**: raw cane sugar (110 G), white cane sugar (170), molasses (70), rum (300). `XCAT` puts them in categories (sweets, drinks) used by the diners and the shop.
- **`BUILD`**: the **Sugar Mill** (10,000 G) and the **Char Filter** (6,000 G, which needs the mill), with their descriptions for the build menu.

@@ "BREWS.rum ="
**Rum**: a brewery recipe, 3 molasses for 2 bottles over 6 days; and a **tot of homestead rum** for the diners' menus.

@@ "const MILL_BATCH = 12,"
**`MILL_BATCH`**: the most cane in one batch. **`MILL_WAGE`**: what the mill hand costs a day. **`mill()`**: the mill's saved state (made the first time it's needed): whether you've **learned** (made the first batch), the current batch, whether a hand is hired, how many runs, and your best result.

**`caneFresh()`**: cane cut today or yesterday. This is true of real cane: once cut, its sugar starts turning into other sugars that won't crystallise, so it has to be milled within a day or so.

@@ "'harvestAt',"
### Ratoons: cane that grows back

Cutting a cane plot gives 3 stalks, sometimes 4 (35%), and records the day it was cut. Instead of the plot going back to bare soil, it's replanted **already part-grown** (`g` = 12 − 8 = 4 days along), so it regrows in 8 days. The count `ratoon` goes up each time, and after **three cuttings** the old roots are worn out and the plot is cleared. That's how sugarcane is really farmed: the regrowth from the stubble is called a **ratoon**.

@@ millYield
### What a batch makes

**`millYield(cane, fresh, q)`**: `q` is how well the batch was made (0 to 1; the hand-made batch scores it, a quick batch uses 0.5, the hired hand 0.55). The efficiency `e` is 1 for fresh cane or 0.6 for old, times 0.85 to 1.15 by quality. Then:

- **Sugar**: half a sack per stalk, times `e`.
- **Molasses**: a quarter per stalk (a little less from old cane).
- With the **char filter**, the sugar comes out **white**, losing 15% in the refining, which is why white sugar sells for more.

@@ refined
**`refined()`**: whether the char filter is built.

@@ millStart
**`millStart(n, q)`**: takes up to `n` stalks from the crates, notes whether they were fresh, works out the yield **now** and stores the batch to be ready **next morning** (`done: d + 1`).

@@ millOutTxt
**`millOutTxt`**: "8 White Cane Sugar, 3 Molasses", leaving out anything that's zero.

@@ sugarMillDay
**Each morning** (`sugarMillDay`, one of the steps of `farmDay`): a finished batch goes into the crates, with a line in the farm news. If you've hired the **mill hand** and there's no batch on and at least 3 stalks of cane, they're paid (150 G) and start one. They're only paid on days there's work, so an empty winter costs nothing. If you can't pay, the mill sits idle and you're told.

@@ "const M = MAPS.farm,"
### The building on the farm

When built, the farm's `build` adds the mill east of the winery: a 5 × 3 building of solid tiles with a door, and the door leads inside (`farmsugar`).

@@ "'drawFarmBuilding',"
**Painting it** from above, in rectangles: a **corrugated tin roof** made of lines narrowing towards the ridge (`ins` grows as `y` goes up, giving the slope), every third line darker for the corrugations, with rust streaks; a tall **brick chimney** with mortar lines; plank walls on a stone footing; a wide wagon door with a brass handle; a **sign shaped like a sugar loaf** (the cone that sugar used to be sold in, wrapped in blue paper); a cart of cut cane; and a lit window.

@@ "layer('castleRender', 'sugarmill-smoke'"
**Smoke** while a batch is boiling: six puffs rising from the chimney, each on a 0-to-1 loop `u`, swaying, growing and fading.

@@ caneFieldTiles
### Cane in the field

`caneFieldTiles` (one of `drawExtraTile`'s extra tiles): a cane plot is drawn as dark soil (darker when watered) and five stalks of different heights, growing from 3 to 15 pixels with the plot's progress `pr`. Each stalk is two shades with **joints** every 3 pixels (cane has nodes like bamboo), leaves once it's a third grown, a yellower colour when nearly ripe, and the lilac **tassel** (the flower) when it's ready.

@@ "'bigPlots',"
**In the greenhouse** (isometric, [[homestead/2290-the-farm-buildings-go-isometric.js]]): a trick so the ordinary crop drawing doesn't also draw the cane: its plots are **temporarily marked as tilled**, the ordinary drawing runs, and then (in `finally`, so it happens even if the drawing fails) they're put back. Each hidden plot is kept with its key (its tile position), so drawing the cane needs no search. The cane is then drawn itself, as items added to the depth-sorted list: four stalks per bed as lines (two shades), swaying gently, with joints, two curved leaves (`quadraticCurveTo`) and the tassel.

@@ SM_ROOM
### Inside the mill

**`smBuild()`**: a 14 × 10 room with the pieces placed along the walls in the order the work goes: the cane rack and the bench on the left; the **roller mill** (two tiles), the **clarifier**, the lime and paddle, and the **kettle train** along the back; the bagasse heap, the **coolers**, the **centrifugal**, the **char filter** (or empty crates where it would go) down the right; sugar sacks and molasses barrels in the corner. `Щ` tiles are the extra tiles a big piece covers. All are solid.

@@ SM_ST
**`SM_ST`**: the room's wall, trim and floor colours.

@@ smPaint
**`smPaint`**: the walls' painted detail, using the room kit ([[homestead/2200-the-isometric-farmhouse.js]]: `wz` paints a rectangle on the back wall, `wx` on the side wall, `P` turns room coordinates into the picture's): a **chalkboard** listing the boiling stages, the copper **gutter** carrying juice from the mill to the clarifier, three tools hanging (cane knife, skimmer, ladle), a sack of lime, and two hanging **lanterns**.

@@ smRim
**`smRim`**: the visible front part of a circle's rim (from just behind one side round the front to the other), as a line, for the tops of round tanks and kettles.

@@ "Object.assign(HOME_TILE, {"
**The pieces**, each painted in 3D with the room kit's boxes (`K.box`), cylinders (`K.cyl`), flat shapes (`K.q`) and discs:

- **The three-roller mill**: an iron frame on a stone bed, three fluted rollers, cane stalks going in, crushed fibre (**bagasse**) falling out, and a big **spur gear** and **flywheel** with a crank.
- **The clarifier**: a round copper-lined tank on a brick firebox, the juice inside, scum on top.
- **Lime and paddle**: a crock with a scoop.
- **The kettle train**: a long brick furnace with **four copper kettles from biggest to smallest**, the fire under the smallest (it needs the most heat) and the chimney at the biggest end, with the syrup in each getting **darker**: green, gold, amber, brown. A long ladle rests across the last two.
- **Bagasse**: a heap of 26 strands.
- **The coolers**: shallow troughs of graining sugar and a cup of cold water for the **strike test**.
- **The centrifugal**: a perforated drum, a belt pulley, a crank, and molasses dripping from the spout.
- **The char filter**: a tall column in **bands** of charcoal and sand, dark syrup in at the top and clear syrup out, and a second pan.
- **Sacks** and **barrels**, and the **cane rack**: these show **more** as your stock grows (see the redraw below).
- **The bench**: a hydrometer floating in a jar of juice, the ledger, and a sugar loaf in blue paper.

@@ "MAPS.sugarmill = {"
**`MAPS.sugarmill`**: the room as a map: inside the farm, with a greeting that depends on the mill's state (boiling, idle, or never used), a stone floor checked in two shades, one window and two lights. It's removed from the outdoor list so it's treated as indoors.

@@ SM_LINES
**`SM_LINES`**: walking into each piece explains what it does, so the room teaches the real process: the mill squeezes twice, lime makes the dirt clump, bagasse fuels the fire so nothing's wasted, the coolers are where crystals grow, the centrifugal flings the molasses out, the charcoal holds the brown colour.

@@ millMenu
### The mill menu

**`millMenu()`**: what's going on (boiling or cold, how much cane, and whether it's fresh). **Before your first batch**, the only choices are to make it by hand (needing 6 stalks; [[homestead/sugar/2830-making-sugar-by-hand.js]]) or read how it works. **After**: start a batch, walk through it by hand again, hire or let go the mill hand, or how it works.

@@ smHowLines
**`smHowLines`**: the seven steps in plain words: cut and haul, crush, clarify, **boil down** from the biggest kettle to the smallest, **strike** (a drop in cold water: a thread is too soon, a **soft ball** is right, a hard crack too far), spin, and refine.

@@ "layer('interact', 'sugarmill'"
**Walking into things**: the farm door goes in; inside, a covered tile (`Щ`) is turned into the piece it belongs to by where it is; the mill or the kettles open the menu, anything else gives its line. In the brewery, the **pot still** explains distilling: the alcohol boils before the water, rises up the copper neck and drips out of the coil.

@@ "const M = MAPS.brewery,"
**The pot still** goes into the brewery's floor plan. **`HOME_TILE['Ծ']`**: a round copper pot on bricks, its narrower top, the **swan neck** curving over to a barrel of cooling water with hoops (`bwHoops`, from the brewery), and a tap.

@@ "let millArtSig = '';"
### The mill in action

`millArtCheck` and `millFx`, which `homeRender` calls before and after drawing the room:

- **Redrawing when things change**: the room's picture is cached (`HOMEART`), so a short **signature** is made from what the picture shows (a batch on, the filter built, cane in pairs, sugar in sixes, as JSON text). When it differs from last time, only the mill's own rooms are dropped from the cache (every other room's picture stays) and the room repaints, so the sacks and cane rack grow without repainting every frame.
- **While boiling**: **steam** rising from each kettle (more from the big ones, `am`), and the **fire's glow** under the furnace: a radial gradient added with `'lighter'` (brightening what's below), flickering by multiplying two sines at different speeds, which never quite repeats.

@@ "const T = Object.values(BOB_TOPICS)"
**Bobby** gets a question about sugarcane, added to the topic that has the brewing question.
