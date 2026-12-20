---
title: Walk-in inns and drinks
summary: Version 3.184 turned each town's inn into a place to walk around, with a bar, a piano, a stage, a reception desk and a guest room with five beds, and added drinks that help in the next few battles. Townsfolk are also drawn in the 3× detailed style. Three versions later the inns were rebuilt as isometric dioramas, which replaced this file's room layout and painting; the people, drinks, bar and desk are still used.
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

@@ "dsI =>"
**`drawSprite`**: the first time a townsperson's sprite is drawn on screen in a 3× scene (small enough, and with a matching template, `tfSpecFor`), it's registered and tagged with its key (`spr.hrKey`), so the 3× path takes over from then on.

@@ "const hsc = hrScene;"
Inns count as 3× scenes, and the camera can't be zoomed out inside one (`czZoomable`).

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

@@ "sbD =>"
**Each battle start** (`startBattle`): one battle is used up and the drink is noted for this battle; after the normal start, Mead and Wine restore HP and MP. A moment later the log says how many battles are left (`setTimeout` 0.7 seconds, after the battle's own opening lines). When it runs out, it's cleared.

@@ "hiD =>"
**The effects**: damage dealt is multiplied in `hitDragon`, damage taken in `hurt`; turn speed and rewards are read by the battle loop in [[core/0830-flow.js]] through **`drinkHaste()`** and **`drinkRew()`**, which return 1 (no change) when there's no drink.

@@ "const INN_W = 26,"
### The original inn layout (replaced)

A 26 × 18 room: the bar along the top left, the piano, the stage on the left, the guest room behind a wall at the top right with five beds (`BEDX`), tables, the reception desk, plants, the fireplace and a bench by the door. **`INN_TILES`**: each piece of furniture has its own tile character (circled numbers: `①`, `③`…), all solid (`C_BLOCK`) and "bumpable" (`BUMP_EXTRA`), so walking into one does something.

**This layout, `innGrid` and `innPaint` below are no longer used**: [[towns/2180-isometric-inns.js]] replaces `makeInn`, so inns are isometric hall and room maps. The furniture tiles are still used there. See Optimizations & corrections.

@@ innPaint
**`innPaint(st)`**: painted the whole room once at 3× with the hand-drawing kit (`hdPaint`, from [[minigames/fishing/2130-hand-drawn-fishing.js]]), in the inn's own colours (`INN_STYLE`, from [[data/2140-inn-style.js]]): floorboards with staggered joints, nails and grain; walls with wainscot and stripes; windows with curtains; the bar with shelves of bottles, a mirror, kegs and stools; the piano with a candelabra; the stage with red drapes and footlights; tables with candles and mugs; the reception desk with a bell and a ledger; the guest room with beds in the party's colours; the fireplace; wall sconces; and the inn's name over the bar. A seeded random generator (`hdRand`, from the inn's name) places the wood grain, so each inn is the same every visit.

@@ "Object.assign(NPCSPR, {"
### The people of the inn

The barkeep, the desk clerk, a bard, a pianist, a dancer, patrons and a snoring drunk, as recoloured villagers. **`INN_GOSSIP`**: one piece of local gossip per town.

@@ innNpcs
**`innNpcs(town)`**: everyone's place and lines. Talking to the barkeep opens the bar; the clerk, the desk. The pianist plays only **in the evening** (18:00 to 2:00, `eve`). `g(name, lines)` makes a talker who says one of their lines at random. The isometric hall reuses this list, moving everyone to new spots.

@@ makeInn
**`makeInn(town, back)`**: the original single-room inn map; replaced by the isometric version. **`innEnter(k)`**: entering through a town's inn door, from [[towns/0300-castle-valemont-interior.js]]; it records where to come back out (the tile below the door) and builds the inn on the first visit.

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

@@ innOverlay
### Lights, fire and music (unused)

**`innOverlay()`**: drew the living parts of the painted room each frame: the party asleep in their beds while resting (with the blanket drawn back over them and floating "z"s), warm **pools of light** around every lamp and candle (brighter at night), flickering candle flames (ellipses whose height wobbles with a sine), the **hearth fire** (five tongues of flame, each two quadratic curves meeting at a swaying tip, with rising sparks), a spotlight on the stage at night, footlights, and **music notes** drifting up from the bard and the pianist.

It runs only when the room has its painting (`IM.hd`), which the isometric inns never set, so today it returns immediately. The isometric version has its own ([[towns/2180-isometric-inns.js]]).

@@ "const irI = innRest;"
**Waking up**: after paying for a night, the party wakes in the guest room.

@@ "spI =>"
The footsteps are quiet inside (`sndPick` returns the sneaking sound).

@@ "eiI =>"
Leaving an inn throws away its painting, to free the memory.
