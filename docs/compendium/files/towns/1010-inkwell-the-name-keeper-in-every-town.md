---
title: Inkwell, the name-keeper
summary: Version 3.40 let you rename the heroes. Their chosen names are stored in the save and applied on loading; Inkwell, a little scribe, appears in every town near the entrance (found with a breadth-first search) to keep the book of names.
---
@@ ^
**`INK_TOWNS`**: the seven towns where Inkwell appears; `INK_SPOT` remembers where he stands in each.

**`applyNames()`**: each hero's name is the chosen one (`S.flags.names`) or the class's default (`heroDefault`).

@@ "lg =>"
After loading a game, the names are applied and the party and menus redrawn.

@@ inkSpot
**`inkSpot()`**: where Inkwell should stand in this town: the nearest suitable spot to the entrance. It's a **breadth-first search** (BFS): starting at the entrance, it visits tiles in rings of increasing walking distance (a queue, `q`: take from the front with `shift`, add neighbours to the back, never visiting a tile twice thanks to `seen`). The first tile that is at least 3 steps in, open, and has **all eight neighbours open too** (so he never blocks a narrow lane) is the answer, remembered for next time.

BFS finds the *walking* distance rather than a straight-line one, so he isn't placed behind a wall that looks close.

@@ "const INK_LINES = ["
A few things he says before you ask about names.

@@ inkwellArrives
**Placing him** (`inkwellArrives`, called by `enterInterior`): on entering one of the towns, if he isn't already there, Inkwell is added at his spot, free to **wander** a 10 × 6 area around it. Like the other townsfolk he goes home at dusk (`homeTime`), so he's shown only by day or while walking home (`_leaving`). Talking to him gives a line; a **double tap** opens the book ([[towns/1020-only-a-double-tap-on-inkwell-opens.js]]).

