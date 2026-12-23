---
title: The party, items, and starting a new game
summary: The five heroes' base stats and skills, the original items, the battle rows, the Limit Breaks, and newGame, which builds the whole game state from nothing.
shots: battle_wyrm
---
This file defines **who the heroes are** and creates a **new game**. It's one of the oldest in the game, and `newGame` is the best single place to see what the game state `S` holds (see [[game-state|The game state]]).

@@ ^
**`CL`: the five classes**, keyed by role (the keys `fighter`, `thief`, `white`, `black`, `summoner` are used everywhere in the code, while the names are only for display):

| Key | Name | Class | HP | MP | Spd | Str | Mag |
|---|---|---|---|---|---|---|---|
| `fighter` | Garrick | Fighter | 1480 | 0 | 9 | 64 | 8 |
| `thief` | Vesh | Thief | 1040 | 0 | 15 | 40 | 10 |
| `white` | Ilse | Cleric | 880 | 200 | 8 | 18 | 56 |
| `black` | Morrow | Sorcerer | 790 | 130 | 8 | 16 | 72 |
| `summoner` | Senna | Summoner | 840 | 230 | 7 | 20 | 64 |

These are values at level 10, where the game starts. Garrick also takes only 80% of physical damage (`phys: 0.8`, his armour training). `spLabel` is what their skill menu is called (Arts, Tricks, White Magic…), and `skills` what they know at the start.

@@ "const ITEMS = {"
**`ITEMS`**: the first six items, each with a name, a target type (`t`: an ally, MP, a fallen hero, or camping) and a description. Later files add more.

**Rows.** `ORDER` fixes the heroes' order on screen; `ROW0` puts Garrick and Vesh in front, the three mages behind. `homeX(h)` is a hero's place across the screen: 192 in the front row, 216 in the back, staggered 8 pixels for every other hero so they don't stand in a straight line.

**`LB`**: each hero's Limit Break name and description (see [[doLimit]]).

@@ "let S = null,"
**`S`**, the whole game state, starts empty. The comment `/** @type {GameState} */` tells the editor (and the type checker) that `S` has the shape described in `src/types/game.d.ts`.

@@ newGame
**`newGame(noBattle)`** notes that the next save starts a different game (`saveFresh`, unless it's being called to load one), then builds a fresh `S`, keeping the battle mode and auto-battle settings from the previous game if there was one.

- **Items**: 4 potions, 2 Mana Tonics, 2 Life Feathers, 3 tents, 2 antidotes and a Stonebalm; every other item is listed at 0, so adding one is just `++` (code that adds items from elsewhere still counts from 0 if an entry is missing).
- **Heroes**: each a copy of its class (spread syntax), with current and maximum HP/MP, its gauge partly full at random (Vesh's nearly full, so the thief acts first, true to form), every status off, in its starting row.
- **The world**: the party starts at `WORLD.start`, with a danger counter of 16 steps, encounters on.

Then:

- If a previous game had raised the island or the port, the world is **rebuilt** in its original state.
- Each hero is initialised at level 10 with starting gear (`initHero`).
- 300 gold, an empty bag, no flags, no quests.

**The game opens with a battle**: the dragon is created, and unless `noBattle`, the opening fight against the Ember Wyrm starts at once. (The title screen and opening chronicle call `newGame(true)`.)
