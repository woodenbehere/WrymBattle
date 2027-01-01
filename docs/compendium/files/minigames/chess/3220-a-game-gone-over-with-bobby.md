---
title: A game gone over with Bobby
summary: Marking every move, working out in words why one was bad, the graph and the board, and the summary at the end.
shots: chess-review chess-review-summary
---
The review, in three steps. Stockfish scores **every position** of the game. The scores are turned into **marks**: how much did each move give away? Then the engine's own line is played through to find **words** for it.

@@ "/* v3.283: a finished game gone over"
### How good was each move

**`chWin(e)`**: White's chance of winning, from the engine's score. A score in pawns can't be compared directly: going from +9 to +6 changes little, going from +1 to −2 throws the game away. This curve, which Lichess fitted to a great many real games, turns the score into a chance, and marks are given for the *chance* lost.

```try
id: chess-win-curve
title: What a pawn is worth depends on the score
kind: rules
show: chWin
inputs: Losing a pawn = 100 | Losing a knight = 300 | Losing a rook = 500 | Losing the queen = 900
ideas: Make the curve steeper: change `0.00368208` to `0.01` | Make every pawn count the same: make the last line `: 50 + e.cp / 20;` | See what a mate is worth: `print(chWin({ mate: 3, cp: 9997 }))`
---
const mark = d => (d < 5 ? 'good' : d < 10 ? 'inaccuracy' : d < 15 ? 'mistake' : 'blunder');
const scores = [-600, -300, -100, 0, 100, 300, 600, 900];
const line = [...Array(41)].map((_, i) => (i - 20) / 2);
chart({ labels: line, series: [{ name: "White's chance of winning (%)", values: line.map(p => chWin({ cp: p * 100, mate: null })) }], x: "the engine's score, in pawns", y: '%', min: 0, max: 100 });
table(scores.map(cp => { const a = chWin({ cp, mate: null }), b = chWin({ cp: cp - input, mate: null }); return { before: (cp / 100).toFixed(1), after: ((cp - input) / 100).toFixed(1), 'chance lost': (a - b).toFixed(1) + '%', mark: mark(a - b) }; }));
```

**`CH_MARK`**: each mark's name, its sign on the board and its color.

@@ chJudge
**`chJudge(R, k)`** marks one move: the difference in chance before and after it, from the mover's side. The engine's own choice is *best*; giving away under 5% is *good*, under 10% an *inaccuracy*, under 15% a *mistake*, more a *blunder*. Moves of a named opening are *book*, unless they give away 10% or more (some openings are named after the mistake in them).

Accuracy per move is Lichess's formula too: 100 for nothing lost, falling quickly.

@@ chAccuracy
**`chAccuracy(R, side)`**: halfway between the plain average and the harmonic mean of a side's moves. The harmonic mean is pulled down hard by low numbers, so one terrible move shows, as it should.

@@ "// #region what a line of moves wins and loses"
### What a line of moves wins and loses

**`chLine`** turns the engine's line into moves, up to eight. **`chCount`** adds up one side's pieces less the other's.

**`chTrade(G, ms, side)`** follows a line and notes the balance **each time the taking stops**. In the middle of a trade the count means nothing: after "queen takes knight" you're three up, one move later you're six down. It also leaves out the end of a line where a capture back is still possible.

@@ chGain
**`chGain`** decides whether something was really won or lost. Two conditions: the balance must stay up (or down) to the end of the line, and **the engine must agree** that the side is better (or worse) by something like that much. Without the second, giving up a knight for an attack was described as losing a knight. It isn't, if you're winning.

@@ chListed
**`chListed`** writes it: "a rook for a bishop", "two pawns". Even swaps are left out.

@@ chFork
**`chFork(N, m)`**: what a piece attacks from the square it has just reached, counting only what's worth taking: the king, anything worth more than itself, or a piece nobody guards. Two or more is a fork.

@@ chSkewer
**`chSkewer(N, m)`** looks along a rook's, bishop's or queen's lines for two of the other side's pieces one behind the other. That covers pins and skewers.

@@ chThreat
**`chThreat(N)`**: give the side that has just moved another turn. Could they mate? Then they're threatening it.

@@ "// #region Bobby's words for a move"
### Bobby's words

**`chDoes`** says what a strong move does: a fork, two pieces in a row, a threat of mate. **`chSeq`** writes a few moves out.

