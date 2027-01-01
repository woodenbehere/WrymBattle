---
title: Stockfish in a worker
summary: Fetching, starting and questioning a real chess engine that runs beside the game, and the list of opening names.
shots: chess-review
---
Bobby plays with the game's own small engine ([[minigames/chess/1890-evening-chess-with-bobby.js]]). To say what was wrong with a move you need something much stronger than the player, so the review (v3.283) asks **Stockfish 19**, a free engine that plays far above any human. When this was built the two were compared on 125 positions: Bobby's engine spotted 15 of 25 real mistakes and raised 6 false alarms, and one in six of its own suggestions was itself a mistake; Stockfish spotted 22, with 2 false alarms, faster.

**It's a separate program.** The files in `engine/` are unmodified, under their own license (GPL version 3, in `engine/COPYING.txt`), and the game only talks to them by messages. `engine/README.md` says where each came from.

@@ "/* v3.283: a real chess engine"
**`CH_ENGINE_FILES`** are the three files the review needs: the engine's script, its compiled code (`.wasm`, 1.8 MB) and the opening names. **`CHE`** is the engine while it's running, or `null`.

**`chWarm()`** fetches them a few seconds after a chessboard is first opened, so they're there by the time the game is over. The service worker ([[sw.js]]) keeps what's fetched, for playing offline. It does nothing when the game is opened as a loose file, where there's no server to ask.

**`chEngineNew()`** starts an engine and hands it back at once; `ready` is the promise that it's listening. Grandpa Amos has one of his own (v3.288), which is why this is a function and not a single engine. The files are asked for here first, because a worker that can't find its code just stays silent; this way a missing connection is an error that can be explained.

Then it's **a conversation in text**, the same one every chess program uses (UCI): the game says `uci`, the engine introduces itself and ends with `uciok`; `isready`, `readyok`.

@@ chEngine
**`chEngine()`** is the engine that looks positions over for Bobby, `CHE`: it starts it, or hands back the one that's running. If anything fails it's stopped, so the next try starts clean.

@@ chTell
**`chTell(say, until, E)`** sends lines to an engine (Bobby's, unless another is given), collects the replies, and finishes when one matches `until`. It gives up after half a minute of silence (`CH_WAIT`), or at once if the engine crashes or is stopped.

@@ chEngineStop
**`chEngineStop()`** ends Bobby's engine, which frees its memory, and lets anyone waiting know. It runs as soon as a game has been read through, or if you leave halfway. **`chEngineOff(E)`** does it for any engine.

@@ chFenOf
**`chFenOf(G)`** writes a position in one line (FEN): the reverse of `chFen` in Bobby's guide. The rows from the top, whose turn, castling rights, and the en passant square.

@@ chLook
**`chLook(G, depth, ms)`** asks about one position: look 13 half-moves deep, but no longer than 0.7 seconds. The last line of the answer with a score is the deepest. Scores come from the side to move, so they're **turned to White's side** here, and everything after can forget whose turn it was. A forced mate becomes ±10,000 less the number of moves, so nearer mates score higher. `pv` is the line the engine expects both sides to play.

A finished game (no legal moves) isn't sent at all.

@@ "// #region the names of the openings"
### The names of the openings

`engine/openings.tsv` has 3,864 named opening positions from Lichess's public list. They're looked up **by position, not by moves**, so a game that reaches the Italian Game by an unusual order is still an Italian Game.

**`chKey(G)`** boils a position down to a short text (an FNV hash: mix in each character, multiply, repeat). `tools/openings.mjs` works out the same key for every line when it builds the file, using this very function, and stops if two different positions ever share one.

@@ chOpenings
**`chOpenings(res)`** turns the file into a `Map` from key to opening, once.
