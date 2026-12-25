---
title: Reading a chess game
summary: From chess notation back to moves and positions, and reading .pgn files from Chess.com, Lichess or anywhere else.
shots: chess-load
---
[[minigames/chess/2885-moves-captures-and-bobby-s-guide.js]] writes games down; this file reads them back.

@@ "/* v3.283: reading a chess game"
**`chSanMove(G, san)`** finds the move that "Nf3" or "R1e2" means in a position. Rather than work it out from the text, it asks `chLegal` for every legal move and keeps those that fit: the right square, the right kind of piece, and the file or rank if one is given. Exactly one must be left. That way an impossible move can't slip in. It also takes castling written with zeros, `:` or `-` for captures, and marks like `!?`.

@@ "/* a pawn that becomes something other than a queen"
**`chPro`** marks a promotion to something other than a queen (`pro`). At the game's own tables it's always a queen, but games from elsewhere may have a knight. **`chUci`** reads the engine's way of writing a move (`e2e4`), and **`chSame`** says whether two moves are the same one.

@@ chReplay
**`chReplay(g)`** plays a kept game through and returns every position and move. If a move can't be read it stops there and says which (`bad`), so half a game is still worth looking over.

@@ "// #region a .pgn file"
### A .pgn file

**`chReadPgn(text)`** goes through the text character by character: `[Name "value"]` headings, comments in `{ }` or after `;`, side lines in `( )` (which can hold more of themselves, so it counts the depth), move numbers, marks like `$1`, and results. Chess.com puts the clock in a comment after every move; it's skipped like any other. A file can hold hundreds of games: a result, or new headings after moves, ends one.

```try
id: chess-read-pgn
title: What the game sees in a .pgn file
kind: logic
show: chReadPgn
inputs: From Chess.com = '[White "you"]¦[Black "them"]¦[Result "1-0"]¦¦1. e4 {[%clk 0:09:58]} 1... e5 {[%clk 0:09:55]} 2. Qh5 Nc6 3. Bc4 Nf6?? 4. Qxf7# 1-0' | With side lines = '1. d4 d5 (1... Nf6 2. c4 (2. Nf3 g6) 2... e6) 2. c4 ; a gambit¦e6 3. Nc3 *' | Two games = '[White "Ann"]¦1. e4 c5 0-1¦[White "Bill"]¦1. c4 1/2-1/2'
ideas: Keep the marks: change `[!?]+` to `x` in the last test | Let side lines in: delete `if (depth) continue;` | Stop after one game: change `500` to `1`
---
const text = input.replaceAll('¦', '\n');
print(text);
table(chReadPgn(text).map((g, i) => ({ game: i + 1, headings: Object.entries(g.head).map(([k, v]) => k + ': ' + v).join(', ') || 'none', moves: g.toks.join(' ') })));
```

@@ chFromPgn
**`chFromPgn`** turns one of those into a game to keep, in the same shape as the game's own (`chGame`), with its moves written again our way. Missing names become White and Black; a game that starts from a set-up position keeps it (`fen`).

@@ "// #region the page for loading one"
### The page for loading one

**`chLoad()`**: choose a file, or paste the moves. The file button takes any file, because phones often don't know what a `.pgn` is and would gray it out.

@@ chGotPgn
**`chGotPgn(text)`**: one game goes straight on; with several, you pick from a list.

@@ chTake
**`chTake(i)`** keeps the game with your save (`S.flags.chLoaded`, the last 12; the same game twice is kept once). If one of the names is the one you said was you last time, it doesn't ask again.

@@ chAsk
**`chAsk(g, back)`**: which side were you? The answer is kept on the game (`you`), and your name in `S.flags.chMe`. "Neither" works too: then everyone is called by name.

@@ "CH_ACT.load = "
What this page's buttons do. The sheet's own click handler looks in `CH_ACT` for any button it doesn't know.
