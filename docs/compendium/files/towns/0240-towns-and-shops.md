---
title: Shops, towns, the inn, and the command menus
summary: Every shop's stock; the list of towns; shop signs; resting at the inn (and letting Vesh slip out at night); the command menu on the world map; and mapCmd, which carries out its commands.
---
@@ ^
**`SHOPS`**: each shop's name, greeting and **stock** (a list of item, gear or spell ids). The weapon, armour, item and magic shops of Valemont come first; every later town adds its own with `Object.assign(SHOPS, …)`. The shop screen itself is in [[towns/0250-shop-screen.js]].

@@ "const TOWNS = {"
**`TOWNS`**: the list of towns by map id, with their names (later files add the rest). Other code checks it to know whether a map is a town (for zooming out, for example). The `shops` and `hello` fields date from the first versions, when a town was a single painted screen with a menu of its shops; towns have long been walk-in maps ([[towns/0320-towns-shared-interior-engine.js]]), and that screen was removed in v3.257. A save from a town opens the walk-in town. **`INN_COST`**: 80 gold a night.

@@ drawSign
**`drawSign(f, id, x, y)`**, still used: the little pictures on shop signs: a sword for weapons, a shield for armour, a potion for items, a star for magic, a fist for the dojo, a bed for the inn.

@@ innRest
**`innRest()`**: staying at an inn.

- **Paying:** you need 80 gold.
- **When to wake:** at morning or at nightfall.
- **Vesh's night:** choosing morning when Vesh is able to sneak out (`thiefNightOk`) gives a choice: **let Vesh slip out alone** (starting his night's work, [[towns/0430-day-and-night-vesh-s-night-work-the-thie.js]]) or everyone sleeps.
- **Resting:** the screen darkens (fading in over 30%, out over the last 25%), everyone is fully restored and cured, time moves on, and the game saves.

@@ renderMapMenu
**`renderMapMenu()`**: the command menu on the world map. Its header says where you are (the airship, at sea, or the place name), then:

- **Fish:** when at sea or on the pond's dock, disabled unless there's a school of fish below;
- **Full view**;
- **Aboard the airship:** explore the ship, and land (disabled with a reason if you can't);
- **Always:** Party, the homestead shortcut, the Journal, and Encounters on/off;
- **The last message** in the log.

`opt(a, label, side, hint, disabled)` builds each button.

@@ mapCmd
**`mapCmd(a)`**: carries out a command by name.

- **Everywhere:** the fish book, fishing, Party and quests.
- **Inside maps:**
  - Vesh's night actions: throw a stone, sneak, pick a lock, end the night;
  - leave;
  - Exit (tap twice; the first tap arms it);
  - camp at a save circle.
- **On the world map:**
  - land;
  - **camp** (costs a tent; not aboard a vessel);
  - switch **encounters** on or off.

Later features add their own commands at the top of `mapCmd` (see below).

Commands from later features are checked first (v3.262; each was a hook): the Homestead ledger, gliding down the Storm Isles chasm, decorating the farmhouse (`hm:`), the farm sheets (`fp:`, `fa:`, `farmsheet`), the journal and save slots, the big map, and the airship's deck.

