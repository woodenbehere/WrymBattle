---
title: Evening chess with Bobby
summary: The whole chess engine and game: the rules, Bobby's search, the flat board, the table in the farmhouse, and playing a game.
shots: chess map_farmhouse
---
Bobby plays chess in the evening (6:30 to 10 PM). This file is the heart of every chess game in *Drakes of Dusk and Dawn*: a complete rules engine (castling, en passant, promotion), Bobby's thinking (negamax search with alpha-beta pruning and a quiescence search), the pixel chess pieces, the table and the offer to play, and the game itself on screen. Read the folder introduction, [[minigames/chess|Chess]], first for how the board and moves are represented.

The file is in five parts: the rules, how Bobby thinks, drawing the flat board, the table and the offer, and playing a game.

@@ ^
### Part 1 — the rules

The header comment, as every file in the game has: what this file added (v3.160), where the chess table is, when Bobby plays (6:30–10 PM), and what the rules cover. It was written for the first version: since v3.286 you also choose what a pawn becomes, and a game is drawn by threefold repetition or the fifty-move rule (both in `chPlay`, in Part 5).

@@ CH_V
**CH_V** is the value of each piece in centipawns (hundredths of a pawn): pawn 100, knight 320, bishop 330, rook 500, queen 900. The king is 0 because it is never captured: losing it is checkmate, which the search handles separately. These are the classic textbook values; the bishop is a hair above the knight.

@@ chW
**chW(p)** answers “is this piece White?”. A piece is White when it is already uppercase (`p === p.toUpperCase()`). The `p &&` in front makes an empty square (`''`) return a falsy value instead of “true”. This little arrow function is used everywhere below.

@@ chInit
**chInit()** builds the starting position. Line 8 holds the back rank in order, `'rnbqkbnr'`; line 9 makes a 64-square board of empty strings.

The loop runs once per file (column) 0–7 and fills four squares each time: Black’s back rank on row 0 (square `f`), Black’s pawns on row 1 (`8 + f`), White’s pawns on row 6 (`48 + f`), and White’s back rank on row 7 (`56 + f`), uppercased.

Line 16 returns the position: White to move, no en-passant square (-1), all four castling rights.

@@ chAtt
**chAtt(B, sq, byW)** is the most important helper: “is square `sq` attacked by White (`byW = true`) or by Black?”. It is used for check, for checkmate, for legal moves and for castling.

It works backwards: instead of generating every enemy move, it looks outward *from* the square to see whether an attacker is sitting where it could strike from. Lines 19–20 split the square into row and column. `at(rr, cc)` returns the piece at a row/column, or `null` if that is off the board. `own(p)` is true when `p` belongs to the attacking side.

@@ "const pr = byW ? r + 1 : r - 1;"
Pawns. A White pawn attacks diagonally *upward* (toward row 0), so a White pawn that attacks our square must sit one row *below* it: row `r + 1`. A Black pawn sits one row above (`r − 1`). Line 23 picks that row; the loop checks the two diagonal neighbours (column −1 and +1) for an attacking pawn.

@@ "for (const [dr, dc] of ["
Knights. The eight L-shaped jumps (two one way, one the other). If an attacking knight stands on any of them, the square is attacked. Knights jump, so nothing in between matters.

@@ "[1, 0],"
The enemy king. It attacks the eight squares around it. This matters for legal moves: your king may not step next to the other king.

@@ "for (const [dr, dc, ok] of ["
Sliding pieces: rooks, bishops and queens. Each entry is a direction plus which pieces attack along it: straight lines (`'rq'`, rook or queen) and diagonals (`'bq'`, bishop or queen).

For each direction, the `while` loop walks outward one square at a time until it leaves the board. At the first piece it meets (line 68) it stops (`break`): if that piece is an attacker of the right kind, the square is attacked; otherwise the line is blocked. Line 76: nothing found, so the square is safe.

@@ chPseudo
**chPseudo(G)** lists every *pseudo-legal* move for the side to move: moves that follow how the pieces move, before checking whether they leave your own king in check (that filter comes in `chLegal`).

