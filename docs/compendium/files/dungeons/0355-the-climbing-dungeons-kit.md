---
title: The climbing dungeons' kit
summary: What the Tower of Aether, the Gloamhollow Depths, the Sky Tree, the Rabbit Hole and the Wolf Den share: registering floors, stairs, loot, encounters, the first-floor guide, the boss and the way in.
---
Five dungeons in the game are a stack of generated floors: the **Tower of Aether** (100 floors, [[towns/0400-castle-arcanum-highmere-the-isle-of-aeth.js]]), the **Gloamhollow Depths** ([[towns/0750-descend-works-from-anywhere-near-the-ch.js]]), the **Sky Tree** ([[dungeons/1450-the-sky-tree.js]]), the **Rabbit Hole** ([[dungeons/1460-the-rabbit-hole.js]]) and the **Wolf Den** ([[dungeons/1480-the-wolf-den.js]]), 20 floors each. Each was first written as a copy of the one before, about 1,600 lines in all, so a fix to one (say, to the guide's shortcut) had to be copied to the others by hand. Since v3.260 they share the pieces in this file; each dungeon still supplies its own sizes and seeds, monsters, loot, boss, words and art.

The change was checked by building all 180 floors before and after and comparing them: every grid, stair, chest, encounter table and person came out identical.

@@ ^
**`CLIMB`** lists the climbing dungeons by their id prefix (`tw`, `bw`, `sk`, `rh`, `wd`): how many floors and the function that makes one. **`climbDungeon(pre, floors, make)`** adds one. **`climbEnsure(id)`**, called from `ensureMap`, builds a floor the first time it's asked for: it splits an id like `sk7` into the prefix and the number, and if that dungeon exists, the floor isn't built yet and the number is in range, makes it. Floors are built on demand because 180 of them at start-up would be slow.

**The stairs.** `climbUp` links the way up to the floor above, arriving at that floor's way back down (`back`); `climbDown` links the way down to the floor below, arriving at its start. The positions come from the generated layouts ([[dungeons/0350-deepdelve-seeded-cave-generator.js]]), which are cached, so asking for a neighbour's layout is cheap.

**The loot.** `climbLoot(chests, r, loot, n, a, b, cap, first)`: each chest the generator placed takes an item from the loot list at position `(n × a + chest × b) mod cap`, so the contents vary from floor to floor and chest to chest without any randomness (the same every visit). `cap` limits it to the first few items, and the dungeons raise it with depth, so deeper floors reach the better things. `first`, if given, fills the first chest instead (the tower's unique gear, the Depths' Thrift Rings).

**The encounters.** `climbEnc(id)`: the twenty-floor dungeons' table of six groups of six, built from three kinds of monster (`id(0)`, `id(1)`, `id(2)`), from all of one kind to a mix.

@@ climbGuide
**The guide.** On the first floor of most climbing dungeons someone offers a shortcut: the Tower Warden, the Old Druid, the Burrow Warden, Hunter Rowan. `climbGuide` adds them. The deepest floor you've reached is kept in a flag (`o.max`, like `skyMax`); the guide works out the deepest **checkpoint** at or above it (every `step` floors, at most `cap`). Below the first checkpoint they just explain; otherwise they say where they'll send you (`says(max, top)`), and when the dialogue closes, flash the screen in the dungeon's colour and move you to that floor's start.

**The boss.** `climbBoss` stands a boss on a tile (usually the last floor's stairs) until its flag is set; talking to it starts the fight with its opening lines and party (`bossFight`, [[dungeons/0340-frostfang-peak-mountain-dungeon.js]]). `climbBossFalls` hooks the result card: when a battle with that boss is won for the first time, it sets the flag, adds a line to the card and saves.

@@ climbEntrance
**The way in.** `climbEntrance(label, tile, lock, first)` hooks the world map's update: standing on the entrance tile (on foot, not camping or sailing) takes you to the first floor. A lock flag on `S.world` stops it happening again every frame until you step off.

Since v3.262 `climbEntrance` and `climbBossFalls` don't hook `mapUpdate` and `showOver` any more: they add the entrance to **`CLIMB_ENTRANCES`** and the boss to **`CLIMB_BOSSES`**, and `mapUpdate` and `showOver` check each list (`climbEntrancesCheck`, `climbBossesOver`).

@@ climbTierMons
**The monsters.** `climbTierMons` makes, for each of the dungeon's tiers and each base monster, a stronger copy (`sk2_skowl`, "Canopy Owl"): HP × the tier's multiplier `m`, experience and gold × 1.4`m`, attacks × (0.75 + 0.3`m`) so damage grows more slowly than HP, and every palette colour tinted towards the tier's colour. The Sky Tree and the Rabbit Hole use it; the Wolf Den makes a copy per level instead, rising a little every level.
