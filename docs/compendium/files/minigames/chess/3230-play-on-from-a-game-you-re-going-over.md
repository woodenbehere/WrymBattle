---
title: Play on from a game you're going over
summary: Setting a position from the review up on the board, playing it out against Bobby, and coming back.
shots: chess-review chess
---
The best way to learn from a mistake is to have the position again. **Play on from here** puts it on the real board, against Bobby at full strength. The chess school's **Play it out against Bobby** uses the same code.

@@ "/* v3.283: from the review (or"
**`chTurnFor(R)`**: which position to start from. On one of your own moves, the moment before it, so you can try something else; on the other side's, the moment after it.

@@ chSwap
**`chSwap(G)`** swaps the colors and turns the board round. At every table in the game you have White, and the whole of the board code counts on it. So if you had Black, your pieces become the white ones, in mirror image: the same game, exactly as good or bad for you.

**`chTakenBy`** lists what each side had taken by then, for the trays beside the board.

**`chPractice(G, you, …)`** does the setting up, for the review, the lessons (v3.284) and the library (v3.285). It closes the page (and the journal, if it was opened from there), starts an ordinary game with `chStart`, then replaces its position, the captured pieces and Bobby's first words. `again` marks it as practice and holds the way back; `fen` lets its move list be saved as a file that starts from the middle. If it's Bobby's turn in that position, he goes first. `won` is told how it came out: an endgame from the library gives its star that way.

@@ chPlayOn
**`chPlayOn()`** is the review's button for it: the position nearest to the move you're looking at, and the way back to that same move.

@@ "/* what Bobby says at the end of it */"
**Practice doesn't count.** This hook is the last one put on `chFinish`, so it runs first, and for a practice game it doesn't call the rest: no record, no prize, no log, not kept among your games. For a real game it lets everything happen as usual and then offers the review.

@@ chOver
**`chOver(H, label)`**: once a game is over there's nothing to resign, so that button becomes the way to the review. **`chAfter()`** is what it does.

@@ "'v3.283: back to the review after practice',"
Closing a practice game leads back to where it came from (`again.go`): the review, at the same move, or the lesson.

@@ "/* have the engine's files ready"
Four seconds after a board is opened, fetch the engine's files.