Line 79 pulls the board out of the position (`const { B } = G` is destructuring: same as `const B = G.B`). `w` says whether White is moving; `M` collects the moves. The loop visits every square and skips empty squares and the opponent’s pieces (line 84).

Line 88 is a small helper, `add(to, x)`, that pushes a move object: from `s`, to `to`, piece `p`, captured piece `B[to]`, plus any extra flags passed in `x` (that is what `Object.assign` merges in).

@@ "if (t === 'p') {"
Pawns. Line 90: White pawns move up the board (`d = −1` row), Black pawns down (+1). Line 92 skips a pawn that would step off the board (it can’t happen in a real game, because pawns promote first, but it keeps the code safe).

Lines 93–97: one step forward if the square is empty, and from the starting row (row 6 for White, row 1 for Black) a second step if that square is empty too. The double step is tagged `dbl: 1` so `chMake` can set the en-passant square.

Lines 98–104: the two diagonal captures. A diagonal move is allowed when an enemy piece is there (line 102), or when that square is the en-passant target (line 103). For en passant the captured pawn is not on the target square, so the move is tagged `epc: 1` and its capture is recorded as an enemy pawn by hand.

@@ "} else if (t === 'n' || t === 'k') {"
Knights and kings share code, because both move one “hop” and don’t slide. Line 106 chooses the list of hops: the eight L-shapes for a knight, the eight neighbours for a king (the `? :` is JavaScript’s inline if/else). For each hop that stays on the board, the move is added if the target is empty or holds an enemy piece (line 131).

@@ "if (t === 'k') {"
Castling, only for the king. `k` is the king’s home square (60 = e1 for White, 4 = e8 for Black), `R` is that side’s rook letter, `o` is the opponent.

Line 137: the king must be on its home square and not in check right now. King-side (lines 138–146): the right must still exist (`'K'` or `'k'` in `G.cs`), the two squares between king and rook must be empty, the rook must be there, and the king may not pass through or land on an attacked square. The move goes two squares right, tagged with where the rook comes from (`cas`) and where it lands (`cto`).

Queen-side (lines 147–156) is the mirror image, with three empty squares between king and rook (only the two the king crosses must be safe, which matches the real rule).

@@ "for (const [dr, dc] of t === 'r'"
Everything else is a slider: rook (four straight directions), bishop (four diagonals) or queen (all eight). For each direction the loop walks outward adding moves to empty squares (line 192), and stops at the first piece: if it’s an enemy, that capture is added first (line 189). Line 198 returns the whole list.

@@ chMake
**chMake(G, m)** plays a move and returns a *new* position. Line 201 copies the board (`slice()`), so the old position is untouched. Lines 202–203 move the piece.

Line 204: for en passant, also remove the pawn that was captured: it sits one row behind the landing square (+8 for a White capturer, −8 for Black).

Lines 205–206: promotion. A White pawn reaching row 0 (squares 0–7) becomes a queen; a Black pawn reaching row 7 (56–63) becomes a black queen. Always a queen, unless the move says otherwise (`m.pro`): your own choice at the board (v3.286), or a game read from a file.

Lines 207–210: castling also moves the rook, from `cas` to `cto`.

@@ "let cs = G.cs;"
Castling rights. Line 212 looks at both the from- and to-square of the move. If anything leaves or lands on a king’s or rook’s home square, the matching right is gone for good: a king move (60 or 4) kills both of that side’s rights; a rook moving away from, or being captured on, a corner (63, 56, 7, 0) kills that one right. Using both squares catches the case where a rook is captured at home.

Line 220 returns the new position: the other side to move, an en-passant square only after a double pawn step (the square it jumped over, which is halfway between `f` and `t`), and the updated castling rights.

@@ chCheck
**chCheck(G)**: is the side to move in check? Find its king (`indexOf` searches the board for `'K'` or `'k'`) and ask `chAtt` whether the other side attacks it.

