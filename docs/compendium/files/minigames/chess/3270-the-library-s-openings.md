---
title: The library's openings
summary: Forty openings and 86 branches of them, each with its moves, plans, when to use it and what to look out for.
shots: chess-library-opening chess-library-find
---
Like the school's lessons, this file is all words. The pages that show them are in [[minigames/chess/3300-bobby-s-chess-library.js]].

**An opening** has:

| Field | What it is |
|---|---|
| `id` | what links use: `ruy`, or `ruy:3` for its third branch |
| `at` | how many moves in it goes by that name; the page opens there |
| `side` | whose choice it is. Black's openings turn the board round |
| `t`, `s` | its name, and a few words |
| `eco` | its codes in the Encyclopaedia of Chess Openings |
| `re` | a pattern that recognizes its name in the review of a game |
| `m` | the main line, with `{notes}` as in the school's lessons |
| `idea`, `w`, `b` | the idea, White's plan and Black's |
| `use`, `watch` | when to use it, and what to look out for |
| `sharp` | 1 quiet, 2 lively, 3 sharp |
| `ev` | what Stockfish makes of the end of the main line, in hundredths of a pawn, from White's side |
| `br` | the branches: a name, the moves, and a word on it |
| `les`, `see` | lessons to learn it with, and pages to see also |

**Specific names come first.** A Najdorf is a Sicilian too, so when the review asks which page fits a name, the smaller opening has to be asked before the bigger one. The rule is in the pattern itself: a big opening's starts with `^` (the name begins with it), and a smaller one's doesn't.

**How they were checked.** All 126 lines were played through by an independent chess library, compared with the names in `engine/openings.tsv`, and gone over with Stockfish. Where the engine disagrees with an opening (the King's Gambit, the Modern Benoni, Bird's), the page says so.

@@ "// #region the king's pawn, answered by the king's pawn"
Eleven that start 1. e4 e5, from the Italian to the Danish Gambit.

@@ "// #region the king's pawn, answered some other way"
Ten other answers to 1. e4: the Sicilian and four roads inside it, the French, the Caro-Kann, the Scandinavian, the Pirc and Alekhine's.

@@ "// #region the queen's pawn, answered by the queen's pawn"
Eight that start 1. d4 d5.

@@ "// #region the queen's pawn, answered some other way"
Eight other answers to 1. d4, with the Indian defenses among them.

@@ "// #region from the side"
Three that don't start in the middle: the English, the Réti and Bird's.

@@ "const CH_BOOK ="
The five shelves, in order.
