---
title: The all-locations inventory and where to find food
summary: Version 3.111's inventory for the whole business: every ingredient each diner's menu needs to cover the next 3 or 7 days, how much is short, and whether home and your pack can cover it, with a world map showing where each food can be found (which terrain, at what time or weather, which isles, dungeons or waters).
---
@@ FOOD_IDS
**`FOOD_IDS()`**: every food in the game: each cut, each fish, each crop, and every edible thing the homestead makes (eggs, milk, fruit, honey, drinks, coffee and sugar). The list counts what you have, so anything missing from it shows as 0 in stock; the homestead's goods were missing until v3.272.

**`goodSource(id)`**: one line on where a homestead good comes from. Orchard fruit is read from `FRUITS` and brews from `BREWS`, so a new one explains itself; the rest are in **`GOOD_SRC`**.

@@ TER_N
**`TER_N`**: terrain names for the "where" lines.

@@ SRC_COL
**`SRC_COL`**: a colour for each kind of source (any time, night, weather, Blood Moon, sea, isles). **`SRC_RANK`**: when a tile can be a source in more than one way, which to show: the **rarest** wins (Blood Moon over weather over night over isles and sea over any time), since that's the one worth knowing.

@@ fmUp
**`fmUp`**: a capital first letter. **`monNm`**: a monster's name.

@@ monWhere
### Where a monster lives

**`monWhere(m)`**: searches every encounter table in the game for the monster: the world's terrain tables by day, by night, in rain, storms and cloud, and during a Blood Moon (on every land terrain but the swamp); the two groups of far isles, by day and night; the open sea by day and night; every dungeon map with its own encounters (skipping the generated dungeon floors, which are added by name: the Tower of Aether, the Sky Tree, the Rabbit Hole, the Wolf Den, Gloamhollow). The result lists terrains with their condition, isles, seas and dungeons.

@@ DUN_PLACE
**`DUN_PLACE(id)`**: a dungeon's name and where it is on the world map.

@@ foodSources
### Where one food comes from

**`foodSources(id)`**: the tiles of the world map where a food can be got (each with its source kind), named places to mark, and lines of description. Working it out scans every tile of the world, and the answer depends only on the world and the monster data, so it's kept per food (`FOOD_SRC`) until a new world is made; the real work is `foodSourcesCalc`:

- **Pond fish**: Willow Pond, marked.
- **Sea fish**: every sea tile (deep and shallow), or for isle fish only those within 3 tiles of an isle.
- **Crops**: the homestead fields and the season; **eggs** and **milk**: the coop and barn (3 eggs a hen, 1 milk a cow), and for eggs the **birds** that drop them in battle and the Sky Tree.
- **Other homestead goods**: their line from `goodSource`, and the homestead marked. The coffee grove is never marked, since finding it is a story of its own.
- **Jerky**: anything without a cut of its own.
- **Cuts**: every monster that drops it (directly, or as its alternative cut). For each, from `monWhere`: every matching land tile on the main continent (not the isles; for the Blood Moon, not the valley), the isles' tiles, the sea, and dungeons marked on the map; and a line like "Wolf: forest, grassland at night; the north-east isles". Monsters that are floors of the same dungeon (`sk1_`, `sk2_`…) are only listed once.

@@ specSources
**`specSources(spec)`**: for an `any:` ingredient, the sources of every food that fits, merged (the rarest kind winning on each tile).

@@ allNeeds
### What each diner needs

**`allNeeds(days)`**: the inventory table and the map both ask for this while one page is drawn, so the answer is kept for the rest of the frame (`NEEDS_MEMO`, keyed by the days and the frame number `FRAME.n`); `allNeedsCalc` does the work. For each diner, for each ingredient its menu needs (adding up what each dish uses): what's in the kitchen, the **daily use** over the past week (or, for a diner with no history yet, an estimate of four plates a day), and how much more is needed to **cover** the chosen number of days, plus how much is at home and in your pack.

@@ dinerAllInv
**`dinerAllInv()`**: controls to sort **by item** or **by diner** and to cover **3 or 7 days**; a summary of how many ingredients are short and how many home and your pack could cover; the **map** for the selected ingredient (by default the one most needed); and **tables**: grouped by item (most needed first) or by diner, each row with the town or item, kitchen stock, daily use (marked if estimated), and the **need**, coloured green (none), yellow (home or your pack can cover it) or red (it can't). Tapping a row selects it for the map.

@@ drawInvMap
**`drawInvMap()`**: a canvas 4 pixels per world tile (after making sure the world map's picture is finished, `worldPicture()`):

- The world's **mini map** (`worldMini`) scaled up crisply and darkened.
- Each source tile as a 2 × 2 dot in its kind's colour, with an extra pixel offset on alternate tiles (`(tx + ty) % 2`), which makes large areas show as a texture rather than a solid block.
- **Diners** that need it as a square, red if short and green if covered, with the town's name on a dark label, kept inside the canvas.
- **Places** (dungeons, the pond, the homestead) as yellow **diamonds** with labels.

Below: a legend of only the kinds that appear, and the lines describing every source.

@@ "'drawDiner',"
**The all-locations view** gets two tabs, Report and Inventory, and draws the inventory and its map.

@@ "dOv.addEventListener("
**Its controls**: switching tabs, sorting, the days to cover, and choosing an ingredient (which redraws and scrolls the map into view, smoothly).
