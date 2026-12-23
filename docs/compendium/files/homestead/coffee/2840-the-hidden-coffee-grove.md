---
title: The hidden coffee grove
summary: Version 3.235 hid a wild coffee grove on the world map, on the forest tile at the edge of the swamp nearest Castle Valemont. Old Tobin at the Valemont diner tells you the rumour. In the grove you clear and prune overgrown bushes, pick ripe cherries, rebuild a shed and hire pickers, and process the cherries washed or natural into green coffee for the roastery; the first batch is made by hand.
shots: overworld map_diner_village
---
@@ ^
**New goods**: coffee **cherries** (the fruit, 20 G), and **green coffee**, washed or natural (90 G each), the raw beans before roasting.

@@ GV_W
**Settings**: the grove is 26 × 18 tiles; a picker costs 120 G a day, up to 4 of them; a picked bush ripens again in 4 days. **`GV_BUSHES`**: 40 bushes in five rows, every other row shifted by one tile (`y % 4 === 1`) so they're **staggered**, as real coffee rows often are.

@@ grove
**`grove()`**: the grove's saved state: found or not, each bush's state (`b`), cherries waiting, batches processing, the crew, whether the shed is rebuilt, whether you've made the first batch (`learned`), the crew's processing method and the run count.

@@ gvBush
**`gvBush(x, y)`**: one bush's state, **wild** until you clear it, made the first time it's asked for. **`gvRipe`**: a tame bush whose ripening day (`rip`) has come.

@@ gvSpot
### Where it hides

**`gvSpot()`**: searched once and kept on the world (`WORLD.grove`): every **forest** tile with a **swamp** tile beside it, and of those the one **nearest the castle**. Because it's worked out from the generated world, it's always somewhere sensible, wherever the swamp ends up.

@@ groveEntranceCheck
**Finding it** (`groveEntranceCheck`, called by `mapUpdate`): stepping onto that tile on foot (not sailing, not in a cutscene) takes you into the grove; the first time, with the discovery: a wall of ferns, then a clearing of wild, tangled coffee.

