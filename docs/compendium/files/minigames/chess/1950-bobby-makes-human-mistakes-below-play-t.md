---
title: Bobby makes human mistakes
summary: Below full strength, Bobby looks only one or two moves ahead, sometimes misses captures, adds noise to his judgement and sometimes just settles.
shots: chess
---
On "Play to win" Bobby searches properly; on Easy and Friendly he plays like a person: he can overlook captures, look only one move deep, misjudge, and settle for a decent move rather than the best.

@@ ^
Added in v3.168. On “Play to win” Bobby searches properly; below that he plays like a person, with mistakes. The header lists them.

@@ chBobby
**chBobby(G, level, seen)** works out a move of Bobby’s own, when he’s out of his opening book. On “Play to win” (level 2) it simply hands over to the full search, `chBest(G, 3, 12, seen)`; `seen` is the positions the game has had, so that he doesn’t go round in circles.

It runs in a worker ([[minigames/chess/1955-bobby-thinks-in-the-background.js]]), so it may only use functions that are sent along with it.

@@ "let ms = chLegal(G);"
Easy and Friendly. Get the legal moves (none means the game is over). On Easy, a quarter of the time Bobby “doesn’t see” captures at all: the list is cut down to quiet moves (as long as there are some).

@@ "const score = m => {"
How he scores each move. Make it; if you would have no reply, it’s checkmate (a huge score) or stalemate (0).

On Easy, and on Friendly 18% of the time, he only looks at the position right after his move (`−chEval(N)`): he grabs material without checking whether you can take back.

Otherwise he looks at each of your replies, scores each with a short capture search, and assumes you’ll play your best one (lines 17–22). That is a two-move look-ahead: noticeably stronger, but still short-sighted.

@@ "const noise = level === 0 ? 140 : 55,"
Noise: every score gets a random nudge, ±70 centipawns on Easy and ±27 on Friendly, then the moves are sorted best first. With that much noise, Easy Bobby often prefers a move worth most of a pawn less than his best.

@@ "if (L[0].v > 50000) return L[0].m; /* he never misses mate in one */"
Two last touches. He never misses a mate in one (line 26): any move that wins at once is played. And he sometimes just settles: 30% of the time on Easy, 10% on Friendly, he plays one of his top four moves at random instead of the top one.