@@ chWhy
**`chWhy(R, k)`: why was that move bad?** It goes down a list and stops at the first reason that the engine's line bears out:

1. It allows a forced mate, or lets one go.
2. **It loses something**, and the best move wouldn't have. If the reply takes a piece at once, there are five ways to say it: the capture didn't hold up, the piece isn't safe there, the move opened the way to another piece, it took the guard off one, or that piece was already attacked. If the reply is quiet, it says what the reply does (`chDoes`), or writes the line out to the moment the piece falls.
3. **It missed winning something.** Taking back is called that, not "winning a knight".
4. An attack on the king, castling, a piece left at home in the opening.
5. Otherwise only the score has changed, and it says just that: "That lets the edge slip. Qe2 kept you ahead."

Each reason carries a kind (`what`), which the summary counts, and `gave`: it handed the other side something they had to find, so `chSays` can add whether they did.

**How it was checked:** 50 generated games were reviewed, and every sentence compared with an independent chess library and a deeper search. All forks, pins, threats and mates were real; of 429 moves marked down, 13 inaccuracies looked harmless one level deeper; of 235 claims about pieces won or lost, 5 were arguable, all about a single pawn.

@@ chSays
**`chSays(R, k)`**: the line for any move, good ones included. Moves by the other side are described too, with "And you caught it" or "But you let it go" when it was your chance.

@@ chAhead
**`chAhead(R, i)`**: who's ahead, in words and pawns.

@@ "// #region going through the game"
### Going through the game

**`chReviewStop()`** drops the review and the engine; every other page calls it through `chStop`. **`chRead`** remembers games already gone over, so opening one again is instant until the game is closed.

@@ chReview
**`chReview(g, back, at)`** does it all: replay the game, ask about each position in turn (redrawing the board and the bar as it goes), then mark the moves and show the summary, or move `at`. After every wait it checks that this review is still the one that's open. If the engine can't be fetched it says why, with a button to try again.

**The first time** a game of your own is gone over it counts toward a trophy, and so does 90% accuracy over 15 moves or more, if there were no hints (v3.287). Its worst moves are kept as puzzles by `chMine4` ([[minigames/chess/3360-learning-from-your-own-mistakes.js]]).

@@ chReviewPage
**`chReviewPage(R)`** lays out the page: the board and its buttons on one side, the graph and the words on the other (under it on a phone held upright). Tapping the graph goes to that move.

@@ chGo
**`chGo(i)`** goes to the position after `i` moves: the board, the sound if you stepped on by one, the mark, Bobby's line, and the buttons that make sense there.

@@ chMoveNo
**`chMoveNo`** writes the number the way chess books do: "23." for White, "23…" for Black.

@@ chShowLine
**`chShowLine()`** plays the engine's line on the board from before the move, a move every 1.1 seconds.

@@ "// #region the board and the graph"
### The board and the graph

**`chMid`**, **`chArrowTo`** and **`chBadge`** find the middle of a square, draw a green arrow along a move, and put a small round sign on a square's corner. The chess school draws with them too.

**`chReviewDraw()`**: the shared board picture (`chBoard`), turned round if you had Black; a green arrow for the better move; and the mark as a badge on the piece that moved.

@@ chGraphDraw
**`chGraphDraw(R)`**: your winning chance after each move, filled from the bottom, with a dot for each of your slips. The canvas is sized to the space it has, at two pixels per screen pixel, so the dots stay round.

@@ "// #region how it went, all told"
### How it went

**`CH_WORK`**: advice for each kind of slip, some with a page of Bobby's guide.

@@ chTurn
**`chTurn(R)`: the move the game turned on.** Not simply the worst move: in a messy game both sides may throw it away several times. It's the slip that put the winner ahead *for good*. If nobody won, it's the biggest swing.

@@ chSummary
**`chSummary()`**: the table of marks and accuracy, the opening (with a way to Bobby's lesson on it, if there is one for the side you had, and one to the library's page), the turning point, and the two things that cost you most (an inaccuracy counts one, anything worse two). It ends with who did the analysis and links to the engine's license and source, which the license asks for.

If moves of yours were kept as puzzles, it says so, with a button to them (v3.288).

@@ "CH_ACT.review = "
What the review's buttons do.
