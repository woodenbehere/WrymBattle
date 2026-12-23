---
title: The aviary, field work, the shipping bin and the Homestead sheet
summary: A large file from the homestead's early versions. The harpy aviary, which works like the rabbitry; drawing the farm's tiles (field plots by growth, the fence, the bin, the well); the field commands, from tilling one plot to harvesting all; selling through the shipping bin; the Homestead sheet with its Seeds, Animals, Build and Sell tabs; and placing the homestead on the world map, reachable on foot from where you start.
shots: map_aviary map_farm map_greenhouse
---
@@ ^
### The Harpy Aviary

**`harpKeep()`** and **`harpies()`**: the number of breeders to keep and the aviary's state, as for the rabbitry ([[homestead/animals/0610-you-choose-how-many-breeders-stay-in-th.js]]).

@@ aviaryDay
**Breeding** (`aviaryDay`, one of the steps of `farmDay`): each morning, a quarter more (rounded down, at least one), up to 40; the surplus over the breeders goes to the larder as **Harpy Wing**. Keeping `k` breeders gives about `k / 4` wings a day.

@@ harpyRow
**`harpyRow`**: the aviary's row in the sheet. Its buttons buy a pair and turn sending on or off through the shared animal functions (`buyPair`, `toggleSending`, [[homestead/animals/0605-buying-and-selling-animals.js]]).

@@ "() =>"
**The sheet's buttons**, attached with `setTimeout`. That delay is needed here: the sheet (`fOv`) is declared with `const` further down this same file, and using a `const` before its declaration has run throws an error (the **temporal dead zone**). Waiting until the whole script has loaded avoids it.

@@ "const AV_CAGES = (() => {"
**`AV_CAGES`**: 48 cage positions in three rows, either side of the aisle, worked out once by an **immediately invoked function** (`(() => {…})()`). **`avNpcs()`**: one harpy per cage up to how many you own, every third a sea harpy, each with a line that changes every four seconds.

@@ "MAPS.aviary = {"
**The map**: 23 × 14, a flagstone floor (`ʙ`), stone walls (`ʁ`), the cages (`ǂ`), and the sign. The cages and walls are solid.

