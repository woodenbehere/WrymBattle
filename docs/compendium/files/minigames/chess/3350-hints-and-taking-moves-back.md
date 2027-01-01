---
title: Hints, and taking moves back
summary: The Hint and Undo buttons of easy and friendly games and of practice.
shots: chess-black
---
Two kinds of help, for the games that are about learning. There's none when Bobby plays to win, against Grandpa Amos, or at the diners, where there's gold on the table.

@@ ^
**`chHelps(H)`** decides whether a game has them. The hook on `chStart` adds the two buttons.

The hook on `chPlay` keeps the board as it was before every move. Hooks run newest first, so this one sees the game before any of the others has touched it. Positions are never changed in place, so keeping one is only keeping a reference.

@@ "// #region taking it back"
**`chUndo()`** goes back to the last position in which it was your turn: two half-moves, or one if he's still thinking. Everything that counts moves is put back with it: the captures, the draw counts, the notation, and what Bobby will remember. `H.asked` goes up by one, so an answer that's still on its way is dropped.

`H.help` marks the game for good. It still counts in your record, but not for a trophy.

@@ "// #region a hint"
**`chTip()`** has two steps, so that you get to do some of the thinking: first which piece, then where. It's Bobby's own best move (`chBest`, three moves deep), worked out in the background.

**`chTipOn(H)`** gives the squares to light up, for both views of the board.