@@ chLegal
**chLegal(G)** turns pseudo-legal moves into legal ones. For each move it makes the move (line 230), finds its own king in the new position, and keeps the move only if that king is not attacked. This one check handles every case at once: moving into check, moving a pinned piece, and failing to answer a check.

It is the simple, slow way (each move builds a whole new board), which is fine for a game played at human speed.

@@ chEval
### Part 2 — how Bobby thinks

**chEval(G)** scores a position in centipawns, from the point of view of the side to move: positive is good for them.

For each piece: start from its value (line 246). `rr` is how far the piece has advanced from its own back rank (0–7), whichever colour it is. `cen` is how central the square is (3 in the middle four squares down to 0 on the edge).

Line 248: pawns earn more the further they advance (`rr * rr * 2` grows fast near promotion), plus a bonus for central pawns. Line 249: knights and bishops like the centre and lose 12 if they never left the back rank (develop your pieces!). Line 250: queens like the centre a little. Line 251: the king likes to stay home, preferably castled toward a corner (+18), and is punished for wandering up the board. Line 252: a rook on the opponent’s second rank (the “seventh”) gets +15.

Line 253 adds White pieces and subtracts Black ones. Line 255 flips the sign when Black is to move. This “score for whoever moves” convention is what lets the search below use one function for both sides (it’s called negamax).

@@ chOrder
**chOrder(ms)** sorts moves so captures come first, best captures first: “Most Valuable Victim, Least Valuable Attacker”. Taking a queen with a pawn scores highest. Quiet moves score 0 and go last. Good ordering doesn’t change the result of the search, but it makes alpha-beta (below) cut off far more lines, so it runs much faster.

@@ chQ
**chQ(G, a, b, q)** is a *quiescence search*. When the main search stops at its depth, the position might be in the middle of a trade (you just took a knight, and my pawn is about to take back). Scoring it there would be badly wrong. So at the end of the search we keep looking, but only at captures, until things are quiet.

Line 265 scores the position as it stands (“stand pat”: the side to move may choose not to capture). If that is already good enough to cut off (≥ `b`), or we have used up the four extra levels (`q`), stop. Otherwise try each capture, best first, and score it from the other side’s point of view, negated (line 269). `a` and `b` are the alpha-beta window, explained next.

@@ chNeg
**chNeg(G, d, a, b, ply)** is the main search: *negamax with alpha-beta pruning*, the standard way chess programs look ahead.

**Negamax:** the score of a position for me is the best of minus the score of each reply for you (line 280). One function serves both sides because `chEval` always scores for the side to move.

**Alpha-beta:** `a` (alpha) is the best score I am already guaranteed elsewhere; `b` (beta) is the most my opponent will allow. If a move scores ≥ beta (line 281), the opponent would never let us reach this position, so we stop looking at the rest of the moves here (a cut-off). That skips huge parts of the tree without changing the answer.

Line 276: at depth 0, hand over to the quiescence search, with four capture levels. Line 278: no legal moves means checkmate (if in check) or stalemate (0). Checkmate scores −99999 plus the ply: a mate found sooner scores better for the winner, so the engine prefers the quickest mate and delays being mated.

**`chPosKey(G)`** (v3.286) writes a position down the way the draw rules see it: the pieces, whose turn it is, who may still castle, and the en-passant square only if a pawn really can take there. Two positions are “the same” when their keys are.

@@ chBest
**chBest(G, depth, noise, seen)** picks a move at the top of the tree. It scores each legal move with the search (one level is used up by making the move, hence `depth − 1`), adds a little random noise so Bobby doesn’t play exactly the same game every time, and keeps the highest. On “Play to win” Bobby calls `chBest(G, 3, 12, …)`: three moves deep plus the capture search, with ±6 centipawns of randomness.

**Asking less (v3.286).** Every move used to be searched with the window wide open, as if nothing were known yet. But once one move is worth `bv`, another only matters if it can beat that, so the search is told so: `noise - bv` is the most the opponent will allow. Bad moves are then given up on after one good answer. The noise is added to the window so that a move it could still lift above the best isn’t dropped. In three test positions this was 2 to 18 times faster.

