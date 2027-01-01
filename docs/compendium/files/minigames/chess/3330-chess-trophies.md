---
title: Chess trophies
summary: Nineteen trophies worked out from your record, the boards and pieces they unlock, the shelf, and the cups on the table at home.
shots: chess-trophies
---
Trophies for the school, for your games and for keeping at it. They pay only in looks, so that being good at chess never makes the heroes stronger.

@@ ^
**`CH_TROPHIES`** is the whole list, as data. Each has either `got`, a question answered yes or no, or `n`, how far along you are (`[so far, in all]`), which also draws its bar. `gives` is what it unlocks. To add a trophy, add a line; `tools/play-check.js` fails until it knows a way to win it.

Most are worked out from what's kept anyway: the stars, the log, the results. Nothing has to remember to hand one out.

@@ "// #region winning one"
**`chAward()`** looks through the list for ones that have just come true. It's called after a line is marked, a game is finished or gone over, and a day's practice is done. Several at once share one card.

**`chToast`** shows it: a card at the top of the screen, over whatever is open, for five seconds or until you tap it.

@@ "/* a cup, drawn as an inline picture"
**`chCup`** is a 16-pixel cup as an inline SVG, in its metal or as a dark outline.

@@ "/* what a game adds: how it was won. Practice never gets here */"
**`chFeats(H, res)`** is for what only the finished game can tell: a mate in under twenty moves, a win from a rook behind, a pawn that became a knight. Not if there were hints or moves taken back.

@@ "// #region boards and pieces"
**`CH_BOARDS`** and **`CH_SETS`**: the colors. A board has its light and dark squares, a rim and an edge; a set has a fill and an outline for each side. Both the flat and the 3D board read them through `chBoardNow` and `chSetNow`, every frame, so a change shows at once.

**`chLocked(g)`** finds the trophy that still stands between you and something.

@@ "// #region the shelf"
**`CH_NAMES`**: what Bobby calls you, by how many you've won.

@@ chShelfPage
**`chShelfPage(back)`** is the shelf: the trophies by room, then your boards and pieces, the locked ones with the trophy they wait for.

**`chLookDraw`** draws each small sample by pretending for a moment that you'd chosen it, so it always looks exactly like the real board.

@@ "// #region cups on the table at home"
One cup for each metal you've won, on the far edge of the chess table in the farmhouse. The table's drawing function is kept and called first, then the cups are added, in the same way a hook works. The room is drawn when you walk in, so a new cup is there the next time you come home.
