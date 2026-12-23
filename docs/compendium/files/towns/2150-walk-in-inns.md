---
title: Walk-in inns and drinks
summary: Version 3.184 turned each town's inn into a place to walk around, with a bar, a piano, a stage, a reception desk and a guest room with five beds, and added drinks that help in the next few battles. Townsfolk are also drawn in the 3× detailed style. Three versions later the inns were rebuilt as isometric dioramas ([[towns/2180-isometric-inns.js]]); this file keeps the people, drinks, bar and desk they use.
shots: inn_village inn_ironhold inn_umbra
---
@@ ^
### Townsfolk in 3× detail

The heroes and monsters have hand-detailed sprites at three times the resolution ([[art/heroes/2070-high-detail-battle-sprites.js]]). This part gives **townsfolk** the same treatment wherever a scene is drawn at 3×.

**`hrBuildNpc(spr)`**: scales a townsperson's sprite up with `hrGrid` and then gives each **eye** pixel (`e`) a proper eye: a 3 × 3 patch of skin with a two-pixel dark pupil, a white glint and a slightly darker lower lid.

@@ "hb0 =>"
Townsfolk are registered under keys `npc:1`, `npc:2`… (`HR_REG`), and the high-detail builder (`hrBuild`) knows to use `hrBuildNpc` for them.

@@ "hs0 =>"
**The cache** (`hrSet`): each townsperson's detailed sprite is built once in four versions (normal, grey for stone, white for a flash, green for poison) and cached. The cache key includes a **signature** of its colours and map, so if a sprite is recoloured it's rebuilt rather than showing stale art.

@@ hrRegisterTownsfolk
**`hrRegisterTownsfolk`** (called by `drawSprite`): the first time a townsperson's sprite is drawn on screen in a 3× scene (small enough, and with a matching template, `tfSpecFor`), it's registered and tagged with its key (`spr.hrKey`), so the 3× path takes over from then on.

@@ "const DRINKS = {"
### Drinks

**`DRINKS`**: each has a price (`p`), how many battles it lasts (`b`), a description and its effect:

| Drink | Effect | Battles |
|---|---|---|
| Hearth Ale | +10% damage | 5 |
| Honey Mead | heal 20% HP at each battle's start | 6 |
| Ironbrew Stout | 15% less damage taken | 5 |
| Elven Wine | restore 25% MP at each battle's start | 6 |
| Quicksilver Cider | turns 20% faster | 5 |
| Dragonfire Whiskey | +25% damage, but 10% more taken | 4 |
| Golden Lager | +30% gold | 8 |
| Scholar's Sherry | +30% experience | 8 |
| Glass of Milk | sobers you up: clears the current drink | — |

Only one drink at a time. **`drinkNow()`**: the current drink if it has battles left. **`bDrink()`**: the drink in effect in this battle (`S.battleDrink`, fixed when the battle starts).

@@ drinkBattleBefore
**Each battle start** (`drinkBattleBefore` and `drinkBattleAfter`, steps before and after `startBattle` sets up the fight): one battle is used up and the drink is noted for this battle; after the normal start, Mead and Wine restore HP and MP. A moment later the log says how many battles are left (`setTimeout` 0.7 seconds, after the battle's own opening lines). When it runs out, it's cleared.

@@ "hiD =>"
**The effects**: damage dealt is multiplied in `hitDragon`, damage taken in `hurt`; turn speed and rewards are read by the battle loop in [[core/0830-flow.js]] through **`drinkHaste()`** and **`drinkRew()`**, which return 1 (no change) when there's no drink.

@@ "const INN_TILES = {"
### The inn's furniture

**`INN_TILES`**: each piece of furniture (the bar, the piano, beds, tables, the desk, the fire…) has its own tile character (circled numbers: `①`, `③`…), all solid (`C_BLOCK`) and "bumpable" (`BUMP_EXTRA`), so walking into one does something. The isometric inns lay them out. (The first, flat 26 × 18 inn and its hand-painted picture were removed in v3.257, long after the isometric inns replaced them.)

@@ "Object.assign(NPCSPR, {"
### The people of the inn

The barkeep, the desk clerk, a bard, a pianist, a dancer, patrons and a snoring drunk, as recoloured villagers. **`INN_GOSSIP`**: one piece of local gossip per town.

@@ innNpcs
**`innNpcs(town)`**: everyone's place and lines. Talking to the barkeep opens the bar; the clerk, the desk. The pianist plays only **in the evening** (18:00 to 2:00, `eve`). `g(name, lines)` makes a talker who says one of their lines at random. The isometric hall reuses this list, moving everyone to new spots.

@@ innEnter
**`innEnter(k)`**: entering through a town's inn door, from [[towns/0300-castle-valemont-interior.js]]; it records where to come back out (the tile below the door) and builds the inn (`makeInn`, [[towns/2180-isometric-inns.js]]) on the first visit.

@@ "layer('interact', 'camp@11496'"
### Bumping into things

Walking into furniture (an `interact` [[hooks-and-layers|layer]]):

- **The bar** opens the drinks menu; **the desk**, the clerk.
- **A bed** offers a night's rest for the inn's price.
- **The piano**: in the evening the pianist won't give it up; otherwise Vesh plays a little tune (the camp jingle).
- **Everything else** (lamps, tables, plants, the fire, the bench, the wardrobe) has a line.

@@ innDesk
**`innDesk(town)`**: rest for the night, or ask about drinks (including what you're drinking now and for how long).

@@ "let IB = null;"
### The bar menu

**`innBar(town)`**: a panel listing the drinks. One click listener on the whole panel handles every button through its `data-ib` value (`buy:ale`, `x:`), an approach called **event delegation**: the buttons can be redrawn freely without re-attaching handlers. Buying replaces any current drink; milk clears it.

@@ ibDraw
**`ibDraw()`**: draws the panel: the barkeep's last remark, what you're drinking, and each drink with its price and effect (greyed out if you can't afford it).

@@ "const irI = innRest;"
**Waking up**: after paying for a night, the party wakes in the guest room.

Not if a dream has begun (`S.flags.vision`, [[art/0790-sister-marisol-wears-a-black-and-white.js]]): putting the party back in bed would end it.
