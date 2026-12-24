---
title: Fishing difficulty
summary: Easy, Medium or Hard in Options › Gameplay. Harder fish fight longer and dodge the ring, but treasure turns up more often and is worth more, with a second chest and bonus items on Hard.
---
Version 3.231 added a difficulty setting for the catch game ([[minigames/fishing/2760-stardew-style-fishing.js]]), with a trade-off: harder fishing pays better in treasure.

@@ ^
**`FDIFF`**: each level's settings:

| | Easy | Medium | Hard |
|---|---|---|---|
| fish difficulty × | 0.7 | 1 | 1.4 |
| ring size × | 1.25 | 1 | 0.8 |
| how fast the meter slips × | 0.75 | 1 | 1.35 |
| chance of a chest | 10% | 20% | 40% |
| when it appears (s) | 2–4 | 1–3 | 0.6–2 |
| treasure gold × | 0.6 | 1 | 2 |

`fdK()` is the chosen level (Medium if none), and `fdC()` its settings.

@@ "'mgInit',"
**Starting a fight**: the fish's difficulty (capped at 1.5) and the ring's size (capped at 60% of the bar) are scaled, the slip is noted, and the chest is re-rolled with this level's chance and timing. On Hard, 35% of fights with a chest get a **second chest** 4 to 7 seconds after the first.

@@ "'mgUpdate',"
**Each frame**: whenever the meter fell this frame, the fall is scaled by the slip (so on Easy you lose less, on Hard more). Once the first chest has been grabbed, the second one (if any) takes its place.

@@ "'v3.231: richer chests the harder you fish: scale the…',"
**Richer chests.** When a chest is grabbed this frame, the gold it gave is scaled by the level (and the difference added or taken away), and on Hard a bonus potion or elixir is "wedged in the lid". The chest's message is rewritten to say so (replacing the plain message in the log rather than repeating it). What it held, in a few words (`fishLoot`), then goes to the message line, the catch card and the trip's summary.

@@ fishingOptions
**The switch** in Options › Gameplay (`fishingOptions`, which `drawOptions` calls): a row with the three levels and the chosen level's description, placed just above the backup section (or at the end). A click on it saves the choice and redraws the options.

