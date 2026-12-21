---
title: The Item, Skills, Equip and Status screens
summary: Version 3.15's hero screens in the classic layout: using items and casting field spells (with who to use them on and why you can't), equipping with a preview of every stat change, and the status page showing base stats and what conditions add or take away.
---
@@ ^
**`sOv`**: one sheet for all four screens. **`FS`**: which screen, the selected item or skill, a spell or item waiting for a target (`pend`), a message, the equip slot, equip or remove mode, and the item tab. **`curHero()`**: the hero being shown.

@@ GEAR_FLAVOR
**`GEAR_FLAVOR`**: hand-written descriptions for the special pieces of gear.

@@ gearKind
**`gearKind(it)`**: what kind of thing an item is, from words in its name (a "Mythril Sword" is a sword, an "Elven Bandana" a headband), or from its slot if no word matches. A list of pairs searched with `find` is an easy way to write a lookup by partial match, where the order matters ("gauche" before "dagger"…).

@@ gearDesc
**`gearDesc(id)`**: a description for **any** item, written from its numbers: the hand-written one or a sentence made from its kind ("A katana that hits harder the higher its power."), its stats ("Attack +4 · Speed +1"), its special effects, and who can wear it ("anyone" if all five can).

@@ fsBox
**`fsBox`**, **`fsHeroBox`** and **`fsTop`**: the screens' framed boxes, the hero box (portrait, name, level, HP, MP, with ◀ ▶ to change hero), and the title bar with its tabs.

@@ fsTargets
**`fsTargets()`**: for an item or spell waiting for a target, buttons for each hero it could be used on, with their state.

@@ itemSort
**`itemSort()`**: how items are arranged (by type, name or count).

@@ tentWhy
### Why you can't

A good menu says **why** something is greyed out. These return the reason, or nothing if it can be used:

- **`tentWhy()`**: tents work on the world map (not while camping or sailing) or at a dungeon's save circle.
- **`itemNeed(id)`**: battle-only items say so; healing items say "No one needs it" when everyone's full.
- **`skWhy(h, id)`**: battle only, knocked out or stone, not enough MP, Exit only works indoors, Warp's own reasons, no one needs it.

@@ eqPreview
**`eqPreview(h, slot, id)`**: what the hero's stats **would be** with an item: it equips it for a moment, recalculates, reads the stats, puts the old item back and recalculates again, restoring HP and MP (which recalculating can clamp). Trying the change for real and undoing it is simpler and more reliable than working out every stat rule a second time.

@@ drawFfs
**`drawFfs()`**, by screen:

- **Item**: two tabs, items to **use** and **gear** in the bag, and **Arrange** (cycling type, name, count). Each item with its count and description, greyed with its reason if it can't be used now. Select it to see more; select it again to use it; then pick who.
- **Skills**: the hero's skills with MP cost and description, greyed with the reason; select, then select again to cast, then pick who.
- **Equip**: the slots with what's in them. **Equip** mode: pick a slot, see every item that fits, pick one to see a **preview** of every stat (current → new, green up, red down), pick it again to put it on. **Remove** mode: tap a slot to take it off. **Empty** takes everything off; **Optimum** equips the best gear (the same scoring as [[ui/0260-party-screen.js]]).
- **Status**: the hero box with experience and what's needed for the next level, then two columns of stats. Each shows its **base value** with the change from conditions beside it (green `+3`, red `−2`), since the hero's `mods` record what buffs and debuffs added. A note explains it, and mentions **Well Fed** (+10% to five stats after a good meal). Then the equipment.

**In parts (v3.262).** So that no function runs past 150 lines, `drawFfs` is split into named parts, each a function of its own just below it: `drawFfsItem`; `drawFfsMagic`; `drawFfsEquip`; `drawFfsStatus`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ ffsOpen
**`ffsOpen(mode)`**: opens a screen fresh. **`ffsBack()`**: back to the party menu.

@@ "sOv.addEventListener('click', e => {"
**Every click**, by the button's data: tabs (including Arrange, Empty and Optimum), changing hero (wrapping round), selecting and using items, selecting and casting skills, choosing a target (which uses it and shows what happened), choosing a slot or removing from it, and choosing and equipping an item.

@@ startUse
**`startUse(id)`**: a tent closes the menu and camps; an item for the whole party is used at once; anything else waits for a target.

@@ startCast
**`startCast(h, id)`**: **Warp** closes the menu and opens its map; **Exit** needs a second press within 3 seconds (it's easy to cast by accident and leaves the dungeon); spells for everyone, and Phoenix, are cast at once; anything else waits for a target.

@@ "addEventListener('keydown', e => {"
Escape goes back to the party menu.
