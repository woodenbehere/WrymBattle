---
title: Play on from a game you're going over
summary: Setting a position from the review up on the board, playing it out against Bobby, and coming back.
shots: chess-review chess
---
The best way to learn from a mistake is to have the position again. **Play on from here** puts it on the real board, against Bobby at full strength.

@@ "/* v3.283: from the review, set the position up"
**`chTurnFor(R)`**: which position to start from. On one of your own moves, the moment before it, so you can try something else; on the other side's, the moment after it.

@@ chSwap
**`chSwap(G)`** swaps the colors and turns the board round. At every table in the game you have White, and the whole of the board code counts on it. So if you had Black, your pieces become the white ones, in mirror image: the same game, exactly as good or bad for you.

@@ chPlayOn
**`chPlayOn()`** closes the review (and the journal, if it was opened from there), starts an ordinary game with `chStart`, then replaces its position, the captured pieces and Bobby's first line. `again` marks it as practice and remembers the way back; `fen` lets its move list be saved as a file that starts from the middle.

@@ "/* what Bobby says at the end of it */"
**Practice doesn't count.** This hook is the last one put on `chFinish`, so it runs first, and for a practice game it doesn't call the rest: no record, no prize, no log, not kept among your games. For a real game it lets everything happen as usual and then offers the review.

@@ chOver
**`chOver(H, label)`**: once a game is over there's nothing to resign, so that button becomes the way to the review. **`chAfter()`** is what it does.

@@ "'v3.283: back to the review after practice',"
Closing a practice game leads back to the review, at the same move.

@@ "/* have the engine's files ready"
Four seconds after a board is opened, fetch the engine's files.
