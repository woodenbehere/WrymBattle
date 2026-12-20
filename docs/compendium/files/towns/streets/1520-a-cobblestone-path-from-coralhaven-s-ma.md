---
title: A cobblestone path to the church door
summary: A small fix: a stone path from Coralhaven's main walkway to the chapel door.
shots: map_coralhaven
---
@@ ^
Coralhaven's `build` is wrapped once more: grass (`g`) along row 16 from x = 16 to 25, and the tile in front of the church door, become stone path (`s`). Only grass is changed, so nothing else on that row is overwritten. **`grid = null`** forgets the cached map so the next visit rebuilds it with the path.