@@ "'mapRender',"
**The hint**: once Tobin has told you (or you've found it), a few **red pixels** (berries) show through the trees on that tile on the world map, at normal zoom.

@@ "'dinerNpcs',"
**Old Tobin** at the Valemont diner: his cousin's goat went missing in the swamp woods south-west of the castle and came back "jittery as a squirrel", chewing red berries. This is the legend of how coffee was **discovered** (by an Ethiopian goatherd called Kaldi, whose goats got lively after eating the berries), retold as local gossip. Talking to him sets `groveRumor`.

@@ "MAPS.coffeegrove = {"
### The grove

**`MAPS.coffeegrove`**: a map with a forest wall all round, the bushes, five **shade trees**, the **spring**, the ruined **shed**, a **notice board**, four **drying beds**, and the processing line: the **depulper**, **fermentation tank** and **washing channel**, the **hulling mortar**, the **sorting table** and the sacks. `Щ` marks the extra tiles of big pieces. Its greeting counts the tended bushes and pickers; its people are the crew. Entering catches up on days missed and repaints. `isoBig` means it's drawn by the 3D outdoor renderer ([[homestead/2290-the-farm-buildings-go-isometric.js]]).

@@ "MAPS.coffeegrove.isoRooms = ["
**The 3D room**: the whole clearing as one "room" with dark green walls (the forest), green floor. It's an outdoor map (`OUTDOOR`), so the weather and daylight apply.

@@ gvNpcs
**`gvNpcs()`**: one character per picker, wandering among the bushes, with things pickers know: only pick the **red** ones; ripe cherries come off with a twist; coffee likes shade; and **five pounds of cherries make about one pound of beans**.

@@ gvDay
### Each day in the grove

**`gvDay(d, last)`**:

- **Finished batches** become green coffee in the farm's crates, with news.
- **The crew**, if you can pay them all: each picker **clears** one wild bush (it fruits two days later), then together they **pick** up to 6 ripe bushes each (5 lbs from each). Once you've learned, they also **process**: while there are 10 lbs or more and fewer than 4 batches, a batch of up to 30 lbs by the chosen method. If you can't pay, they sit in the shade.

@@ gvBatch
**`gvBatch(m, n, q)`**: about **one pound of green coffee per five pounds of cherries**, times 0.85 to 1.15 for quality. **Washed** takes 3 days, **natural** 6 (drying whole cherries in the sun is slower).

@@ gvTick
**`gvTick()`**: runs `gvDay` once for each day since the last time (`lastDay`), so if you've been away a week, a week of picking happens, with news only for the last day. It's run when you enter, and by the clock hook below when a new day starts.

@@ "BIG_TILE"
### Drawing the grove

**`BIG_TILE`** pieces, in 3D with the outdoor kit (`K.P` for points, `K.box`, and the painting kit `a`):

- **A coffee bush** (`ა`): a shadow on the ground, then **wild**: a tangled mound of 130 short strands in dark greens with climbing vines and stray branches sticking up, and only a few red berries; or **tame**: a short trunk, layered branches of **paired glossy leaves**, and cherries clustered along the branches, coloured by how close it is to ripe (`grow`): green, then yellow, then **red**. Just after picking, white **flowers** (coffee blossom smells like jasmine).
- **A shade tree** (`ბ`): a rough trunk and a broad canopy of leaf clusters.
- **The spring** (`კ`): a clear pool ringed with mossy stones.
- **The pickers' shed** (`ი`): a collapsed ruin under vines until you rebuild it, then a snug plank shed with a lit window, a pitched roof and a basket of red cherries by the door.
- **The notice board** (`მ`): PICKERS WANTED.
- **A drying bed** (`გ`): legs, a mesh screen, cherries spread thin on it.
- **The depulper** (`დ`): a hopper over a spiked drum and a crank wheel, with chutes for pulp and beans.
- **The fermentation tank** (`ე`): stone, waist-high, beans under water.
- **The washing channel** (`ვ`): a long wooden trough of running water.
- **The hulling mortar** (`ზ`): a hollowed log and a long pestle, with a winnowing basket.
- **The sorting table** (`თ`): beans spread out, the bad ones in a cup.
- **Sacks** (`ლ`): burlap, stamped with a cherry.

@@ gvMix
**`gvMix`**: blends two colours (as in the sugar minigame), here for the cherries' ripening colour.

@@ "'bigPaint',"
**The clearing's ground**, painted once into the room's background (`A.shell`): grass, with **R.W × R.D × 4 short blades**, each placed by a scrambling formula (`(i × 73) % 997` and so on, which spreads them evenly without random numbers, so the picture is the same each time); a dark **swamp** edge widest in the middle of the left side, with reeds; a plank **path** from the entrance and along the processing line; and the **forest wall** along the back and left, as rows of trunks with canopies of overlapping dark ellipses. The leaf clusters are placed round each trunk at angles of `i × 2.399` radians, the **golden angle**, which spreads points evenly round a circle without them lining up (it's how sunflower seeds are arranged).

@@ "layer('castleRender', 'grove-air'"
**The air**: after dark (`nightAmt`), 18 **fireflies** drifting and pulsing, added with `'lighter'` so they glow, and pale swamp **mist** banks drifting across; by day, a few butterflies.

@@ "layer('interact', 'coffeegrove'"
### Working the grove

Facing something and pressing **Use** (the extra tiles of a big piece are turned into that piece by position). Until v3.271 the grove's tiles weren't on the list of usable things, so nothing here answered; `USE_HERE.coffeegrove` lists them all.

- **A wild bush**: clear the vines and prune it back (an hour passes); it fruits in two days.
- **A ripe bush**: pick it, 5 lbs. Otherwise how long until it's ripe: just picked (flowers), green, or blushing (tomorrow).
- **The shed**: rebuild it for 2,500 G (carpenters from Valemont), which lets you hire pickers.
- **The notice board**: the crew menu. **The processing pieces**: the processing menu.
- **The sacks**, **spring** and **shade trees** explain themselves: the washed process needs lots of clean water, which is why the grove was planted by a spring; and coffee grows in dappled shade, as it does wild.

@@ gvCrewMenu
**`gvCrewMenu()`**: hire or let go pickers (up to 4), and switch the crew between washed and natural once you've learned.

@@ gvProcessMenu
**`gvProcessMenu(t)`**: what the piece you walked into does (each is one step of real processing: the depulper strips the fruit; fermentation loosens the sticky layer; in the washing channel the good, heavy beans sink and the bad ones float; drying beds need turning; the mortar cracks off the papery **parchment**; sorting removes bad beans, since one can spoil a pot). Then: before your first batch, process one by hand (10 lbs; [[homestead/coffee/2850-processing-coffee-by-hand.js]]); after, start a washed or natural batch (up to 30 lbs, at most 4 at once), or do one by hand.
