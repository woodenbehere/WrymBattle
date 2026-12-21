---
title: The mine lift, and Ironhold's new houses
summary: A lift on every Deepdelve level and in Ironhold that takes you to any level you've reached; it finds itself a spot on each generated level. Plus more homes for Ironhold.
---
Climbing five levels every time gets old. Version 3.7 added a lift.

@@ ^
**`LIFT_STOPS`**: its stops and their names. The lift itself is drawn as a "monster" sprite (`MON.lift`): a wooden frame, chains, a cage and a gold lever. Using the monster sprite system for a static object saves writing a separate drawing path; it's a sprite with 1 HP that's never fought.

@@ liftSpot
**`liftSpot(M)`: where to put the lift** on a generated level. The answer is remembered (`M.liftAt`). In Ironhold it's fixed beside Gorrim. Elsewhere a **breadth-first search** from the level's entrance looks for the first tile 2 to 6 steps away where the tile and the one below it are walkable, not stairs or a link, and **all 8 neighbours are open**. That way the lift never blocks a corridor and you have room to step off it. If none is found, two tiles above the entrance.

@@ liftNpc
**`liftNpc(M)`** adds the lift to the map's people (once), so talking to it opens the menu.

@@ liftMenu
**`liftMenu()`** lists the levels you've **seen** (and Ironhold once Gravemaw is dead), except this one. Choosing one:

- **The ride:** a 0.9-second effect: the screen darkens and lightens again (`sin(p·π)`), with two cables running down the middle.
- **Arriving:** halfway through, while it's dark, you're moved to the lift on the chosen level (`ensureMap` builds it if it hasn't been visited this session) and told where you are.

@@ liftStop
**Entering a lift level** (`liftStop`, called by `enterInterior`) marks it as seen and makes sure it has its lift.

@@ "const IRON_HOUSES = ["
**Ironhold's upper ward and south lane**: five more homes (more doors for Vesh to visit at night), each with a line of description.
