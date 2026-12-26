---
title: Bobby's chess library
summary: The library's pages, one search over everything, and a board that names any opening from its moves.
shots: chess-library chess-library-find chess-library-opening chess-library-game chess-library-moves
---
A reference book with three ways in: the shelves, the search, and the board. The words are in the three files before this one.

@@ "/* v3.285: Bobby's chess library"
### Finding things

**`CHV`** is the page that's open. Every library page gives it a `here()`: call it, and you get back a function that opens the page again just as it is now, with the same line, move and scroll position. That's how **Back** works from any link to any other page, however far you wander.

@@ "const chBookFor ="
**`chBookFor(name)`** finds the page for an opening's full name. Patterns without a `^` are asked first (see [[minigames/chess/3270-the-library-s-openings.js]]).

@@ "/* plain letters: no tags"
**`chPlain(t)`** makes search forgiving: no capitals, accents, apostrophes or hyphens. "Grünfeld" and "GRUNFELD" become the same word, and so do "Queen’s" and "queens".

@@ chIndex
**`chIndex()`** makes one list of everything that can be found: openings and their branches, good moves, tactics, endgames, games, words, the school's lessons and the guide's pages. Each entry has its name, a line about it, and all its other words, made plain once and kept. `r` says where it leads.

@@ chFind
**`chFind(q)`** wants every word you typed to be there somewhere. A word that starts a word of the *name* is worth 9 points, one inside the name 5, the line about it 3, and the rest of its text 1. `up` lifts openings a little above everything else.

```try
id: chess-library-find
title: Search the library
kind: logic
show: chFind
inputs: Look for = 'fork' | An opening = 'sicilian' | Two words = 'rook open' | A player = 'fischer' | No accents needed = 'reti'
ideas: Look for `mate` or `pawn` and see what comes first | Try two words together, such as `knight fork` | Try a word that isn’t there
---
const found = chFind(input);
print(found.length + ' found');
table(found.slice(0, 10).map(e => ({ what: e.k, name: e.t, about: e.s })));
```

@@ chFindLine
When you type moves, only the openings that begin with those moves are listed.

@@ chNames
**`chNames()`** fetches the big list of openings by itself, without starting the engine. The service worker keeps the file, so it's there offline afterwards.

@@ chFindNames
**`chFindNames(q)`** searches that list's names. The same name can belong to several positions, so it keeps the shortest way there.

@@ chTyped
**`chTyped(q)`** reads moves typed in the search box. Phones like to put a capital at the start and leave the others small, so "E4 e5 nf3" has to work: each move is tried as it's written, then in small letters, then with a capital.

```try
id: chess-library-typed
title: Moves, however they’re typed
kind: logic
show: chTyped
inputs: From a phone = 'E4 e5 nf3 NC6 bb5' | With numbers = '1. d4 Nf6 2. c4 g6' | Castling = 'e4 e5 nf3 nc6 bc4 bc5 o-o' | Not moves = 'sicilian'
ideas: Add a move that isn’t legal at the end and see what comes back | Type the start of your own favorite opening
---
const moves = chTyped(input);
print(moves.length ? chNumbered(moves) : 'Those aren’t moves, so it searches for the words instead.');
```

@@ "const chNumbered ="
Moves with their numbers, for lists.

@@ "// #region the front page and the shelves"
### The front page and the shelves

**`chLink`** is one row in a list: a name, a line about it, and a tag on the right. **`chShelves`** names the six shelves.

@@ chLibrary
**`chLibrary(back)`** opens it fresh. **`chLib(back)`** opens it with the last search still there, which is what coming back from a page does.

@@ chFoundDraw
**`chFoundDraw()`** draws what's under the search box, on every letter: the shelves if it's empty, or else the moves you typed, the library's pages, and names from the big list. Only this part is redrawn, so the phone's keyboard stays up.

@@ "/* the openings can be narrowed down"
The five buttons above the openings: which side, and how wild.

@@ chShelf
**`chShelf(id)`** is one shelf. It remembers how far down you were (`chShelfTop`). With `to`, it goes to one of the words and lights it up.

@@ chLibOpen
**`chLibOpen(r, back)`** opens anything. `r` is a short address:

| Address | Opens |
|---|---|
| `ruy`, `ruy:3` | an opening, or one of its branches |
| `c-outpost`, `g-opera` | a good move, a famous game |
| `t-fork`, `e-lucena`, `m-back` | a tactic, an endgame, one of the school's checkmates |
| `s:italian` | a lesson |
| `w:12`, `p:3` | a word, a page of the guide |
| `f:e4 c5` | the board, with these moves |
| `shelf:words` | a shelf |

@@ "// #region a page with a board"
### A page with a board

**`chLines(X)`** has the school's `chScript` read the lines, so the library needs no reader of its own.

@@ "/* how good a position is, in words"
**`chScoreSays`** turns the engine's number into words: under a quarter of a pawn is "about even", and two pawns is "winning".

@@ chView
**`chView(X, back, {i, k})`** is the page for an opening, a good move or a famous game: the same board, buttons and list of moves, with different words beside them. `i` is the line and `k` how many moves in. A branch opens at the first move that isn't in the main line.

@@ chViewLine
**`chViewLine()`** writes out the line's moves, each one a button.

@@ chViewGo
**`chViewGo(k)`** goes to a move. Going one move on plays its sound; jumping about is silent.

@@ chViewDraw
**`chViewDraw()`**: the board, the move's note, and the move lit up in the list, which scrolls by itself to keep it in sight.

@@ "/* on a phone the board may have been"
**`chSeeBoard()`** brings the board back into sight after a button further down changes it. On wider screens the board stays put while the words scroll, so there's nothing to do.

@@ "// #region looking an opening up by its moves"
### Looking an opening up by its moves

**`chFinder(back, san)`** is a board where you play both sides. `F.n` goes up with every change, so the engine knows whether the position it was asked about is still the one on the board.

@@ chFindMove
Making a move, tapping the board, playing a move and taking one back. Each ends by drawing the page and asking the engine to look again.

@@ chOnward
**`chOnward(F)`** finds the named ways to go on. It counts how many of the 3,864 named lines pass through each next move, and puts the busiest roads first. It looks by the moves you made *and* by the usual order of moves to the same position, because there's often more than one way to get to an opening.

@@ chFindDraw
**`chFindDraw()`**: the opening's name, or if this position has none, the last name it had. **Read about it** goes to the library's page, if there is one.

@@ chFindLook
**`chFindLook(F)`** asks the engine about the position. The engine can only take one question at a time, so if you play on while it's thinking, it finishes, sees that `F.n` has changed, and looks again. Without a connection the first time, the page says so and still lets you play the moves.

@@ chFindSays
"+0.3, White’s a bit better. Best: Nf3 d6 d4…"

@@ "// #region what the buttons do"
### What the buttons do

**`lb`** follows a link and gives the page it opens a way back here. **`lbplay`** and **`lbfplay`** put the position on the table with `chPractice`. **`lbreview`** hands a famous game to the review of [[minigames/chess/3220-a-game-gone-over-with-bobby.js]], as if it were one of yours, without keeping it. **`rvlib`** comes the other way: from the review of your game to the page on its opening, or to the board with its moves if there's no page.

@@ "/* at the foot of a lesson"
The school's lessons link back to the library's page on the same opening or trap.
