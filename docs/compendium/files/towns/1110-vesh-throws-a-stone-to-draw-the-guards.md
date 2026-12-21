---
title: Throwing a stone to draw the guards
summary: Version 3.57 gave Vesh a way to deal with guards: throw a stone the way he's facing, and every guard within earshot walks over to investigate, looks around, then returns to their beat. A small piece of guard AI with three phases: go, look and back.
---
@@ ^
**Which way Vesh faces** (`castleUpdate`): after each movement step, the direction he just moved is stored as a unit vector (`S.lastDir`: the movement divided by its length). The stone's cooldown also counts down here.

@@ throwStone
**`throwStone()`**: only out alone, and not more often than every 2.5 seconds. The stone's path is traced forward from Vesh in 4-pixel steps, up to 22 steps (88 pixels, 5½ tiles), stopping at the first wall or doorway: a simple **ray march**. Fewer than 3 steps means a wall is in the way. Otherwise the throw is recorded for drawing (`S_STONE`) and lands after 0.52 seconds.

@@ stoneLand
**`stoneLand(x, y)`**: every guard within **9 tiles** of where it lands hears it and starts investigating (`n.inv`, phase `go`). A guard's patrol area (`wander`) is set aside in `_w` while it does, and its starting tile remembered. Sleepers within 4 tiles stir a little (inside a house). The message says how many guards turned.

@@ "const stoneFree = (tx, ty, n) =>"
**`stoneFree`**: can a guard step onto this tile? Not a wall, doorway, Vesh's own tile, or anyone else's.

@@ stepToward
**`stepToward(n, gx, gy)`**: one step towards a goal. It tries the **longer** axis first (if the goal is further away sideways, step sideways), then the other; if both are blocked it fails. Setting `ox`/`oy` to minus a tile makes the sprite slide smoothly from its old tile to the new one. This **greedy** step isn't true pathfinding; a guard can get stuck behind a wall, which is why the AI counts failures.

@@ guardsInvestigate
**The investigation** (`guardsInvestigate`, one of the steps of `wanderNPCs`), one decision per guard whenever it has finished sliding and its timer is up:

1. **Go**: a step towards the sound every 0.42 seconds. Arriving within one tile, or failing 5 times, it starts looking.
2. **Look**: turns to face the other way every 0.8 seconds for 5.5 seconds.
3. **Back**: steps towards its patrol area (the nearest point of the rectangle, or its centre) every 0.6 seconds. Once inside (or after 9 failures) it resumes its normal patrol.

@@ "layer('castleRender', 'castle@6543'"
**Drawing** (a [[hooks-and-layers|layer]] on `castleRender`):

- **The stone in flight**: a grey dot moving in a straight line plus an **arc**: `− sin(q × π) × 14` lifts it up to 14 pixels at the halfway point and back down, and a dark shadow follows the straight line beneath it, which is what makes it read as a throw.
- **The landing**: a fading ring growing from 3 to 13 pixels, and the stone on the ground.
- **A yellow "?"** bobbing above each guard who's investigating (not when it's walking back).
