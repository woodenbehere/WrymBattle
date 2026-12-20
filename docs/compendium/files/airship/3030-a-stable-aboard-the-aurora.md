---
title: A stable aboard the Aurora
summary: Version 3.250 adds a stable below deck: ride your horse aboard and it flies with you; brush it, rename it or send it home; and it's never in two places at once.
---
@@ ^
**Adding the stable.** The lower deck grows to 23 rows, gains a "Stable" area, and its `build` is **wrapped**: the original layout is made, then the stable is carved in: floor, a stall of straw (`ȿ`), stall rails (`Ⱦ`), a trough, hay, buckets and tack. The gangway gets a door into it, and an isometric room is added to `BELOW_ROOMS`.

@@ "'belowDeco',"
**Straw** is scattered over the stall's floor in the isometric drawing.

@@ "const shipHorse = () =>"
**`shipHorse()`**: your horse, if it's aboard (`H.ship`). **`SHIP_HORSE`**: the horse as a person on the lower deck, standing in the stall.

**Getters.** Two properties are defined with `Object.defineProperty` and a `get` function, so they're worked out each time they're read:

- **The horse's sprite** follows its coat colour. The expression `horseSpr(…), H.coat` uses the **comma operator**: `horseSpr` is called only to make sure that coat's sprite has been created, and the value is the coat after the comma.
- **The lower deck's people** include the horse only while it's aboard. The map's `npcs` stays an ordinary-looking list, but changes with the story.

@@ shipHorseRefresh
`shipHorseRefresh()` re-reads the people list on the map you're on, after the horse moves.

@@ shipHorseMenu
**Talking to the horse**:

- **brush it** (once a day, +1 bond, up to 10);
- **send it home** to the homestead (Deckhand Tobb promises to drop it off);
- **rename** it.

@@ "// #region the stable's fixtures aboard, and the empty stall"
**Fixtures** for the stable's tiles (trough, hay, buckets, saddle), drawn in isometric, and an **empty** stall drawn when the horse isn't aboard.

@@ "'farmNpcs',"
**One horse, one place.** While aboard, the horse is removed from the homestead's paddock and stable (both through getters again), and the stable's greeting says it's away on the Aurora.

@@ "let was = null;"
**Boarding and landing.** The game's `update` is wrapped (directly, not through `hook`) to watch whether you're aboard the airship:

- **Boarding:** if you board while **riding**, the horse goes aboard: "clatters up the ramp".
- **Landing:** when you land on the world map with the horse aboard, it comes down with you and you're riding again.

@@ "C_BLOCK.add('Ⱦ');"
The stall rails block walking (an earlier list had a look-alike letter by mistake). The file ends with an empty "v3.251" section.