@@ aviaryTiles
**Drawing** (`aviaryTiles`, one of `drawExtraTile`'s extra tiles; flat view): flagstones with the odd darker stone, stone walls, iron cages with bars and a perch, and the sign.

@@ "layer('interact', 'aviary@4464'"
**Walking into things**: an empty cage has a line (a harpy in one talks instead, since people are checked first), the sign opens the breeding settings ([[homestead/animals/1860-the-aviary-sign-runs-the-aviary-breeder.js]]), and the aviary door on the farm leads in.

@@ farmFieldTiles
### Drawing the farm

**`farmFieldTiles`** (one of `drawExtraTile`'s extra tiles) for the farm and greenhouse (flat view): the greenhouse wall (`^`), the **fence** (`9`, posts and two rails on grass), the shipping **bin** (`0`), the **well** (`7`), the **scarecrow** (`8`) and the **field plots** (`1`):

- Untilled: grass.
- Tilled: brown soil with furrows, darker when watered.
- Planted: by growth (`g` days out of the crop's total): a sprout in the first third, a leafy plant until nearly done, then the ripe crop in its own colours.
- Withered: a brown, drooping stalk.

@@ "const curPlot = () =>"
### Field work

**`curPlot()`**: the plot you're standing on, if any. **`plotsWhere(fn)`**: every plot (in the field or the greenhouse, whichever you're in) for which `fn` says yes, as a list of keys. **`seedOk(c)`**: can this be planted now (the greenhouse grows anything; the field only the season's crops)?

@@ farmMenuOpts
**`farmMenuOpts()`**: the commands, worked out fresh each time the menu is drawn:

- **For the plot you're on**: Till, Plant… (if you have seeds), Water (or "Watered" if it is, or a well does it), Harvest, or Clear.
- **For the whole field**: Harvest all, Water all (unless a well does it), Plant all tilled, Till all, Clear all, each with a count.
- **Fish pond…** first if you're beside a pond.
- **Homestead**, the sheet.

@@ "rc0 =>"
They're inserted just after the walk-in menu's heading, on the farm and in the greenhouse.

@@ pickSeed
**`pickSeed(n)`**: asks which seeds to plant (out-of-season ones are marked). **`plantAt(k, c)`**: plants one, refusing out of season; a new planting starts watered if it's raining or a well serves it. **`harvestAt(k)`**: one crop into the crates, and a **30% chance of two**; the plot goes back to tilled.

@@ farmCmd
**`farmCmd(a)`**: carries out a command. The **all** versions loop over `plotsWhere`; Plant all asks once and plants until the seeds run out. `farmRefresh` repaints the farm texture, the menu, and saves. It's an `async` function so it can `await` the seed choice.

@@ sellOne
### Selling

**`sellOne(k, n)`**: sells up to `n` of one good from the crates. **`sellAll(keepFood)`**: sells everything (or everything except food, which you might want for the larder).

@@ "layer('interact', 'greenhouse@4530'"
**Walking into things on the farm**:

- **The shipping bin**: offers to ship everything, with its value; if some of it is **food**, which also stocks the larder, it offers to ship only the rest.
- **The well** (and the greenhouse's) waters every thirsty plot at once.
- **The scarecrow** has a line.
- **Doors**: the farmhouse (rest), the coop, the barn, the greenhouse.

@@ "const fOv = document.createElement('div');"
### The Homestead sheet

An HTML sheet built once and attached next to the shop sheet, with accessible dialog attributes. **`drawFarm()`**: the gold, a note (the last action, or a reminder about seasons), the tab chips, and the tab:

- **Seeds**: every crop with its season, days to grow, what it sells for, how many you have, and buttons to buy 1, 5 or 10 (out-of-season seeds say they need the greenhouse).
- **Animals**: chickens, cows and sheep with what they produce, how many you have and room left, buy and sell buttons; then the rabbits and harpies (`rabbitRow`, `harpyRow`) and anything later files add.
- **Build**: every building with its price, marked Built, or needing another first.
- **Sell**: everything in the crates, alphabetically, with Sell 1, Sell 10 and Sell all, and Ship everything.

@@ "fOv.addEventListener('click', e => {"
**One click handler** for the whole sheet (event delegation), by the button's data attribute: switching tabs; buying seeds; buying animals (only as many as there's room for, and refreshing whichever building you're standing in); building (a well waters everything immediately; building on the farm rebuilds its map in place); selling an animal back at 60% of its price; selling everything. Then save, redraw the menu and the sheet.

@@ openFarm
`openFarm()` opens it.

@@ homesteadOnWorld
### The homestead on the world map

**`placeFarm(Wd)`**, during world generation (`homesteadOnWorld` is its step in `WORLD_GEN_STEPS`):

1. **What you can reach on foot**: a **flood fill** from the party's starting tile over every walkable tile (not blocked, not water), marking each in a `Uint8Array` (one byte per tile, compact and fast). It uses a list as a stack (`pop`), visiting depth-first; the order doesn't matter, only which tiles are reached.
2. **The best spot**: a reachable grass tile whose eight neighbours are grass too, 7 to 22 tiles from Castle Valemont, not within 5 tiles of another landmark. The score prefers about **9 tiles** from the castle, plus a tiny fixed tie-breaker from the position (`(x × 31 + y × 17) % 7 × 0.1`) so the choice doesn't depend on search order.
3. It becomes a town tile and the **Homestead** landmark.

The flood fill guarantees the homestead is never cut off by water or mountains.

@@ drawHomesteadOnWorld
**Drawing it** (`drawHomesteadOnWorld`, a step in `WORLD_DRAW_STEPS`): a little farmhouse and fence painted onto both world textures (`tex`, `tex2`).

Its outline is added to `WORLD_STANDING`, so the party goes behind it ([[world/1570-on-the-world-map-castle-walls-and-house.js]]).