**`seen`** holds the positions this game has already had. Going back to one counts as 0, a draw, so Bobby won’t shuffle to and fro when he’s winning, and will when he’s losing.

@@ chBare
**chBare(G)** spots a dead draw: three or fewer pieces left, all of them kings, knights or bishops (for example king and knight against king). Nobody can checkmate with that, so the game is drawn.

@@ "// #region pixel pieces, 10×12"
### Part 3 — drawing the flat board

**CH_ART** is pixel art for each piece type, 10 pixels wide and up to 12 tall. Each string is one row of the picture: `#` is a pixel, `.` is see-through. The same shapes are used for both colours. (The `// #region` lines are fold markers for VS Code; they don’t affect the game.)

@@ chPiece
**chPiece(c, p, x, y)** draws one piece on the canvas `c` at pixel `(x, y)`, in the two colors of the set you chose (`chSetNow`, v3.287): a fill and an outline for each side.

The outline trick: first, for every `#` pixel, paint the outline color one pixel left, right, up and down. Then paint the fill on the `#` pixels themselves. What’s left showing of the first pass is a one-pixel border all the way round.

@@ "// #region the table in Bobby's room"
### Part 4 — the table, the offer, and Bobby at the board

The original chess table in Bobby’s room. This is the game’s usual way of adding something to a map: keep the map’s old `build` function, and replace it with one that calls the old one and then changes the grid. Here it puts the table tile `'ɮ'` at column 25, row 5 of the farmhouse.

`C_BLOCK`: the table is solid (you can’t walk through it). `BUMP_EXTRA`: walking into it, or pressing Use next to it, interacts with it. (Later, in v3.223, the board moved to the living room: see that section.)

@@ chessTableTiles
**`chessTableTiles`**: how the table looks on the 2D map, drawn 16×16 pixels with `f(colour, x, y, w, h)` rectangles: a wooden top with grain lines, two legs, a small checkered board of 6×3 squares, and two tiny pieces. It is one of the extra tiles that `drawExtraTile` asks in turn ([[towns/0320-towns-shared-interior-engine.js]]); any other tile gets `PASS`, so the next one is asked.

@@ "layer('interact', 'farmhouse@9632', function (ia11, tx, ty) {"
What happens when you use the table. `layer('interact', …)` adds a step to the game’s interact chain (same idea as a hook). If you are in the farmhouse, nobody is standing there, and the tile is the table: you get a line if Bobby isn’t home or is asleep, and otherwise the chess page opens (`chHub`, [[minigames/chess/3310-the-chess-table.js]], since v3.286; it was a short list of choices before).

Anything else goes on down the chain.

@@ "// #region Bobby sits by the board in the evening"
In the evening Bobby sits by the board. The farmhouse’s list of people is a *getter* (a property that runs code each time it’s read). This wraps it: whenever Bobby is in his evening spot (28, 6), he moves to the chair at (26, 5), and about a third of the time (35%) he mentions the board when you talk to him. Like the table, this was later moved to the living room.

@@ CHG
### Part 5 — playing a game

**CHG** holds the game in progress (or `null` when no game is open). Everything about the current game lives in this one object.

**CH_LINES** are Bobby’s things to say, grouped by situation: when the game starts, when you take his piece, when he takes yours, when he gives check, when you check him, and while he thinks. `pick(list)` chooses one at random. The diner regulars and Morrow swap in their own lines later by changing this object.

@@ chStart
**chStart(level, o)** opens the game. You play as the party leader (the first hero who isn’t knocked out). Then it builds the overlay that sits over the game screen: a 256×144 canvas (the game’s own resolution), a score line, a message box, a ✕ button, Resign and its neighbours, and the empty box that asks what a pawn should become.

**`o`** is whatever should be different from a fresh game (v3.286): another position, the moves so far, your side. It’s how practice and a game you carry on with are set up.

