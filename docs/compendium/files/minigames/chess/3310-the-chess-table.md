---
title: The chess table
summary: The page everything in chess starts from, at Bobby's table and on the title screen, and the game you left on the board.
shots: chess-table
---
One page for all of it (v3.286): a game, the one you left, the school, the library, practice and trophies. It opens when you use the chess table in the farmhouse, and from **Bobby's Chess School** on the title screen.

@@ ^
**`chLeave(H)`** writes the game down after every move, not when you close it: a phone can close an app without a word. The moves in notation are enough, since everything else follows from them. Practice and the diners' games aren't kept.

**`chResume()`** plays the moves through (`chReplay`) and works out what goes with the position: how often each one has come up, how long since a capture, what's been taken, and the boards before each move, so that moves can still be taken back. If the moves can't be read, the game is let go.

@@ "/* shut the page, whatever it would have gone back to: the board is opening */"
**`chSheetOff()`** closes the page without going back to the one before it.

@@ "// #region the page"
**`CH_LEVELS`** are the four to play, **`CH_SIDES`** the side you'd like: White, Black, or a toss (v3.288).

@@ chHub
**`chHub()`** puts the page together. The carry-on button is there only when there's a game to carry on with. `chHome` is set to this page, so the school leads back here.

@@ chDayLine
The line under **Today's practice**, and then what the buttons do. Each opens its page with `chHub` as the way back. **`hplay`** tosses for the side if you asked it to, and sets `CH_OPP` when it's Grandpa Amos you're playing.

@@ "// #region on the title screen"
The button on the title screen. It's added here, from the chess files, so the title screen ([[ui/1170-the-title-screen.js]]) needn't know about chess.
