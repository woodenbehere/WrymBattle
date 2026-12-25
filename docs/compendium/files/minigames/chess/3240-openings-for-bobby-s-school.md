---
title: Openings for Bobby's school
summary: The twelve openings, in 37 lines, written as moves with notes between them.
shots: chess-school chess-lesson
---
This file is all words. The code that turns it into lessons is in [[minigames/chess/3260-bobby-s-chess-school.js]].

**An opening** has an `id` (your progress is kept under it, so it must never change), the `side` you play, its name (`t`) and a few words about it (`s`), how many moves in the picture on its page is (`at`), the three things worth knowing (`idea`, `when`, `watch`) and its `lines`. `eco` recognizes the opening's name in the review of a game, so that its **Learn it** button knows where to go.

**A line** is written the way chess books write games. A note in `{ }` belongs to the move before it. After one of your own moves, `(a move {why not})` is what Bobby says if you play that instead: only the natural mistakes have one, and the engine handles the rest. A `?` marks a mistake by the other side. Moves that lines share are explained once, in the first line that has them.

**How they were checked.** Every line was played through by an independent chess library, and all 606 positions gone over with Stockfish, 17 half-moves deep. No move that Bobby teaches loses more than half a pawn, apart from the King's Gambit itself and three of the traps, and he says so in each of those. The check changed several lines: the first draft of the London told you not to take the bishop on f5, and taking it turned out to be mate in two.

`tools/play-check.js` plays every line in every release, and fails if a move isn't legal, has no reason, or if two lines of one opening want different moves in the same position.

@@ "// #region with White"
The six openings for White. The King's Gambit is honest about itself: the engine thinks it's a little worse for White, and so does the lesson.

@@ "// #region with Black"
The six for Black. In these the board is turned round, and White's first move is played for you.
