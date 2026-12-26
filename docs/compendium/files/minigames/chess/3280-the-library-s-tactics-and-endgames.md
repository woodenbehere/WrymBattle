---
title: The library's tactics and endgames
summary: Sixteen tactics to find and thirteen endgames to learn, written as lessons.
shots: chess-library-endgame
---
These are lessons in the school's own format, so the school's teacher runs them: see [[minigames/chess/3260-bobby-s-chess-school.js]]. Each starts from a position of its own (`fen`).

**What's different from the school's checkmates:**

- `show: true` means you're shown it first. The endgames have it; the tactics don't, so there you're asked to find the move straight away.
- `solo: true` marks the ones that aren't asked from memory: mating with a queen or a rook, and the queen against a pawn. There are too many good ways to do each.
- `play: 'w'` or `'d'` adds **Try it on Bobby**: the position goes on the table, and winning it (or, for `'d'`, holding the draw) earns the star.

**How they were checked.** Each position went through Stockfish. In a tactic, the first move had to be clearly better than every other. Each `(wrong move {why})` was checked as well: it had to be worse, and for the reason given. That caught real mistakes. The first draft of the queen against the pawn ended in a "checkmate" where the king could simply take the queen.

@@ "// #region tactics"
Sixteen: the fork (knight, pawn and queen), the pin, the skewer, discovered attacks and checks, taking the guard, deflection, the decoy, the overworked piece, the in-between move, the trapped piece, the windmill, perpetual check and stalemate. Several come straight from openings, so they turn up in real games.

@@ "// #region endgames"
Thirteen: the two basic mates, king and pawn (four of them), rook endings (the bridge and the third-row defense), the wrong bishop, a queen against a pawn, and two famous studies: Réti's king walk of 1921 and the Saavedra of 1895.
