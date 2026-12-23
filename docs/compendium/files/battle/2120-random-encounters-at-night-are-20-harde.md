---
title: Night encounters are twenty times harder
summary: Random battles at night give the enemies 20 times their HP, and their hits do 20 times the damage.
---
Version 3.182 made night truly dangerous: a random encounter at night multiplies the enemies' HP **and** every hit on a hero by `NIGHT_ENC_MUL` (20). This is on top of the night forms, which are already twice as tough ([[battle/1080-night-monsters-twice-as-tough-with-mp-an.js]]). Experience and gold aren't multiplied. Boss fights don't go through `encounter`, so they're never affected.

@@ "'encounter',"
**Marking the battle.** When a random encounter starts, `S._nmNext` is set to 20 at night, or 1 by day. It's a note for the battle about to start.

**`nightMul()`** decides that number: 20 at night, or 10 while the party carries the lit Dawn Lantern (`lanternLit`, [[story/3170-the-dawn-lantern.js]], v3.273).

@@ nightBattleBefore
**Applying it** (`nightBattleBefore` and `nightBattleAfter`, steps before and after a battle starts). The battle reads and clears the note, keeps the multiplier in `S.battleNM` for the rest of the fight, and multiplies each enemy's maximum HP (and fills it). `f._nm` marks an enemy as done, so it can't be multiplied twice.

@@ "'hurt',"
**Every enemy hit on a hero** in such a battle is multiplied before the normal damage rules. A **confused hero hitting an ally** is marked with `S.allyHit` ([[battle/0380-status-effects-new-magic-monk-arts-and-t.js]]) and isn't multiplied.
