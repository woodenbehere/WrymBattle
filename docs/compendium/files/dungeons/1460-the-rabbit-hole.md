---
title: The Rabbit Hole
summary: A warren in the northern grassland that runs twenty levels down: hares only (every one drops a Hare Haunch), four tiers from the Shallow Burrows to the Moonlit Hollow, a Burrow Warden who slides you back down, and the Hare King at the bottom. Built exactly like the Sky Tree, upside down.
---
Version 3.116 added a second twenty-floor dungeon, a day after the Sky Tree ([[dungeons/1450-the-sky-tree.js]]), and it's built the same way, so this page describes what's different. (The climbing dungeons share their common pieces: [[dungeons/0355-the-climbing-dungeons-kit.js]].)

@@ ^
**`HOLE_AT`**: the hole on the world map. **The hares**, made by `H(o)` (like the Sky Tree's `B`), based on the Thornhare's look:

| Hare | HP | Notes |
|---|---|---|
| Burrow Hare | 2,200 | Hind Kick, Burrow Ambush |
| Jackalope | 3,000 | antler charges |
| Fang Bunny | 1,900 | a vicious Vorpal Bite |
| Moon Rabbit | 2,800 | Moonbeam on everyone; Mochi Pound can confuse |
| **Hare King** | 24,000 | Royal Kick, Thump of the Warren, Carrot Cudgel (820–960), Warren Rally |

@@ "BGS.warren ="
**Backdrops**: the earthen warren, and the moonlit hollow (dark blue with pale glowing specks).

**Four tiers**: the Shallow Burrows, Root Tunnels, Deep Warren and Moonlit Hollow, with the same strength multipliers as the Sky Tree (0.8 to 1.75). From five hares, twenty monsters are made by `climbTierMons` ([[dungeons/0355-the-climbing-dungeons-kit.js]]) (the Thornhare becomes a plain "Hare", so you get a "Root Hare" rather than a "Root Thornhare"). All give hare meat (`CUT_OF`).

@@ rhGen
**`rhGen(n)`**: level `n`, from the cave generator with its own seeds (55001 + n × 113) and a few more alcoves than the Sky Tree.

@@ makeWarrenFloor
**`makeWarrenFloor(n)`**: the same structure as `makeSkyFloor`, from the same shared pieces ([[dungeons/0355-the-climbing-dungeons-kit.js]]):

- **Stairs** link to the levels above and below.
- **The bottom:** the Hare King guarding a Grand Elixir.
- **Chests**, plus loot by tier.
- **The Burrow Warden** on level 1, who slides you down his old tunnels to the deepest fifth level you've reached.
- **Encounters:** six-hare groups.
- **Deepest level:** recorded as `warrenMax`.

@@ "climbDungeon('rh'"
Levels `rh1` to `rh20` are made on demand (`climbDungeon`).

@@ warrenArt
**`warrenArt(c)`**, over the tiles:

- **The way down** is a burrow hole;
- **the way back up** is a **sunlit tunnel**: light falling in, with a glow;
- in the **Moonlit Hollow**, some walls (a fixed pattern of tiles, `(x × 7 + y × 13) % 11`) carry glowing pale crystals;
- on **levels 6–10**, glowing mushrooms grow from the walls.

@@ "climbBossFalls("
**The Hare King's defeat** is recorded (`climbBossFalls`), and his throne hides a treasure.

@@ "const T_HOLE = 24;"
**On the world map**: a new entrance tile, stamped into the world for the real seed, with a landmark. Stepping onto it enters level 1, once until you step off (`holeLock`).
