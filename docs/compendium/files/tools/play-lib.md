---
title: A player for the tests
summary: A browser page with the game in it, its clock sped up twelve times, and a player that walks, talks, presses buttons, fights and plays minigames.
---
@@ ^
**What it's for.** [[tools/smoke.js]] shows that every place opens. It can't show that you can *get* there, or that a long chain of steps ends in its reward. This file is a **player**: it does things the way a person does and complains when it can't.

@@ "const FAST ="
**`FAST(K)`: a faster clock.** Before the game starts, the page's `performance.now`, `Date.now`, timers and animation frames are replaced with versions that run `K` times as fast. The game can't tell, so a ten-second roast takes under a second. `Date.now0` keeps the real clock, for time limits.

@@ "function PLAYER()"
### The player

**`PLAYER()`** runs inside the game's own scope and makes `P`, the player's hands:

- **Walking**: `reach` spreads out from the hero over every tile they could walk to; `go` stands on or beside a tile *only if it was reached*, and otherwise fails with "can't walk to…". `walkTo` and `enter` do the same on the world map, `stairs` between floors, and `streetTo`, `streetDoor` and `streetLink` through the street scenes of a town.
- **Using**: `use` faces a thing and presses the real Use button. If the game thinks nothing is there, that's a failure, just as it would be for you.
- **Talking**: `read` reads a conversation to its end and returns what was said, `choose` taps one answer, and `answer` keeps answering until something is true.
- **Fighting**: `win` and `lose` end a battle through the game's own ending of it, so everything that follows a battle still happens.
- **Pressing things**: `press` finds a button by its words, on screen and not greyed out. `mash` plays a minigame like someone who has never seen it: taps, drags and buttons, but never Leave. A minigame must always *end*, however badly it's played.
- **Time**: `sleepDays` lets days go by the way they do when the party sleeps.

Everything waits for the game to be ready (`until`), with a limit, and each error says where the hero was and what was open.

@@ "async function open("
**`open(o)`**: a fresh browser, optionally with saves already in storage. The game is served from a small **web server**, as players get it: when the test opened it as a loose file, Chrome sometimes dropped the page's storage on a reload, which looked exactly like a lost save. It also serves the `engine/` folder, for the chess review. It returns `run`, which runs code with the player in the game's scope, and `load`, which closes the game and opens it again. Errors are collected from the page, the console and the game's own log.

@@ "async function done("
**`done()`**: closes the browser and the web server.
