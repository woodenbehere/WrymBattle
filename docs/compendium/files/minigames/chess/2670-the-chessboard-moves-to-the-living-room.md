---
title: The chessboard moves to the living room
summary: Bobby walks between his room, the living room and the front door on a schedule, and the board sits in the living room.
shots: evening-livingroom chess
---
Version 3.223 moved the chessboard from Bobby's room to the farmhouse living room, and made Bobby walk his evening routine: in the front door, to his chair by the board, and off to bed. This page goes section by section.

@@ ^
v3.223 moved the board to the living room. Fixed spots: the board (7, 11), Bobby’s chair (7, 10), his bed (31, 1) and the front door (6, 14). `FH_WALK` holds Bobby while he’s walking between them.

@@ "const M = MAPS.farmhouse,"
The farmhouse map again: the old table in Bobby’s room becomes a plain tile (`'ʊ'`), the board goes in the living room, and (v3.229.3) a chair on each side: `'ι'` above for Bobby and `'ο'` below for you, if those floor tiles are free.

@@ lrBobTalk
What Bobby says by the board, and the farmhouse’s list of people again: while he’s walking, the walking Bobby replaces the standing one; otherwise, when he’s in for the evening, he’s seated in his chair facing the board (`sit: true`), once (`_lr` marks that it’s done).

@@ fhWalk
**fhWalk(from, to, last, done)** starts Bobby walking: it finds a path between two tiles (the horse’s path-finder, reused), adds an optional last step, and creates a temporary walking Bobby with his own lines.

@@ farmhouseWalkStep
Each frame (`farmhouseWalkStep`, one of the steps of `wanderNPCs`, which moves people around), the walking Bobby takes his next step once he has finished sliding into the current tile (`ox`/`oy` are his leftover pixel offset). He waits if you’re standing in his way, faces the way he walks, and when the path runs out the walk ends and `done()` runs.

@@ "// #region while you're in the house: Bobby comes in the front door and heads for the…"
Every half second (`every(500, …)`), while you’re in the farmhouse, it checks Bobby’s routine: out, in for the evening, or asleep. When that changes, he walks it: in the front door to his chair, from his chair to bed at bedtime, and from bed out to the porch in the morning, with a line and a door sound.
