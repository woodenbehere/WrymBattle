---
title: Traps and checkmates for Bobby's school
summary: Ten famous traps, and eleven checkmate patterns that start from a position of their own.
shots: chess-lesson-mate chess-school
---
Written the same way as the openings in [[minigames/chess/3240-openings-for-bobby-s-school.js]].

@@ "// #region famous traps"
**The traps** each have one line, and you're the one who springs it (except for Scholar's Mate, where you stop it). `watch` tells you how to step around it when somebody tries it on you. Three of them (the Shilling, the Fishing Pole and the Siberian) are gambles that cost you if the other side knows them, and the lesson says that.

The Lasker Trap needs a pawn to become a **knight**, the only place in the game where you choose the piece yourself.

@@ "// #region checkmates worth knowing"
**The checkmates** start from a position (`fen`) instead of the first move. Each was chosen so that there's **one quickest way**: Stockfish was asked for its three best moves at every step, and positions with two equally quick mates were changed until there was only one. Two of them are real games: Morphy at the Paris opera in 1858, and Réti against Tartakower in Vienna in 1910.

**`CH_SCHOOL`** puts the four lists in the order the school shows them.
