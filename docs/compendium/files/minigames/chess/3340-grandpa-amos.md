---
title: Grandpa Amos
summary: A stronger opponent: Stockfish held back to a chosen rating, as the ghost of Bobby's grandpa.
shots: chess-amos
---
Bobby's own search tops out at a fair club player's first glance. For somebody who beats him every time there's Amos, who thinks with Stockfish, the same engine that goes over your games.

@@ ^
**`CH_AMOS`**: how weak and how strong he can be, and how much he changes after a game. The full engine beats everybody alive, so it's asked to play like someone of a given **rating** (Elo, the number chess players are measured by). 1320 is the lowest Stockfish will pretend to. He goes up 100 when you win and down 50 when you lose, so he settles near your own strength.

**`chAmosFace`** makes his portrait out of Bobby's: every pixel's brightness, tinted blue, with the black hair gone white.

**`chAmos()`** is an opponent like the diners' regulars ([[towns/people/2950-hand-drawn-villager-portraits-the-heroes.js]]), with his own lines, and a few things they don't have: `mind` (how he chooses a move), `face`, `score`, `after` (his new rating) and `free` (no gold, and his game is kept like Bobby's).

@@ "// #region his moves"
**`chAmosMove(H)`** asks his engine for a move: half a second on each. He has an engine to himself, so looking something up in the library halfway through a game can't take it away. If it fails he tries once more with a new one; if that fails too, he says the chair stays empty. That happens only when the engine has never been fetched and there's no connection. The game is kept, so it can be carried on with later.

The hook lets his engine go when the game closes.
