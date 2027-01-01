---
title: Captured pieces, the moves, and Bobby's guide
summary: What each player has taken, the game written in chess notation and saved as a file, and 20 lessons with boards you can tap.
shots: chess chess-moves chess-guide
---
Three things around the chessboard, all added in v3.280. Going over a finished game (v3.283) builds on them: [[minigames/chess/3220-a-game-gone-over-with-bobby.js]].

@@ "// #region the pieces each player has taken"
**`CH_WORTH`** is what each piece is worth in pawns, the way people count it at a table (Bobby's thinking uses finer values, `CH_V`).

@@ chTrays
**`chTrays(H)`** draws a wooden tray under each portrait: yours under your hero, whichever color you have, the other side's under theirs. Queens, rooks, bishops and knights go in the first row, pawns in the second. It uses the board's own `chPiece`, at two canvas pixels for each pixel of the piece instead of three, so the pieces stay sharp at two thirds of the size. The side that's ahead (`chAheadBy`) gets a gold "+3".

@@ chDraw
A hook on `chDraw`, so the trays show on both the flat and the 3D board.

@@ chSound
**`chSound(G, m)`: what a move sounds like** (v3.282), worked out from the position before it. One move can do several things at once, so they're heard in order: the piece taken, a pawn crowned, then check, checkmate or stalemate. `at` counts how long the sounds so far need (`long`, in seconds). It gives back whether the move ended the game, so `chFinish` knows the ending has been heard. The guide's lessons use it too.

`side` is yours, so that a piece you lose sounds lower than one you win, with either color (v3.288).

@@ chNote
**`chNote(G, m)`: a move in chess notation**, worked out from the position *before* it's played. The piece's letter (none for a pawn), `x` for a capture, the square, `=Q` for a promotion (another letter if a game from a file says so), then `+` for check or `#` for checkmate. Castling is `O-O` or `O-O-O`.

The fiddly part is **twins**: if both knights could go to d2, "Nd2" isn't enough. The rule is to add the file (`Nbd2`) if that settles it, else the rank (`N1d2`), else both.

@@ chGame
**`chGame(H, res)`** gathers a game to keep: the players by color, the date and time (`chNow`), the day in the game (0 on the title screen, where there are no days), the result as chess files write it (`*` while it's still going) and the moves in one string. `you` is your side, or nothing if you were watching Morrow; `help` says there were hints or moves taken back; `fen` is where it started, if not from the beginning.

@@ chKeep
**`chKeep`** keeps the last 12 finished games (`CHP.games`, shared by all save slots since v3.286). They're only text, about half a kilobyte each.

**`chPairs`** puts the moves in numbered pairs; a game that starts with Black to move gets a gap first.

@@ chPgn
**`chPgn(g)`: the file.** PGN ("portable game notation") is plain text that every chess program reads: a few `[Name "value"]` lines, a blank line, then the numbered moves, wrapped before 80 characters. When this was written, 150 random games were read back by an independent chess library and every one ended in the same position. A game that starts from a set-up position carries it in a `FEN` line, which other programs understand.

@@ chSaveFile
**`chSaveFile`** (named by `chFileName`: the players, the date, and the time to the second, so two games on one day get two names): the usual way for a web page to save a file: wrap the text in a `Blob`, give it a temporary address, and click a link to it.

@@ chOpen
**`chOpen` and `chClose`**: one sheet for the moves, past games and the guide, in the blue of the talk box. `back` is what Close returns to, when that's another page rather than the game. `chArrow` is what the left and right arrow keys do on this page: turn the guide's pages, or step through a game.

@@ chSheetKey
**`chSheetKey(e)`** gets each key first while the sheet is open (from the chess game's own key listener). Without it, Escape would leave the game underneath, and arrows would move your hero.

@@ chMoves
**`chMoves(g, back)`**: the list of moves, scrolled to the latest, with buttons to save, copy or (where the browser can) share them, and to go over a finished game with Bobby.

**`chGamesTo`** is where closing the list of games leads: nowhere from the journal, or back to the chess page.

@@ chGames
**`chGames()`**: the last games you finished, reached from the journal's Games page or Bobby's table, then the ones read from files (`chKept` puts the two lists together). A game that's been gone over shows your accuracy.

**`CH_ACT`** is a table of button actions. The files that come after this one add their own buttons to the sheet by adding to it, so this click handler never needs to change.

The journal's buttons (`data-chess`) open the games, the guide, the chess school (v3.284) or the chess library (v3.285).

@@ "let CHT = null;"
### Bobby's guide

**`CHT`** is the open guide: the page, the position on its board, the piece picked, and the timer that plays moves. `chFen` reads a position from FEN, the usual one-line description: rows from the top, a letter for a piece and a number for that many empty squares. `back` is where closing it leads, when it was opened from a review. Its contents page also leads on to the school ([[minigames/chess/3260-bobby-s-chess-school.js]]) and the library ([[minigames/chess/3300-bobby-s-chess-library.js]]). **`chStop`** tidies up whichever page is open before another takes its place.

@@ chPage
**`chPage(i)`** shows a page: 0 is the contents, and going past either end comes back to it. Taps on the board are turned into a square by dividing the picture into ninths (eight squares and the frame).

@@ chPick
**`chPick(s)`**: tap a piece, of either color, and `chLegal`, the same rules the real game uses, says where it can go. That's why a pinned knight shows no dots at all, without the lesson having to say so.

@@ chShow
**`chShow()`** plays a lesson's moves from the start, one every 1.1 seconds. Turning the page or tapping a piece stops it.

**`chBoard(c, G, …)`** paints a whole board in its frame with the letters and numbers, for the guide and the review; `flip` turns it round.

@@ "const CH_GUIDE = ["
**The lessons** are data: `t` the title, `fen` a position (the starting one if left out), `pick` a piece to pick out, `seq` moves to play, and `b` the words. To add a lesson, add an entry; `tools/play-check.js` checks that every move in it is legal and that every mate is one.
