---
title: Bobby thinks in the background
summary: Bobby's search runs in a web worker built from the game's own functions, so nothing stops while he thinks.
shots: chess
---
JavaScript does one thing at a time. While Bobby searched, the picture, the music and your taps all waited: half a second on a computer, longer on a phone. A **worker** is a second program the browser runs beside the page, so the page stays free.

@@ ^
**`chBrainText()`** writes the worker's program. It isn't a second copy of Bobby to keep up to date: a function's `toString()` gives back its own source, so the program is made from the very functions in [[minigames/chess/1890-evening-chess-with-bobby.js]] and [[minigames/chess/1950-bobby-makes-human-mistakes-below-play-t.js]]. Every function they lean on has to be in the list. The last line is the worker's only habit: get a question, answer it with the same number on it.

**`chThink(f, …)`** asks. It makes the worker the first time, from a `Blob` (a file that exists only in memory), and returns a promise. `asks` holds who is waiting for which answer.

**`chBrainStop()`** is for when something goes wrong: the worker is dropped, and everyone still waiting gets their answer worked out on the page, as it was done before. The same happens in a browser that won't start a worker at all.

@@ "// #region his move"
**`chReply(H, ms)`** is the other side's turn. He takes at least 0.65 seconds over it, so it feels like a person.

The answer comes back later, and a lot can happen meanwhile: the game can be closed, or a move taken back. `H.asked` counts the questions, and `mine()` lets a move through only if this is still the game, the turn and the question it was for.
