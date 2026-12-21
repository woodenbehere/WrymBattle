---
title: The party screen
summary: The original party screen: each hero's level, experience and stats, their skills, their equipment slots, choosing gear from the bag with a comparison, and an Optimize button that equips the best gear for each slot.
---
@@ ^
**`partyKey`**: whose page is showing; **`pickSlot`**: the slot being chosen for.

@@ gearScore
**`gearScore(it, h)`**: how good a piece of gear is **for this hero**, as one number: attack and strength count heavily for fighters and little for mages, magic the other way round, defence for everyone, magic defence more for mages, and speed most of all per point (since speed points are few and decide turn order). These weights are what **Optimize** uses.

@@ equipItem
**`equipItem(h, slot, id)`**: equips from the bag (only if there's one), puts the old item back in the bag, and recalculates the hero's stats.

@@ openParty
**`openParty()`**: opens the sheet.

@@ drawParty
**`drawParty()`**:

- **Tabs**, one per hero, with their level.
- **Stats**: level, experience and how much to the next level (`expAt(lv + 1) − exp`), HP and MP, strength, attack (strength plus weapon), magic, speed, defence, magic defence, then the hero's skills.
- **Equipment**: one button per slot with what's in it; a slot is disabled if no gear in the game could ever go in it for this hero.
- **Choosing**: for the chosen slot, every spare item in the bag that fits and the hero can use, each with its stats (`gearLine`) and the **difference** from what's equipped (`diffFor`, green and red), and a Remove button.
- Then the field-actions area (`drawField`).

@@ "$('partyTabs').onclick ="
**Clicks**: a tab changes hero; a slot opens or closes its choice; an item equips it and saves.

@@ "$('pOpt').onclick ="
**Optimize**: `optimizeGear(h)` (just after `gearScore`): for each slot, the item in the bag with the highest `gearScore`, if it beats what's on. The Equip screen's Optimum tab ([[ui/0680-item-magic-equip-and-status-screens-in-t.js]]) calls the same function.
