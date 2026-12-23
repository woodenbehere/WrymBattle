---
title: The Dawn Lantern
summary: A late-game quest in four parts, for a party whose five heroes all hold their new classes. Its reward halves the extra strength of random battles at night.
shots: battle_beaconkeeper battle_hollownight
---
@@ ^
**The quest in one paragraph.** When the last hero is promoted, a raven brings King Nocturne's letter. He gives the party an unlit lantern that needs three embers: **courage** (five night battles in a row), **mercy** (forty of the dead under one Blood Moon) and **patience** (the summit beacon under a full moon, and its keeper). With all three, the beacon calls the **Hollow Night** ([[battle/3180-the-hollow-night.js]]). Beaten, the lantern needs Sister Marisol's blessing, and then it's theirs.

**One record.** Everything is in `S.flags.lantern`, so it's saved with the game: `st` is the stage (1 to 4), each ember is a yes or no, and there's a count for the two that need counting. No other file sets any of it.

@@ "const lan = ()"
**Asking where things stand.** `lanternOpen` is true when every hero is `promoted` (Vesh's Ninja counts). `lanternLit` is the question [[battle/2120-random-encounters-at-night-are-20-harde.js]] asks. It's a `function` rather than a `const` on purpose: a file that loads earlier uses it, and only function declarations exist before their line is reached ([[code-layout]]).

**Whose moon is it?** The calendar changes at midnight but the moon in the sky doesn't. `nightDay()` gives the day an evening began on, so a full moon still counts at two in the morning.

`lanternGoal` is the next thing to do in a few words, for the tracker; `lanternTests` is one line for each ember, for the quest book.

@@ "every("
**The letter** is checked for every 1.2 seconds rather than at the moment of a promotion, since the four promotions and the Ninja's scroll happen in five different places. It waits until you're walking on the world map with nothing else open. Making the record is what stops it coming twice.

@@ nocturneTalk
**King Nocturne**: what he says depends on the stage, and the first talk hands over the lantern. He's added to Gloamhollow's people with `when`, so he isn't in town before the letter.

@@ "for (const [id, cold] of ["
**The beacon** is two small monster-style pictures, cold and burning. Both stand on the same tile of the Frozen Summit, and `when` shows one or the other. `beaconTalk` works out what touching it does: a bit of history before the quest, the wait for the moon, the Keeper, or the question that calls the Hollow Night.

@@ lanTesting
**Counting.** `lanTesting(k)` asks whether an ember is still being earned.

**Courage.** When a battle starts, `S.lanFight` notes whether it counts: a random battle, on foot, at night, on the main island. `showOver` then adds to the run or ends it. Running away never reaches `showOver`, so if the party is back on the map with the note still set, they ran. Resting (`toMorning`, `toNightfall`) and `enterInterior` end the run as well.

**Mercy.** Every zombie, ghoul and knight beaten under a Blood Moon adds one, kept with the number of that Blood Moon: a new moon starts from nothing.

A battle in the ship's simulator (`S.sim`) never counts for anything.

@@ "const sister = CHAPEL_DAY[0],"
**The blessing**: Sister Marisol's usual talk is wrapped, and only at the third stage does she say something else. She's in the chapel by day.

@@ "'trackedQuests',"
**Showing it**: a line on the quest tracker, an entry in the quest book with each ember's progress, and, once it's theirs, a **Lantern** command on the world map that closes and opens the shutters (`off`).

@@ "'drawBlood',"
**Its light at night**: a warm circle round the party, drawn after the night's darkness and added to it (`lighter`), flickering with two sine waves multiplied together. See [[light-weather-seasons]].
