---
title: Seasons and the homestead
summary: Version 3.8 added the calendar's four seasons (with a tint, snow, falling leaves and blossom) and the homestead: crops that grow by season, animals, buildings to buy, the daily farm update that catches up on days you were away, and the original 40 × 30 homestead map and the greenhouse.
shots: map_farm map_greenhouse
---
@@ ^
### The calendar

**`SEASONS`**: a year is four seasons of **45 days**, starting in Fall. **`seasonAt(d)`**: which season day `d` falls in (`(d − 1) / 45`, rounded down, wrapped round every four). **`season()`**: today's. **`seasonText()`**: "Winter, day 12 of 45 · Year 2".

@@ "st1 =>"
The sky text in the menu says Snow and Blizzard instead of Rain and Storm in winter, and adds the season.

@@ "const SEASON_TINT = {"
**`drawSeason(dt)`**: drawn over the world map and outdoor walk-in maps (not the airship deck) every frame:

- **A tint**: orange for fall, pale blue-white for winter, pink for spring, gold for summer.
- **Winter snow** when it's raining (more in a storm): 80 or 140 flakes falling at different speeds, swaying (`sin`), and drifting slightly against the direction you move (`− ox × 0.2`, a touch of **parallax**). The double `% (W + 10)` with `+ W + 10` in between wraps negative positions back on screen.
- **Falling leaves** in dry fall weather, and **blossom petals** in dry spring weather.

The land itself is recoloured by season in a later file ([[world/3000-the-land-changes-with-the-seasons.js]]).

@@ "const CROPS = {"
### Crops, animals and buildings

**`CROPS`**: eleven crops, each with its season, how many watered days it takes to grow, the seed price, the selling price and its colours: turnips, potatoes and strawberries in spring; tomatoes, corn and melons in summer; carrots, wheat and pumpkins in fall; snowroot and frostberries in winter.

**`ANIMALS`** (chickens, cows, sheep: what they cost, where they live, what they produce and how often) and **`GOODS`** (eggs, milk and wool, with prices).

**`BUILD`**: everything you can buy: the coop, the barn, a well (waters every plot each morning), a scarecrow (keeps crows off), two more rows of field, the **greenhouse** (288 beds where anything grows in any season), a greenhouse well, the harpy aviary and the rabbitry.

@@ farm
**`farm()`**: the homestead's state, created the first time it's needed: plots, crates of produce, seeds, animal counts, buildings, the last day it was updated, news and money earned. It's all saved in `S.flags.farm`.

@@ "const FIELD_ROWS = () =>"
**The field**: four rows of 19 plots, plus one more row for each field upgrade. **`isPlot`**: is this tile a plot (in the greenhouse, a 24 × 12 block)? **`plotKey`**: a plot's id, prefixed `g:` in the greenhouse.

@@ farmDay
**`farmDay(d, last)`**: one morning on the homestead, all in one place (v3.262; each part used to be a hook from its own file):

1. **The ledger** (v3.138) notes the stock before (`homeStock`) and marks that the morning is running (`flowInFarm`), so the larder changes in between are counted as the farm's own.
2. **The daily record** (v3.135) takes a snapshot of the crates and larder (`farmStockSnap`) and the money earned so far.
3. **The crops and animals** (`farmGrow`, below).
4. **The ponds** (`pondsDay`), **the rabbitry** (`rabbitryDay`), **the aviary** (`aviaryDay`) and **the orchard, vineyard, hives and vats** (`orchardDay`), each in its own file.
5. **The day's line** in the homestead history (`farmHistoryDay`).
6. The ledger records what came in and what was used (`farmFlowDay`), after the `finally` that ends the morning.
7. **The sugar mill** (`sugarMillDay`) and **the roastery** (`roasteryDay`), whose wages and batches are bought and sold outside the ledger's comparison.

@@ farmGrow
**`farmGrow(d, last)`**, the work of one morning:

- **Each planted crop**: outside the greenhouse, if the season has changed from the crop's, it **withers**. Otherwise, if it was watered (by hand, by a well, or by rain on the latest day), it grows a day, and when it has grown enough it's **ready**. Wells water it again for tomorrow.
- **Crows**: without a scarecrow, a 25% chance each morning that crows eat one planted crop.
- **Animals**: three eggs per chicken a day, milk per cow, and wool per sheep every other day, into the crates.

The day's news is kept (the last six items).

@@ farmTick
**`farmTick()`**: brings the farm up to date. If days have passed since its last update, it runs `farmDay` for **each one** in order, so a crop planted before a long journey has grown when you get back, and the season has turned on it if you were away too long. It catches up at most 60 days, and only the latest day counts rain (the weather of earlier days isn't known).

@@ "layer('tickClock', 'farm@4157'"
Checked every clock tick. On the farm or in the greenhouse, the menu is redrawn whenever you step onto a different tile, because the commands depend on what you're standing on (a plot to till, plant, water or harvest).

@@ "OUTDOOR.add('farm');"
### The homestead map

The farm counts as outdoors (for night and seasons) and as a "town" (no shops), and chickens, cows and sheep get small sprites.

@@ farmNpcs
**`farmNpcs()`**: the people and animals on the farm, built up in steps (v3.262; each was a hook):

1. The mailbox's delivery count (`farmMailboxKey`) throws the cached list away when boxes arrive or are carried in.
2. **Bobby and the animals** (`farmFolk`, below, cached).
3. Each later feature then adds to or changes the list: the mailbox and boxes (`farmMailbox`); Bobby leaves the yard while he's indoors (`bobbyOutdoors`) and is back at his spot if you left mid-walk (`bobbyBackHome`); his poker-night reminder (`pokerNightReminder`); his porch chair (`bobbyOnPorch`); the horse by the stable (`horseByStable`); Bobby at his job (`bobbyAtWork`); and no horse here while it's aboard the Aurora.
4. **The heroes** spending time at the farm are added last (`ptyFor`), and the list without them is kept (`MAPS.farm._baseNpcs`) so they don't stand on anyone.

@@ farmFolk
**`farmFolk()`**: the people on the farm, rebuilt only when the animals or buildings change (compared through a `JSON.stringify` key). Today it's just **Bobby**, the farmhand ([[homestead/bobby]]). An `add` helper and a list of yard spots for wandering animals are left over from when animals roamed the yard; nothing calls it now that each animal lives in its building.

@@ "MAPS.farm = {"
**`MAPS.farm`**: 40 × 30 tiles. On the first visit, a welcome; after that, the farm catches up. Its **`build`**:

- **A fence** (`9`) all round.
- **The horseshoe lane** (since version 3.134): a U-shaped path inside the gate with every building on it and the land wrapped around.
- **The field** rows (`1`), the wooden **shipping bin** by the farmhouse (`0`), the **well** and **scarecrow** if built, the fish **ponds**, a **wildflower meadow** for the bees (`ǁ`), and the spots for **orchard trees**, **vines** and **beehives** (planted or not), from later files.
- **Buildings**: the farmhouse always, and the barn, coop, rabbitry, greenhouse, brewery, winery and aviary once bought, each with its door.

@@ "for (const c of ['9', '0', '7', '8', '^']) C_BLOCK.add(c);"
The fence, shipping bin, well, scarecrow and greenhouse walls are solid.

@@ "MAPS.greenhouse = {"
**`MAPS.greenhouse`**: a 28 × 18 glass house of 288 beds, with its well if bought.
