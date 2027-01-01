# The chess engine and the opening list

Used by the game review ("Look over a game" at the chessboard, and the chess games in the journal), by the school and the library to
look positions over, and by Grandpa Amos, who plays with it (v3.288). The game talks to
the engine as a separate program running in a worker; it fetches these files the first time chess is opened and keeps them
for playing offline.

- `stockfish-19-lite-single.js`, `stockfish-19-lite-single.wasm` — **Stockfish.js 19.0.2**, "lite, single-threaded", unmodified
  as published on npm (package `stockfish`). (c) 2026 Chess.com, LLC, based on Stockfish (c) T. Romstad, M. Costalba,
  J. Kiiski, G. Linscott and other contributors. License: **GNU GPL version 3**, in `COPYING.txt`.
  Source code: https://github.com/nmrugg/stockfish.js/tree/v19.0.2 and https://github.com/official-stockfish/Stockfish
- `openings.tsv` — opening names from https://github.com/lichess-org/chess-openings (public domain, CC0), with a key for
  each position added by `tools/openings.mjs`.

If any of these files change, raise the number in `ENGINE` in `sw.js`, so that players get the new ones.
