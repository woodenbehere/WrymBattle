---
title: Orchard, vineyard, bees, brewery and winery
summary: Version 3.134 added perennials to the homestead (fruit trees that crop in their own season, grape vines, beehives), two brewing crops (barley and hops), and a brewery and winery with four vats each, turning farm produce into ale, mead, wine and cider for the diners.
shots: map_farm map_brewery map_winery
---
@@ ^
### What grows

**Spots**: 24 orchard trees in three rows at the top right, 24 vines in columns down the left, and 6 hives among the wildflowers on the right (`ORCH_SPOTS`, `VINE_SPOTS`, `HIVE_SPOTS`, made by loops).

**`FRUITS`**: four trees, one for each season: cherries in spring, peaches in summer, apples in fall, oranges in winter. **Costs**: a tree 1,500 gold, a vine 800, a hive 1,200. Trees fruit **7 days** after planting, vines after **5**.

**New goods**: the four fruits, grapes, honey, and the four drinks, with prices. **New crops**: **barley** (spring) and **hops** (summer), for brewing.

@@ "const XCAT = {"
**`XCAT`**: what kind of food each is (grain, spice, fruit, sweet, drink), so the diners' recipes can ask for "any fruit"; `foodCat` is extended to know them.

@@ "Object.assign(RECIPES, {"
**New diner recipes** ([[diners]]): a mug of homestead ale, a glass of wine, a horn of mead, hard cider, honey cake, and an orchard fruit tart (any two fruits).

@@ "const BREWS = {"
**`BREWS`**: what each building makes and how:

| Drink | Where | From | Days | Makes |
|---|---|---|---|---|
| Ale | brewery | 2 barley + 1 hops | 3 | 3 |
| Mead | brewery | 3 honey | 4 | 2 |
| Wine | winery | 4 grapes | 5 | 3 |
| Cider | winery | 3 apples | 3 | 2 |

Each building has **4 vats** (`VATS`), and both can be bought (`BUILD`).

@@ "const xget = (F, k, v) =>"
**`xget(F, k, v)`**: get `F[k]`, creating it as `v` first if it's missing. A small helper used for state that older saves don't have yet.

@@ "fm0 =>"
### Moving old fields

The field moved in this version. The first time an older save's farm is read (`F.lay` isn't 3 yet), every field plot is moved, **in order** (sorted top to bottom, left to right), onto the new field's plots in the same order, so nothing planted is lost. Greenhouse beds stay where they are.

@@ hsHave
**`hsHave(id)`** and **`hsTake(id, n)`**: how much of something you have in the larder and crates plus what you carry, and taking it from the farm first, then from what you carry.

@@ orchardDay
**Each morning** (`orchardDay`, one of the steps of `farmDay`):

- **Trees** old enough, in their fruit's season, drop one fruit each into the crates.
- **Vines** old enough give a grape a day in summer and two in fall.
- **Hives** give a honey a day except in winter, from the day after they're set.
- **Vats** whose batch is done empty into the crates, with news.

@@ farmRegrid
**`farmRegrid()`**: rebuilds the farm's map in place after planting (trees, vines and hives are tiles), and repaints. **`plantPerennial(kind, what)`**: pays, takes the first free spot, records the day planted, and rebuilds.

@@ "df0 =>"
### The Orchard tab

The homestead sheet ([[homestead/animals/0630-like-the-rabbitry-you-choose-how-many-h.js]]) gains an **Orchard** tab: each kind of tree with how many are planted and still growing and when it fruits, the vineyard and the hives, each with a buy button (disabled if there's no room or not enough gold).

@@ "fOv.addEventListener('click', e => {"
Its buttons are handled by one listener on the sheet, attached with `setTimeout` so it's added after everything else has loaded.

@@ brewMenu
### Brewing

**`brewMenu(at)`**: the vats in use and when each batch is ready, then the drinks this building can make, each with its ingredients and how many you have. Choosing one (if a vat is free and you have enough) takes the ingredients and starts the batch.

@@ "layer('interact', 'farm@8627'"
**Walking into things**: the brewery and winery doors open their menus; a **tree** tells you when it'll fruit or that Bobby picks it each morning; a **vine** and a **hive** describe themselves.

@@ orchardTiles
**Drawing** (`orchardTiles`, one of `drawExtraTile`'s extra tiles) (in 16 × 16 tiles): **wildflowers** under the hives and in the meadow (dots in five colours, placed by a small hash `r(n)`); empty orchard spots; the **vineyard trellis**, with vines and, in season, bunches of purple grapes; **fruit trees**, a sapling while young, then a full crown with fruit in its colour when in season, and pink **blossom** on every tree in spring that isn't fruiting; and **beehives** (white boxes with a lid), with three bees circling them except in winter.

@@ "'drawFarmBuilding',"
**The brewery and winery** buildings on the farm: each roof drawn row by row, narrowing towards the top (the brewery's steep and brown, the winery's red-tiled and lower), with walls, windows and a door.

Walk-in versions came later: [[homestead/2380-walk-in-brewery-and-winery-with-every-pi.js]].
