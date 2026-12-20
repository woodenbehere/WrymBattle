---
title: Day and night, and Vesh's night work
summary: Version 3.0 added a clock: days, dusk and night drawn over the world; and with them Vesh's secret life. While the party sleeps he sneaks out alone, picks locks, robs sleeping houses, dodges the guards' lanterns, fences the loot and climbs the ranks of four thieves' guilds to become a Ninja.
shots: night-farm map_village
---
@@ ^
**The clock.** `S.flags.clock` is minutes since midnight (starting at 8:00). **Night** is 20:00 to 5:00; dusk and dawn are the two hours either side. `clockText()` writes "Dusk 18:40". **`toMorning()`** jumps to 6:00 (the next day if it's already past 6). `OUTDOOR` lists outdoor maps (night darkens them more); `THIEF_TOWNS`, where Vesh can work.

(The Blood Moon counts its night as 18:00–7:00, a little wider than `isNight`; see [[world/0450-the-blood-moon.js]].)

@@ tickClock
**`tickClock(dt)`**: time passes at **4 game minutes per real second** (a full day takes 6 minutes), slowed to 1.5 while Vesh is out alone, so his night lasts. The weather advances with it, the day counter rolls over at midnight, and the clock in the menu updates. If dawn arrives while Vesh is still out, he hurries back. Many files add to this function as a [[hooks-and-layers|layer]].

@@ "const wxName = () =>"
`wxName()` names the weather (snow and blizzards in winter). **`nightAmt()`**: how dark it is, from 0 to 1: full at night, fading in over dusk (18:00 to 20:00) and out over dawn (5:00 to 7:00), so evenings darken gradually.

@@ drawNight
**`drawNight()`**: a dark blue wash over the screen (red under a Blood Moon), strongest on the world map and outdoor maps, lighter in castles and houses, absent in other interiors. Then, on walk-in maps, **warm light**:

- **Guards** carry a lantern, a radial glow around them;
- **the guild's trapdoor** twinkles now and then;
- **Vesh**, out alone, has a faint glow so you can see him.

@@ askChoice
**`askChoice(text, options)`**: a question with buttons, returning a **Promise** that resolves with the chosen index. Code can simply `await askChoice(…)` and carry on with the answer, as used all over the game.

@@ "const thief = () =>"
### Vesh alone at night

`thief()` is Vesh. **`thiefNightOk()`**: in a thief town, Vesh standing, and it's evening or night.

@@ startSolo
**`startSolo()`**: from the inn, when you let Vesh slip out:

- **Setting off:** everyone is restored (they're asleep), the night is counted (`nightNo`), Vesh steps out of the inn's door at 23:00, and the screen fades.
- **The rules:** houses are locked, their owners asleep, and guards walk the streets.

`S.flags.solo` marks the mode: only Vesh is shown and other menus change.

@@ endSolo
**`endSolo(msg)`**: back to the inn at dawn, morning, and saved. **`caughtByGuard()`**: "Halt! Thief!" Vesh drops everything he stole tonight and runs.

@@ soloTick
**`soloTick(dt)`**, each frame:

- **Guards:** getting within 2.3 tiles of a guard means being caught (1.25 if **sneaking**; 30% further if the watch is on **alert**).
- **Sleepers:** moving within 3.4 tiles of one raises their **wake** level, much less when sneaking, more in the bright houses of Highmere (`light`), more the closer you are; standing still lets it fall. At 1 they wake: "THIEF!" Vesh dives out of the window, the house is **barred** for the rest of this night, and the watch goes on alert.

@@ noiseBurst
`noiseBurst(v)`: a sudden noise (opening a chest, bumping a bed) wakes sleepers a bit.

@@ renderSoloMenu
**The night menu**: Sneak (once Silk has taught it), Throw stone, Party, Journal, Return to bed, and how much loot you carry. While picking a lock: Pick and Give up.

@@ tryHouse
### Picking locks

**`tryHouse(dk)`**: a house door opens a lockpicking attempt (unless barred tonight): 2 pins, or 3 in Highmere.

@@ lockZone
**The lock is a timing game.** A marker sweeps back and forth along a bar (`lockTick`, bouncing at the ends). A **gold zone** sits somewhere along it, wider with better picks (16% of the bar, +5% per pick upgrade).

@@ lockTap
**`lockTap()`**:

- **In the zone:** the pin is set; the next pin has a new zone and the marker sweeps 25% faster.
- **All pins set:** "Click", and you're inside.
- **A miss:** too loud. Three misses and the pick **breaks**: the door won't open tonight.

@@ drawLock
**`drawLock()`** draws it: a dark panel, the bar, the gold zone, the white marker, red marks for misses, and the hint (with your controller's button if you're using one).

@@ "const LOOT = ["
### Inside a sleeping house

**`LOOT`**: things to pocket and what the fence pays (candlesticks, rings, pocket watches…). **`QUEST_SPOT`**: three particular houses that hold guild quest items.

@@ makeHouse
**`makeHouse(id)`**: houses are **generated** from their id (`h_town_5_13`: the town and the door's tile). A hash of the door position decides, the same every time:

- one or two sleepers, and who they are;
- 2 or 3 chests;
- what's in them.

A house refills **three days** after it was robbed (its opened chests are forgotten). If a guild quest needs an item from this house, a quest chest appears.

@@ openLootChest
**`openLootChest`**: pocket the item (which one also depends on the day; worth 50% more in Highmere and Ironhold) or the quest item. It makes a little noise.

@@ "SHOPS.tguild = {"
### The thieves' guilds

**Rook's lessons** (a shop of tomes): Backstab, Pickpocket, Shuriken and Shadowbind, each needing a thief rank. The **Ninjutsu** (Katon, Suiton, Raiton: fire, water and lightning on all enemies) come with becoming a Ninja, as does the **Kotetsu** blade.

@@ "const RANK_NAME = ["
**Ranks**: Recruit, Footpad, Cutpurse, Shadow, Ninja (`S.flags.tq`). The guild's **trapdoor** is drawn as a "monster" sprite.

@@ fenceTalk
**Nim the Fence** buys everything in your loot bag at once, "no questions asked", and counts how many pieces you've fenced.

@@ becomeNinja
**`becomeNinja()`**: the Ninjutsu, the Kotetsu, and Vesh's class becomes Ninja.

@@ "const GUILD_MASTERS = {"
**The guild masters**, one per town, each a step up the ranks:

1. **Silk** (Valemont) teaches sneaking, then makes you a Footpad once you've fenced three pieces.
2. **Old Mags** (Thornwick) wants the mayor's ledger.
3. **Grubb Ironfingers** (Ironhold) wants a silver hammer.
4. The master of **Highmere**, a moonlit scroll, and then the path of the Ninja.

Each refuses you until you've earned the previous rank, and upgrades your picks.

@@ makeThiefGuild
**`makeThiefGuild(town, hatch)`**: one function builds every guild's cellar: the master, the fence, Rook, a few thieves, shelves of "borrowed" goods, and the way back up. Entering one marks it as found.

@@ "const GUILD_HATCH = {"
**Each town at night** has its own people list (`night`): **guards** who wander set streets (and say nothing; you just shouldn't be near them) and the **trapdoor** into the guild.

@@ doHero4
### Thief skills in battle

**`doHero4`**:

- **Backstab**: Vesh leaps behind the enemy (an arc) and strikes at 2.6×, always a critical hit. The critical is forced in an unusual way: `Math.random` is **temporarily replaced** with a function returning 0, so `strike`'s "random below 10%" check always passes (and its damage roll comes out at the lowest). See Optimizations & corrections.
- **Pickpocket**: a light hit, a sure steal, and a purse of gold that grows with rank.
- **Shuriken**: a star flies to every enemy, then a strike on each.
- **Shadowbind**: the enemy's shadow is pinned (a dark ellipse closing in), a strike, and its turn gauge is reset.
- **The Ninjutsu**: fire, a wave and lightning on all enemies.
