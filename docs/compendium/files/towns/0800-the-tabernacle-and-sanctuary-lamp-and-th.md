---
title: The tabernacle, the sanctuary lamp and the Coralhaven docks
summary: Version 3.23 added the tabernacle behind the chapel's altar with its flickering red sanctuary lamp, and moved Coralhaven to the east shore of the Coral Reach with a new pier, a boardwalk and its own docks on the world map.
shots: map_chapel map_coralhaven
---
@@ ^
### The tabernacle and the lamp

The three tiles behind the altar become solid, and **`tabernacleArt(c)`** draws a small gold tabernacle there: a stepped gold roof (four rows, each 2 pixels narrower), a body with doors and a cross, and beside it the **sanctuary lamp**, a red glass on a hanging chain.

@@ "layer('castleRender', 'chapel@5440'"
**The lamp's flame** is drawn every frame on top (a [[hooks-and-layers|layer]] on `castleRender`): a red glow and a gold flame. Its brightness `fl` is the product of **two sine waves at unrelated speeds** (9 and 5.3 radians a second), which never quite repeat, so it flickers irregularly like a real flame. When it's brightest the flame grows a pixel taller.

@@ "const sd = CHAPEL_DAY[0],"
Sister Marisol gains a line explaining the lamp (inserted second, with `splice`).

@@ dockAt
### The Coralhaven docks

**`dockAt(tx, ty)`**: which dock a pier tile belongs to, the main port or the new Coralhaven docks (falling back to the port). The ship code uses it.

@@ coralhavenOnWorld
**Moving Coralhaven** (`coralhavenOnWorld`, a step in `WORLD_GEN_STEPS`). On the south-west isle, look at every **sand** tile for one where three tiles of open water run **north** or **west** of it, off the island, with two tiles of land behind it (so there's room for the town). Each candidate is scored: a penalty for facing west (8, against 3 for north), plus how far it is from the isle's centre line. The best one wins:

- **The town** is moved to the land tile behind the shore (one further up if facing west, so it isn't on the boardwalk); its old tile becomes grass, and forest on either side is cleared.
- Coralhaven's landmark is moved and given a new description.
- **The pier**: the first two water tiles become pier (`T_PORT`), recorded as `WORLD.swDock` with its direction and the water tile beyond, where a ship moors.
- **"Coralhaven Docks"** is added as a landmark on the pier.

Wrapped in `try … catch`, like all world additions.

@@ drawBoardwalkOnWorld
**The boardwalk** (`drawBoardwalkOnWorld`, a step in `WORLD_DRAW_STEPS`): planks are painted onto the shore tile in both animation frames, running towards the pier (lengthwise or crosswise depending on its direction), with posts at the end.

@@ "lc9 =>"
**Leaving Coralhaven** always sets you on the boardwalk by the pier, even with an older save that remembers where the town used to be: the position is set to the town before leaving (so the normal code is happy) and to the boardwalk afterwards.
