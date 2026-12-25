---
title: openings.mjs
summary: Builds the list of chess openings, with a key for each position.
---
Run by hand, only when Lichess's list has changed: it needs their five files, which aren't kept in the project.

@@ ^
**The game's own rules check the book.** The functions that know how pieces move, read notation and work out a position's key (`need`) are taken out of `src/js` by name, so the keys here can never differ from the ones the game works out while you play.

@@ "const seen = new Map(),"
Every line is played through. A move the game can't follow stops the build, and so do two different positions with the same key. One pair of openings reaches the same board (they differ only in what may be taken en passant); the better known name is kept.

When this was written, all 3,864 lines were also played through by python-chess, which wrote every move exactly the same way.