@@ "CHG = {"
The game object: the overlay and canvas, your hero (`lead`), the position, the strength, **your side** (`you`, `'w'` or `'b'`, v3.288), the selected square (−1 = none), the legal moves of the selected piece, the last move played (for the yellow highlight), whose turn in the interface sense (`'you'`, `'bobby'` or `'over'`), the message, the half-move count (`ply`), the moves in notation, the captures, the animation handle and a frame counter.

`half` and `seen` are for the draw rules: half-moves since a pawn moved or something was taken, and how often each position has come up. `...o` at the end lays the caller’s changes over all of it.

`S.chOn` tells the rest of the game that chess is open (the music, for example).

@@ "const place = () => {"
**place()** puts the overlay where it belongs, whatever the window size. It runs every frame, so rotating a phone mid-game still lines up. There are three cases:

- **Upright** (`CHG.tall`, v3.289): the window is taller than it's wide, and there's room for a board of a decent size. The overlay takes the whole window. `size` is the side of the board: the full width, or less if the players and buttons below need the height (372 pixels is what they take). The picture is scaled so that its middle 144 pixels, the board, are `size` across, and shifted so they're centered; the sides are cut off in the style sheet. The players are drawn by [[minigames/chess/3370-a-bigger-board-on-a-phone.js]].
- **On the title screen**, sideways: the whole window too, since there's no game picture to cover (v3.286).
- **Otherwise** it lies exactly over the game's canvas (`cv`).

@@ "cvs.addEventListener('pointerdown', e => {"
Taps. When you touch the board: if the game is over, any tap closes it. Otherwise the tap position is turned into game pixels. The canvas is letterboxed (scaled to fit, with bars), so the scale `s` and the offset of the drawn area come first, then the conversion.

The board is drawn starting at pixel (64, 8) with 16-pixel squares, which gives the file and rank tapped; anything off the board is ignored. If you have Black the board is upside down, so the square is counted from the other end (`63 −`). `chTap` gets the square number. The ✕ quits.

@@ "const rb = wrap.querySelector('.chres');"
Resign, with a safety catch. In the first two half-moves, Resign just leaves (no game recorded). After that the first tap changes the button to “Tap again to resign” for three seconds; a second tap in that time records a loss through `chFinish('l', …)`.

Once the game is over the same button says “Review it” (v3.283, `chOver`), and a tap goes to `chAfter` in [[minigames/chess/3230-play-on-from-a-game-you-re-going-over.js]]. The three-second timer checks for that, so it can't put “Resign” back.

@@ "const loop = () => {"
The animation loop: every screen refresh, count a frame and redraw (`chDraw`). `requestAnimationFrame` asks the browser to call `loop` again before the next refresh. When the game closes, `CHG` becomes null and the loop stops itself.

If it isn’t your turn in the position the game starts from, the other side goes first, after a second and a half.

@@ chTap
**chTap(sq)**: what a tap on a square means. Only when it’s your turn.

If a piece is selected and this square is one of its legal destinations, play that move, unless it’s a pawn getting across: then ask first. Otherwise, if you tapped one of your own pieces, select it and work out its legal moves, with a tick sound. Tapping anywhere else clears the selection.

**`chCrown(m)`** asks (v3.286): four buttons over the middle of the board, each with the piece drawn on it. The move waits in `H.crown`; `chPro` puts your choice into it. Tapping the board instead puts the question away, and the pawn is still yours to move.

**`chAheadBy(H)`** adds up how many pawns’ worth of pieces you’re ahead.

@@ chPlay
**chPlay(m)** plays a move, yours or the other side’s. `you` is true when the piece is one of yours. Play its sounds (`chSound`), write it down in chess notation (`H.san`, by `chNote`), add a captured piece to that side’s string in `H.cap` for the tray under the portrait, and make it.

Then the counting for the draw rules: `half` goes back to 0 on a capture or a pawn move, and the new position’s key is added to `seen`. Last, remember the move for the highlight, clear the selection, and count the half-move.

@@ "const ms = chLegal(H.G),"
Is the game over? First, the legal replies for the side now to move. None at all: checkmate if they are in check (and the winner is whoever just moved), otherwise stalemate, a draw. Then the other draws: too few pieces to mate, the same position for the third time, or a hundred half-moves (fifty each) without a capture or a pawn move. Mate comes first, because a move that mates wins even if it’s the hundredth.

