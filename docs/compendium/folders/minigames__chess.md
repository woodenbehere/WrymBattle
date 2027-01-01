---
title: Chess
summary: A complete chess engine with Bobby as the opponent, a 3D board, the diner regulars and Morrow, going over your games with Stockfish, a school and a library of openings, daily practice and trophies, and how the board, positions and moves are represented.
shots: chess-table chess chess-3d chess-review chess-library evening-livingroom
---
Chess in *Drakes of Dusk and Dawn* is a complete game: full rules, an engine that searches several moves ahead, a flat pixel board and a 3D one, and five kinds of opponent: Bobby, at the homestead or from the title screen, his grandpa's ghost, the regulars at every Hero's Diner, Morrow, and Morrow against a regular while you watch. The heart of it, the rules and Bobby's thinking, is one file, [[minigames/chess/1890-evening-chess-with-bobby.js]], explained line by line. The files built on it follow.

## Five ideas to hold on to

- **The board is a list of 64 strings.** Square 0 is a8 (top-left from White’s side), square 7 is h8, square 56 is a1 and 63 is h1. An empty square is `''`; a piece is one letter: `p n b r q k` for pawn, knight, bishop, rook, queen, king. **Uppercase is White, lowercase is Black.**

- **Row and column come from the square number with two bit tricks.** `s >> 3` divides by 8 (the row, 0 at the top) and `s & 7` is the remainder (the column, 0 = file a). Going the other way, `row * 8 + col` is the square.

- **A position is a small object** `G = { B, turn, ep, cs }`: the board, whose turn it is (`'w'` or `'b'`), the en-passant target square (or -1), and the castling rights still alive, written like FEN: `'KQkq'`.

- **A move is an object too:** `{ f, t, p, x }` = from-square, to-square, the piece that moves, and the piece it captures (or `''`), plus optional flags: `dbl` (pawn double step), `epc` (en-passant capture), `cas`/`cto` (castling: where the rook comes from and goes to).

- **Positions are never changed in place.** Making a move builds a new position (`chMake`) and leaves the old one alone. That makes the search simple: the engine can try a move, look ahead, and just throw the new position away.

## The square numbers

| | a | b | c | d | e | f | g | h |
|---|---|---|---|---|---|---|---|---|
| **8** | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| **7** | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
| **6** | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 |
| **5** | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 |
| **4** | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 |
| **3** | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 |
| **2** | 48 | 49 | 50 | 51 | 52 | 53 | 54 | 55 |
| **1** | 56 | 57 | 58 | 59 | 60 | 61 | 62 | 63 |

Black’s pieces start on squares 0–15, White’s on 48–63. White pawns move toward smaller numbers (−8 per step), Black pawns toward bigger ones (+8).

## One turn, start to finish

| Step | What runs |
|---|---|
| 1. You tap one of your pieces | `chTap` → `chLegal` lists that piece’s legal moves; `chDraw` shows dots on them |
| 2. You tap a target square | `chTap` finds the matching move → `chPlay` |
| 3. `chPlay` plays it | `chMake` builds the new position; `chLegal` + `chCheck`: checkmate? stalemate? draw? |
| 4. Bobby’s turn (at least 0.65 s) | `chReply` → `chMind`: a move from his book (`chFromBook`), or `chBobby` in the worker: `chBest` → `chNeg` (alpha-beta) → `chQ` (captures) → `chEval` (score) |
| 5. `chPlay` plays his move | same checks; then it’s your turn again |
| 6. The game ends | `chFinish` records the result and saves; a tap runs `chEnd` to close the board |

## The files

- **`1885`** (v3.286): the record all save slots share, `CHP`.
- **`1890`**: the engine and the game: rules, search, the flat board, the table, playing.
- **`1920`**: Bobby's portrait for the board.
- **`1950`**: Bobby's human mistakes below full strength.
- **`1955`** and **`1957`**: Bobby thinks in the background (v3.286), and plays from a book of openings (v3.288).
- **`1970`**: the clock stops during a game.
- **`2670`**: the board moves to the living room, and Bobby walks his evening routine.
- **`2880`**: the 3D board.
- **`2885`**: the captured pieces, the list of moves and its file, and Bobby's guide.
- **`3200`** to **`3230`** (v3.283): going over a finished game. `3200` runs Stockfish in a worker, `3210` reads games from files, `3220` marks the moves and finds the words, `3230` lets you play on from any position.
- **`3240`** to **`3260`** (v3.284): Bobby's chess school. `3240` and `3250` are the lessons, written as moves with notes; `3260` is the teacher.
- **`3270`** to **`3300`** (v3.285): Bobby's chess library. `3270` has the openings, `3280` the tactics and endgames, `3290` the good moves, famous games and words; `3300` is the pages, the search and the board for looking openings up.
- **`3310`** (v3.286): the page it all starts from, and the game you left. **`3320`** and **`3330`** (v3.287): practice every day, and the trophies. **`3340`** to **`3360`** (v3.288): Grandpa Amos, hints and taking moves back, and puzzles from your own mistakes.
- **`3370`** (v3.289): the full-width board on an upright phone.
- Chess at the diners and with Morrow is in [[towns/people/2950-hand-drawn-villager-portraits-the-heroes.js]], [[towns/party/3070-the-party-spreads-out.js]] and [[towns/people/3150-everyone-has-something-to-say.js]].

## Worth knowing

- **The engine is small but sound.** Full rules (castling through check is blocked, en passant, promotion), legal-move filtering by “make the move and see if my king is attacked”, negamax with alpha-beta, capture-first ordering and a quiescence search. On “Play to win” it reads three moves ahead plus captures: a solid club player’s first glance, not a grandmaster.

- **There are two engines.** Bobby plays with his own, in `1890`. Stockfish, a far stronger program in the `engine/` folder with its own license, only comes in afterwards, to say how good each move was. Since v3.288 it also plays, held back, as Grandpa Amos.

- **What it leaves out:** a clock, and draws by agreement. Two bishops on the same color with nothing else, which can't mate either, play on until the fifty-move rule ends it.

- **Where it could be faster** if it ever needed to be: `chLegal` copies the whole board for every move, and `chEval` rescans all 64 squares. A stronger Bobby would want to search deeper, and then those two would matter. At three moves deep they don’t.

- **One small tidy-up:** most of `1970-the-world-clock-also-stops-for-a-game-o.js` held poker code; it moved to `minigames/poker/` in v3.254.2.

- **To see every change to a chess function in order,** open CODEMAP.md and expand `chStart`, `chDraw`, `chFinish`, `chEnd` or `chTap`; or in the browser console type `hooks('chFinish')`.
