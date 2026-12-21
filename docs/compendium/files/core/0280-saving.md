---
title: Saving and loading
summary: What a save remembers, and how loading rebuilds the game from it.
---
The original save system: one save, written to the browser's `localStorage` as JSON. Later files add save slots, backups, export and protection against phones wiping data, by hooking these two functions and changing `SAVE_KEY`. See [[game-state|The game state]] for what's in `S`.

@@ ^
`SAVE_KEY` is the name the save is stored under. It's `let` because the save-slot feature changes it to switch slots.

@@ saveGame
**`saveGame()`** quietly does nothing until the first dragon is beaten (`S.wyrmDone`), after the game has been wiped, or in the middle of a battle or a transition. Those moments can't be restored cleanly, so the previous save stands.

It then builds `d`, the save, picking out only what needs remembering:

- each hero's key, level, experience, HP and MP, knocked-out state, row, limit gauge, skills, equipment and ailments; stats like strength aren't saved, because they're worked out again from level and equipment;
- items, the bag, gold, the world map position and whether encounters are on;
- which walk-in map (town, castle, dungeon…) the party is in, if any, with the position inside; (older saves may name a `town` instead, which opens that walk-in town);
- quests, kills, the last save circle used, every flag, the auto-battle settings and the battle mode.

`v: 1` is the save format's version; `at` is when it was saved. Any failure is logged (site 2) rather than interrupting play.

@@ loadGame
**`loadGame()`** reads the save and gives up (returning `false`) if there isn't one or its format is unknown. It starts a fresh game without the opening battle (`newGame(true)`). If the save is from after the island rose or the port was built, the world map is rebuilt with those changes first.

Then it copies the saved values back: gold (`| 0` makes sure it's a whole number), items, the bag, auto settings and the battle mode.

@@ loadGame / for (const sv of d.heroes)
For each saved hero it finds the matching hero by key, copies the saved fields over, fills in missing equipment slots, and calls `recalc` to work the stats out again. HP and MP are capped at the new maximums, in case a balance change lowered them.

@@ loadGame / if (d.world && d.flags
**Putting the party back on the map.** On a ship or boat, the saved spot is used as it is. On foot, the saved spot is checked: the map may have changed since the save, so it searches outward ring by ring, up to six tiles (`TS` is a tile's size in pixels), in eight directions, for the nearest walkable spot.

@@ loadGame / S.world.enc =
The rest of the state is restored: encounters on or off, the last save circle, quests, kills and flags. If the boat was left at the port, it's put back at the dock. Stats are recalculated once more now that flags are in place (some equipment depends on them), the party panel is rebuilt, and the game goes to the world map, then into the saved town or walk-in map if there was one.

Any error during loading is treated as "no save" and the title screen offers a new game.
