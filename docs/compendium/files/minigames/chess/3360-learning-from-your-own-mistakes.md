---
title: Learning from your own mistakes
summary: The worst moves of your games become puzzles for the school and the daily practice.
shots: chess-mistakes
---
A puzzle from a book is somebody else's problem. One from your own game is a position you really reach and a mistake you really make, so it teaches twice as much.

@@ ^
**`chMine4(R)`** goes through a review that's just finished. It takes your mistakes and blunders (not mere inaccuracies), leaves out positions that were lost anyway (`odds`, your chance of winning before the move), and keeps the worst three. `g.mined` makes sure a game is only gone through once.

Forty are kept at most; the oldest go first. **`chMissDone`** lets one go when it has come through all its days.

`chPlainNote` takes the braces out of a text and makes it safe as HTML, because the names in a file from elsewhere can hold anything.

@@ "// #region a puzzle as a lesson, for the school to teach"
**`chMissBy(id)`** writes the puzzle in the school's own format: a position, the better move, and your move as a wrong answer with what was wrong with it. Everything else, the board, the hints, the engine's opinion of a third move, the stars and the practice, then works without knowing where it came from.

@@ "/* all of them on one page */"
**`chMissPage(back)`** lists them. `rvmiss` opens it from a review, and leads back there.
