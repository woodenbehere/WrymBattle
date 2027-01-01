---
title: The Games page in the journal
summary: A log of every game played (chess, volleyball, poker, archery, daggers, fishing, busking and Vesh's nights out), and a journal page with records, streaks, bests and little charts drawn on canvases.
shots: journal
---
Version 3.228 added a **Games** tab to the journal: how many games you've played, your win rate, the gold you've won, your favourite game, a chart of games per week, a section for each game, and personal bests. To have something to show, the game first starts **logging** every game as it ends, by hooking each mini-game's finishing function.

@@ ^
**The log.** `glog()` returns `S.flags.glog`, one list per game, creating any that are missing: `chess`, `vb` (volleyball), `poker`, `arch` (archery), `dag` (daggers), `fish`, `busk` and `thief`. **`gLog(k, o)`** adds an entry to list `k`, stamped with the day (`d`), and keeps only the latest 300 per game so saves don't grow for ever.

Entries use short keys to keep saves small: `r` is the result (`'w'`, `'l'`, or `'d'` for a draw), and each game adds its own.

@@ "'chFinish',"
**Listening in.** Each hook logs the game's result and then lets the original finish as usual, inside `try` so logging can never break a game:

- **Chess** (`chFinish`): the result, the number of full moves (half-moves ÷ 2, rounded up) and Bobby's strength.

Games with Bobby also go into `CHP.log`, which every slot and the title screen share (v3.286), with a note if there was help or you had Black. The streaks and the trophies are worked out from it.

@@ "let vb = null;"
- **Volleyball** doesn't have a single finishing function, so a watcher checks `S.flags.vball` (its win and loss counts) every 0.4 s (`every(400, …)`). The first check just remembers the counts; when they change, a game ended: a win if the win count went up, with the final score from the volleyball game's state.

@@ "'pkLeave',"
- **Poker** (`pkLeave`): the night's gain or loss against the 1,000 buy-in, and hands played.
- **Archery** (`arFinish`): the score.
- **Daggers** (`dgFinish`): the mode (practice or duel), your score and your opponent's, the town, and for duels whether you won.
- **Fishing** (`landFish` and `fishLose`): landed or lost, the species, its size in cm, whether it was a perfect catch, and whether it was in a pond.
- **Vesh's nights out**: being caught by a guard (`caughtByGuard`) notes the loot he had; when his night ends (`endSolo`), the night is logged as a clean getaway or caught, with how many pieces of loot and their value, and the town.

@@ gStreak
**Building the page.** `gStreak(L)` finds the current and best winning streaks in a list: walking forward, a run grows with each win and resets on anything else; counting back from the end gives the current streak. `gPct` gives a percentage, or a dash when there's nothing to divide by.

`gChart(type, data, o)` doesn't draw anything yet: it writes an empty `<canvas>` with the chart's type and data stored as JSON in a `data-ch` attribute. The page is built as one HTML string, and the charts are drawn into their canvases once it's on screen (`gDraw`).

@@ gamesJournal
**`gamesJournal()`** builds the page. It gathers each game's records (from their own flags, from `CHP.rec` for chess, and from the log), then the **overview**: games played in total, the win rate over games that can be won or lost (chess, volleyball and dagger duels), gold won at games (poker winnings, busking tips and loot from clean getaways), and the favourite game (most played).

**In parts (v3.262).** So that no function runs past 150 lines, `gamesJournal` is split into named parts, each a function of its own just below it: `gamesJournalDaggers`; `gamesJournalVolleyball`; `gamesJournalBusking`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "/* games per week, wins in green */"
**Games per week**: every logged game, counted into eight weeks ending today (by day number), with how many were wins: a stacked bar chart.

@@ "/* chess */ {"
**A section for each game**, each a small table of rows (`jRow`) and usually a chart:

- **Chess**: wins, losses and draws against Bobby, the win rate, streaks, and a strip of recent results (green wins, red losses). Its buttons open your past games, the guide, the chess school and the chess library.
- **Volleyball**, **poker** (nights, total, best stack, with a line chart of each night's result above and below zero), **archery** (rounds and best, a line chart of scores), the **dagger board** (practice rounds, best of 90, duels, guild masters beaten out of four).

The chess figures come from the record all slots share; the games per week above them are this slot's own.

@@ "/* fishing */ {"
- **Fishing**: fish caught and how many kinds of all the fish there are, landed against got away, perfect catches, at sea against at the pond, the biggest fish, and a bar chart of the six most-caught kinds (by the last word of their name).
- **Busking**: shows, tips, best show, most-played song, and tips by town.
- **Vesh's nights out**: nights, clean getaways against times caught, loot carried home and the best night.

@@ "/* personal bests */ {"
**Personal bests**, each with a star: chess win streak, archery score, dagger score, the biggest perfect catch, the best poker night, the best busking tips. Only bests you actually have are listed.

@@ gDraw
**`gDraw()`: drawing the charts.** For each chart canvas on the page, the JSON is read back and drawn with a few fixed colours (gold, green, red, a dim brown and text):

- **`strip`**: one small square per game, green for a win, red for a loss, dim for anything else, oldest on the left.
- **`stack`**: a bar per week, the dim total behind a green bar of wins, with the total written above.
- **`line`**: a gold line through the values with a square at each point; with `zero`, a baseline at zero and each point green if above it and red if below.
- **`bars`**: a bar per item, scaled to the largest, with its value above and a short label below.

@@ "'drawJournal',"
**Adding the tab.** After the journal draws, a **Games** button is added to its tabs (once, just after the Fish tab), and when it's the chosen tab the page is built and its charts drawn. The diners' journal has its own tabs and is left alone.
