---
title: Furniture in front
summary: Counters, stoves, tables and similar furniture are drawn again over whoever stands just behind them, so people look like they're behind the counter, not on top of it.
shots: map_farmhouse inn_town
---
In a top-down room, a person standing just above a counter would be drawn on top of it, looking as if they were standing on it. This short file fixes that in wooden rooms (inns, shops, houses).

@@ ^
`FG_TILES` lists the tile letters for furniture that should cover someone standing behind it: counters, stoves, tables and so on (the map uses Greek letters for furniture tiles).

@@ "layer('castleRender'"
A `castleRender` layer: first the room is drawn as usual (`cr4()`), then, in wooden rooms, the three tiles **just below** the player (the one directly below and its two neighbours) are checked. Any that are furniture are copied again from the room's texture (`ctex`) on top, shifted by the camera offset, so they cover the player's lower half. `done` makes sure a tile isn't drawn twice.
