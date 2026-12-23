---
title: Saving and loading
summary: What a save remembers, and how loading rebuilds the game from it.
---
The save system: a save is written to the browser's `localStorage` as JSON, with older copies beside it in case the newest can't be read (v3.268). Later files add save slots, export and a few steps before saving and after loading, by hooking `saveGame` and `loadGame` and changing `SAVE_KEY`. See [[game-state|The game state]] for what's in `S`.

@@ ^
`SAVE_KEY` is the name the save is stored under. It's `let` because the save-slot feature changes it to switch slots.

**The copies.** Beside each save are `-prev` (the save as it was up to ten minutes ago) and `-good` (the last one that **loaded without a problem**). If a save ever turns out to be unreadable, it's put aside as `-bad` instead of being thrown away, and it's included when you export a backup, so it could still be rescued.

@@ parseSave
**`parseSave(raw)`** gives the save's contents, or `null` if it isn't a readable save: broken JSON, an unknown format, or no proper heroes. **`readSlot(key)`** is what's in a slot: the newest copy that can be read (the slot list and the title screen use it, so a slot whose newest save is damaged isn't shown as empty).

@@ dropSlot
**`dropSlot(key)`** empties a slot with all its copies, so a cleared game can't come back. **`keepStorage()`** asks the browser once (`navigator.storage.persist`) not to clear the game's data when the phone runs low on space. Chrome decides quietly; Firefox asks you.

@@ writeSave
### writeSave: putting a save in storage

1. The first time a slot is written to in this session, what's there is checked: if it can't be read, it's put aside as `-bad` first.
2. If this is a **different game** from the one the slot held (`saveFresh`: a new game, or "Save here" over another slot), the old copies are removed, so one game can never fall back to another's.
3. Otherwise, if ten minutes have passed, the save about to be replaced becomes `-prev`.
4. The save is written. If storage is **full**, the copies are removed to make room and it tries again; if that fails too, you're told once.

@@ loadSave
### loadSave: loading, with something to fall back on

What **Continue** and **Load** call. It takes the save and its copies as they are now, then tries them in order until one loads, with saving switched off meanwhile so a half-finished load can't be written over anything.

- If the newest loads, it becomes the known good copy.
- If a **copy** had to be used, the unreadable save is put aside as `-bad`, the copy becomes the save, and `saveNote` holds the message telling you which moment the game went back to.
- If **none** loads, the game in memory may be half built, so it's marked `cleared`, which stops `saveGame` from ever writing it. The title screen stays open.

@@ saveGame
**`saveGame()`** quietly does nothing until the first dragon is beaten (`S.wyrmDone`), after the game has been wiped, or in the middle of a battle or a transition. Those moments can't be restored cleanly, so the previous save stands.

It then builds `d`, the save, picking out only what needs remembering:

- each hero's key, level, experience, HP and MP, knocked-out state, row, limit gauge, skills, equipment and ailments; stats like strength aren't saved, because they're worked out again from level and equipment;
- items, the bag, gold, the world map position and whether encounters are on;
- which walk-in map (town, castle, dungeon…) the party is in, if any, with the position inside; (older saves may name a `town` instead, which opens that walk-in town);
- quests, kills, the last save circle used, every flag, the auto-battle settings and the battle mode.

`v: 1` is the save format's version; `at` is when it was saved. `writeSave` puts it in storage. It also refuses while a game is being loaded (`saveHold`). Any failure is logged (site 2) rather than interrupting play.

@@ loadGame
**`loadGame()`** reads the save and gives up (returning `false`) if there isn't one or its format is unknown. It reads the save itself, or the copy `loadSave` has asked for (`saveFrom`). It starts a fresh game without the opening battle (`newGame(true)`). If the save is from after the island rose or the port was built, the world map is rebuilt with those changes first.

Then it copies the saved values back: gold (`| 0` makes sure it's a whole number), items, the bag, auto settings and the battle mode.

@@ loadGame / for (const sv of d.heroes)
For each saved hero it finds the matching hero by key, copies the saved fields over, fills in missing equipment slots, and calls `recalc` to work the stats out again. HP and MP are capped at the new maximums, in case a balance change lowered them.

@@ loadGame / if (d.world && d.flags
**Putting the party back on the map.** On a ship or boat, the saved spot is used as it is. On foot, the saved spot is checked: the map may have changed since the save, so it searches outward ring by ring, up to six tiles (`TS` is a tile's size in pixels), in eight directions, for the nearest walkable spot.

@@ loadGame / S.world.enc =
The rest of the state is restored: encounters on or off, the last save circle, quests, kills and flags. If the boat was left at the port, it's put back at the dock. Stats are recalculated once more now that flags are in place (some equipment depends on them), the party panel is rebuilt, and the game goes to the world map, then into the saved town or walk-in map if there was one.

Any error during loading returns `false`. It's logged only when `loadSave` is doing the loading: the page also calls `loadGame` once while it starts, and that can fail harmlessly because later files haven't run yet.
