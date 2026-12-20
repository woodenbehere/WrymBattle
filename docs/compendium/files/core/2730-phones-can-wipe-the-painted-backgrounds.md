---
title: Checking the newer painted backgrounds
summary: The same wiped-texture problem for the street scenes, the hand-painted farmhouse, the dungeon backgrounds and the airship art, plus a limit on how many street backgrounds are kept.
---
The earlier checks ([[core/1310-phones-can-throw-away-big-off-screen-ca.js]]) only knew about the world and the castle texture. Later versions added more painted backgrounds, each cached in its own place, so version 3.226.1 checks those too. Here a lost picture isn't repainted straight away: it's simply **removed from its cache**, and the code that draws it paints it again the next time it's needed.

@@ ^
**`blank(cv)`** checks three pixels (at 10%, 50% and 90% across the diagonal) rather than one, because some of these pictures have transparent edges. Only if all three are empty is it blank. A missing canvas counts as blank; an error reading it (a canvas that can't be read) does not.

@@ "let lastChk = 0;"
**`chk(force)`**, at most once a second unless forced: removes blank street backgrounds from `ST.cache`, blank farmhouse art from `HOMEART`, and a blank dungeon background (`S.dunBg`).

@@ "layer('castleRender'"
It runs as part of drawing any building or street (the once-a-second limit keeps it cheap).

@@ "const wake = () => {"
**When the app comes back** (visible again, shown from the back/forward cache, or focused), the big airship and ship pictures (`BIGART`, `SHIPART`, `SHIPGROUND`) are simply dropped to be repainted, and a forced check runs.

@@ "const ord = [];"
**Keeping memory down.** Each street's painted background is big. `stPaint` is wrapped to remember the order streets were painted, and to keep only the last four: older streets' backgrounds are deleted from the cache. A town with many streets would otherwise pile up pictures until the phone started throwing them away.
