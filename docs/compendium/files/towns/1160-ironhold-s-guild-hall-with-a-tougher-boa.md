---
title: Ironhold's guild hall
summary: Version 3.62 opened a second Adventurers' Guild in Ironhold with its own board of nine harder bounties, sharing the original guild's rooms, screens and rank.
shots: map_ironguild map_ironhold
---
@@ ^
**Nine bounties for the Ironhold board** (`board: 'iron'`), added to the same `QUESTS` list as the main guild's ([[towns/0330-adventurers-guild-quests.js]]): each names a monster kind to defeat, how many, the guild **rank** needed (0 to 3), and the reward (gold, experience, items or gear). They run from Deep Crawlers in the mine to the Dusk Lions that only hunt at night.

@@ "const gBoard = () =>"
**`gBoard()`**: which board you're standing at: `iron` inside Ironhold's hall, otherwise `main`. The guild screen shows every bounty, but you can only **accept** one at its own board (the Accept button is disabled otherwise), and Ironhold's are labelled.

@@ "MAPS.ironguild = {"
**The hall**: reuses the main guild's room layout (`MAPS.guild.build.call(this)`: calling another map's `build` with this map as `this`, so it uses this map's size) in Ironhold's stone palette. A dwarf elder runs the board (with a short introduction before the guild screen opens), and three dwarves have tips, including that bounties from either board count towards your rank.

@@ "const b0 = MAPS.ironhold.build;"
**In town**: Ironhold's `build` gains a 5 × 3 guild building with its sign, if it isn't already there; its door leads into the hall, and Bryn, who stood where the building now is, moves four tiles west.
