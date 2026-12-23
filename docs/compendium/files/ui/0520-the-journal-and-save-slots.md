---
title: The journal and save slots
summary: Version 3.5's journal (statistics, the bestiary, items, fish, the farm, food, diners and notes) and three save slots. Statistics such as gold earned and items used are tracked automatically, by watching the game's own numbers change, rather than by adding counting code everywhere.
---
@@ stObj
### Tracking statistics

**`stObj()`**: the statistics record (play time, distance walked, sailed and flown, gold earned and spent, battles won, lost and fled, items got and used, gear found), each made the first time it's needed.

@@ "let trkOn = false,"
**`installTrack()`**: three pieces of the game's state are made to **report** their own changes:

- **Gold**: `S.gil` is redefined with `Object.defineProperty` as a **getter and setter** around a private variable. Every time anything in the game sets the gold, the setter compares the new amount with the old and adds the difference to **earned** or **spent**. Hundreds of places change gold; none of them has to know about the statistics.
- **Items**: `S.items` is wrapped in a **`Proxy`**, a JavaScript object that stands in for another and can intercept reading and writing its properties. Setting an item's count records the difference as **got** or **used**.
- **Gear**: `S.bag` likewise, counting gear found.

Each proxy answers `__p` with `true`, so the game can tell it's already wrapped and doesn't wrap it twice. Nothing is counted while loading a save, during a **battle simulation** (`S.sim`, which the auto-battle planner uses to try moves), or while restoring after one; `trkOn` switches the tracking off for those.

@@ "'newGame',"
A new game and loading a save both install the tracking afterwards (and switch it on once the loading is over, so loaded amounts don't count as earned).

@@ "'simRestore',"
**Battles**, after the first dragon (the tutorial doesn't count): battles fought, won and lost. An **escape** is counted by a flag: the flee code sets `S.fled` just before leaving the battle ([[core/0830-flow.js]]), and whichever of `toMap` or `toCastle` runs next counts it and clears it. (Older versions recognised the escape message's text, which would have broken if the message were ever reworded.)

@@ "const jOv = document.createElement('div');"
### The journal

**`jOv`**: the journal sheet, with tabs down the side.

@@ hm
**`hm(sec)`**: a time as "2 h 14 min". **`jRow`**: a two-column row. **`jName`**: an item's or gear's name.

@@ drawJournal
**`drawJournal()`**, by tab:

- **Stats**: time played, days, the season, homestead earnings, the time and moon, steps on foot, leagues sailed and flown (distance ÷ tile size), battles and their outcomes, monsters slain, gold on hand, earned and spent, chests opened, fish caught (kinds, and the biggest), the best Blood Moon Hunt, your rank with the thieves and their sign, and every hero's level.
- **Beasts**: the **bestiary**, sortable by most slain, name, HP, experience and more, with region and weakness also grouping it under headings; each monster you've beaten with its stats and how many; and those seen but not yet beaten.
- **Items**: items collected and used or sold, and gear collected.
- **Fish**, **Farm**, **Food** ([[diners/1220-hero-s-diners.js]]), **Diners** ([[diners/1240-journal-diners-with-read-only-reports-f.js]]) and **Notes**, each from its own part of the game.

**In parts (v3.262).** So that no function runs past 150 lines, `drawJournal` is split into named parts, each a function of its own just below it: `drawJournalStats`; `drawJournalBeasts`; `drawJournalItems`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "let jDinOpen = false;"
**`openJournal()`**: opens it (at the diners page only when asked to).

@@ SLOT_KEY
### Save slots

Each slot is its own `localStorage` entry, `ember-wyrm-save-1` to `-3`, and the slot you're playing is remembered. **`SAVE_KEY`**, which the save code writes to, is pointed at the current slot.

@@ "const svOv = document.createElement('div');"
**`svOv`**: the Save and Load sheet.

@@ slotInfo
**`slotInfo(n)`**: reads a slot's save just far enough to describe it: highest level, day, play time, gold, when it was saved and where. It uses the newest copy that can be read (`readSlot`); a slot with none gives `null` and is shown as empty.

@@ drawSaves
**`drawSaves(msg)`**: the three slots with their summaries and buttons: **Save here** (only after the first dragon), **Load** and **Clear**, or **New game** for an empty slot.

@@ useSlot
**`useSlot(n)`**: switches the current slot.

@@ "svOv.addEventListener('click', e => {"
**The buttons**, with guards against mistakes, since a lost save can't be recovered:

- **Clear** needs **three taps** on the same slot within 4 seconds of each other, with a warning after the first and second. Clearing the slot you're playing returns to the title.
- **Save here** over another slot's game needs a second tap, and drops the copies of the game that was there.
- **Load** and **New game** first save the current game, so switching slots never loses progress. **Load** goes through `loadSave`, so a damaged save falls back to its copies; if nothing can be loaded, the title screen opens.

@@ "$('svClose').onclick ="
Closing the sheet. **`openSaves()`** opens it fresh.