If you’re a rook or more behind and it’s the other side’s turn, that’s remembered (`behind`), for the Underdog trophy. And the game is written down as it stands (`chLeave`), so that it can be carried on with.

@@ "if (you) {"
Whose turn next. If you just moved: Bobby says something fitting (in check, lost a piece, or just thinking) and `chReply` gets his move ([[minigames/chess/1955-bobby-thinks-in-the-background.js]]), which comes back through this same function. If he just moved, it’s your turn, with his comment; `H.tell` is something he has to say about the opening (v3.288).

@@ chFinish
**chFinish(res, msg)** ends the game: `res` is `'w'`, `'l'` or `'d'` (win, loss, draw, from your side, whichever color you had). It shows the message, adds one to your record (`CHP.rec`, shared by every save slot since v3.286), clears the game that was kept to carry on with, plays the victory fanfare (1.1 seconds after a checkmate, so the gong can ring) or a sound, and saves.

`chKeep` puts the finished game's moves with the last 12, `chFeats` notes how it was won, and a moment later `chAward` looks for new trophies, when the hooks around this function have logged the game too.

@@ chSquares
**`chSquares(c, B, x0, y0, …)`** draws the 64 squares, their highlights and pieces, with the board's top left corner at `(x0, y0)`. The game's board uses it, and so do the small boards in Bobby's guide, the school and the review. `flip` turns the board round, for someone who has Black. For each square: the light or dark color of the board you chose (row + column odd is dark), then yellow for the last move, blue for a hint (`tip`), green for the selected piece, red for a king in check, then the piece, and the marker for a legal move: a dot on an empty square, four corner ticks on a piece that can be taken.

@@ chDraw
**chDraw()** paints a frame. A dark wooden background with faint stripes, a warm lamp glow that gently pulses (`Math.sin` of the frame count changes its strength), then the board’s frame: an edge and a lighter rim, in the colors of your board.

@@ "const chkK = chCheck(H.G) ? B.indexOf(H.G.turn === 'w' ? 'K' : 'k') : -1;"
The king in check, if there is one, then the 64 squares (`chSquares`, above), turned round if you have Black.

@@ "c.fillStyle = '#f0e4c8';"
The coordinates: letters under the board and numbers down the left side, in a tiny font. With Black they run the other way.

@@ "/* the players either side of the board */"
The players. The first time it draws, it makes two portrait images: Bobby’s on the left and your hero’s on the right (both drawn by the game’s portrait code), and shows them in gold frames. The names under them are real HTML text, not canvas pixels, so they stay sharp at any size; they’re made once and kept in `H.nm`.

@@ "const r = H.cvs.getBoundingClientRect(),"
Positions the two names under the portraits. Because they’re HTML, they need screen coordinates, worked out the same way as the taps (scale and letterbox offset). The key `k` remembers the last layout, so the styles are only rewritten when the window actually changes size.

@@ "if (H.state === 'bobby') {"
While Bobby thinks, a little speech bubble with 0–3 dots cycles above his portrait. Then the score line (“Easy game” and so on, or the opponent’s own, like “Grandpa Amos, about 1400”) and the message box are updated, but only when their text changed (`H._sc` and `H._m` remember what’s already shown). Touching the page only when needed keeps the loop cheap.

@@ chEnd
**chEnd(quit)** closes the game: stop the animation, remove the overlay, close the list of moves or the guide if one is open over it, clear `CHG`. On the title screen it leads back to the chess page. At home, if you walked away mid-game (after at least two half-moves), Bobby says he’ll remember where the pieces were, and since v3.286 he does. `renderMenu()` refreshes the menus underneath.

@@ "window.addEventListener("
Keyboard. While a game is open, these listeners run first (the `true` at the end means “capture phase”) and stop the key from reaching the rest of the game, so the arrow keys don’t walk your hero around behind the board. Escape quits; Space or Enter closes a finished game.

