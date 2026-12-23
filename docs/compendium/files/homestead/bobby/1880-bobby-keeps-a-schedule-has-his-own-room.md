---
title: Bobby's schedule, his room and volleyball
summary: Version 3.159 gave Bobby, the old farmhand, a day: he works the yard from 6 AM to 6:30 PM, walks to the farmhouse door at dusk, spends the evening in his own room in a new east wing and sleeps from 10 PM. East of the house is a sand court where the lead hero can play him at volleyball, a complete side-view minigame with physics and a computer opponent.
shots: map_farm map_farmhouse night-farm
---
@@ ^
### The schedule

Both tests read the game clock (`S.flags.clock`, minutes since the start; `% 1440` gives the time of day):

- **`bobbyIn()`**: from 6:30 PM (18 × 60 + 30 = 1110 minutes) until 6 AM, he's indoors.
- **`bobbyAsleep()`**: from 10 PM until 6 AM, he's in bed.

@@ bobbyOutdoors
**Outdoors** (`bobbyOutdoors`, a step of `farmNpcs`): while he's indoors, Bobby is filtered out of the yard's characters.

@@ "const M = MAPS.farmhouse,"
### His room: the east wing

The farmhouse map is **widened** to 34 tiles and given a new room. Its `build` is wrapped: column 23 becomes a wall (`` ` ``) with two doorways (rows 3 and 11), columns 24 to 32 a plank floor (`ʊ`), and ten of his things are placed, each with its own symbol. All are solid (`C_BLOCK`).

@@ BOBBY_THINGS
**`BOBBY_THINGS`**: what you read when you walk into each: the coat pegs, forty years of almanacs, his **runner-up volleyball cup** (which explains why he plays), the bed and its patchwork quilt, the portrait with the prize pumpkin, the rocking chair, the banjo, the fishing rod with a note about the big one in Willow Pond, the empty dog bed of **Biscuit**, and jars of saved seed. They're the writing that makes him a person, and they tie into other parts of the game (fishing, the barn dances).

@@ "layer('interact', 'farmhouse@9444'"
Walking into one shows its text (unless a person stands there).

@@ bobbyRoomTiles
**Painting the room** (`bobbyRoomTiles`, one of `drawExtraTile`'s extra tiles) (16 × 16 tiles drawn with `f(colour, x, y, w, h)` rectangles): the plank floor with dark seams every 5 pixels and a lighter board offset by position, a **rug** in the middle of the room (red with a gold border, tiles 26 to 30 by 6 to 8), and each of the ten things drawn in a few rectangles: hat and coat on pegs, a shelf of almanac spines, the cup with its shine, the two-tile bed with the quilt's coloured squares, the portrait in a frame, the rocking chair's curved runners, the banjo's round body and neck, the rod and tackle box, the dog bed with its rope toy, the shelf of seed jars.

@@ "d = Object.getOwnPropertyDescriptor(M, 'npcs');"
**Bobby indoors**: the farmhouse's list of characters is a **getter** (worked out each time it's read), so it's wrapped with `Object.defineProperty`, keeping the old getter and adding Bobby: in bed and snoring after 10 PM (`sleep: true`, drawn lying down), otherwise by the rocking chair with one of five evening remarks.

@@ "let st = '';"
### Leaving and arriving while you watch

A **once-a-second timer** (`every(1000, …)`, on the main loop's clock, so it sleeps with the game) keeps a short label for where Bobby should be (`in`, `inz`, `out`). When it changes while you're on the farm:

- **Dusk**: he says he's done for the day and walks to the door (below); when he gets there the yard's character list is rebuilt without him, with a door sound.
- **Dawn**: the list is rebuilt with him, he's put at the farmhouse door, and walks the same route **backwards** to his spot.

Otherwise, on the farm or in the farmhouse, it just refreshes the character list (unless he's mid-walk), so he appears or disappears at the right time.

@@ BOBBY_DOOR
**`BOBBY_DOOR`** is the farmhouse door he goes in by. **`bobbyWalk`** stores a walk, a list of tiles, and stops his usual wandering. The tiles come from `bobbyRoute` ([[homestead/bobby/2680-bobby-s-working-day.js]]).

@@ bobbyWalkStep
**Walking it** (`bobbyWalkStep`, one of the steps of `wanderNPCs`): each time he has finished sliding into his last tile (`ox`, `oy` back to 0), he takes the next one: his tile is set to it, and his offset set to minus one tile in the direction moved, which the usual movement code then slides back to zero, so he glides. He **waits** if you're standing on his next tile, and the walk is dropped if you leave the farm.

@@ bobbyBackHome
**`bobbyBackHome`** (a step of `farmNpcs`): coming back to the farm with no walk going, Bobby is put back at his spot (15, 13).

@@ VB_X0
### The volleyball court

The farm's `build` turns grass inside a 7 × 3 rectangle east of the house into sand (`ɤ`), with the column at 30 being the net (`ʋ`, solid). Painted as sand with a few darker grains, white boundary lines on the outer edges, and the net drawn as a white band with posts on the end tiles and a mesh of dark lines in between.

@@ "layer('interact', 'farm@9492'"
Walking into the net offers a game, first to 7, with your record against him if you've played; after dusk the net is just swaying in the breeze.

@@ "let VB = null;"
### The game

**`vbStart()`**: a 256 × 144 canvas laid over the game's own (same size, so the pixels match), with a score line, a message line and a quit button. The state `VB`:

- `p`: you, the lead hero (the first one standing), at x 64 on the left; `a`: Bobby at 192 on the right, with a target `tx` and a thinking timer. For both, `h` is the height of a jump and `vy` its speed; `cd` is a cool-down after hitting the ball.
- `b`: the ball's position and velocity.
- Up to four other heroes as the **crowd** on the sideline.
- `sc`: the score, `serve`: who serves.

**Touch**: a finger down jumps, and dragging moves you towards it (the pointer position is converted to game pixels, `pt`). After the game, a tap finishes. A random opening line from Bobby. The loop runs on `fixedLoop` ([[core/0080-helpers-timing-fx-particles.js]]): 60 steps a second whatever the screen's refresh rate, and a draw per frame.

@@ vbServe
**`vbServe(side)`**: the ball above the server's spot, drifting slightly towards the net; the game holds still for 40 steps before it drops.

@@ vbJump
**`vbJump(P)`**: only from the ground, an upward speed of 3.3.

@@ vbHit
**`vbHit(P, side)`**: the ball **touches** a player if it's within 12 pixels of their head (`cy`, 9 pixels above their feet, raised by the jump). Then:

- The direction from head to ball (`nx`, `ny`, a unit vector) sets the bounce, at speed 3.4 (3.9 in the air), plus a push towards the other side (`side`: +1 for you, −1 for Bobby); it always goes **up** by at least 2.4.
- **A spike**: in the air, within 40 pixels of the net, with the ball above the net: the ball is driven flat and fast over it.
- The ball is moved to just outside the head, so it can't be hit twice in a row, plus a cool-down of 10 steps.
- When **you** hit, Bobby's next guess gets an **error** of up to ±20 pixels (±30 for an airborne hit); this is what lets you beat him. When he hits, his error is cleared.

@@ vbStep
**`vbStep()`**, one step of the game:

- **You** move 2 pixels a step left or right (keys, or towards your finger), kept on your side.
- **Bobby thinks** every 6 steps: he **simulates the ball's flight** forwards (up to 160 steps, with gravity and wall bounces) to find where it'll come down, and aims 5 pixels to the right of that (so he hits it back towards the net), plus his error. If the ball isn't heading his way, he goes back to the middle of his side. He moves at most 1.35 pixels a step, a little slower than you, and jumps (18% of the time) when a falling ball is in reach above him.
- **Jumps**: height rises by `vy`, which falls by 0.17 a step (gravity), landing at 0.
- **The ball**: gravity of 0.09 a step; bouncing off the side walls (losing a fifth of its speed); hitting the **net** below its top sends it back on its own side; landing on the **top** of the net bounces it up. Then both players' hits are checked.
- **A point**: when the ball reaches the ground, the side it landed on loses; the winner serves next. A pause of 80 steps, a sound and a message (the party cheers and jumps if it was yours). At 7 the game is over: your record (`S.flags.vball`) is updated and saved, with a victory jingle if you won.

@@ vbDraw
**`vbDraw()`**: sky with a lighter band, three blocky clouds drifting slowly (wrapping round), a hedge and fence, grass, and the sand court with its lines. The net: a post, mesh of dark lines and a white top band. Shadows under both players that **shrink** as they jump, then the hero (facing right) and Bobby; the crowd bounce on a sine wave while cheering (`cheer` fades over time). The ball: a shadow on the ground, a white circle with yellow and blue seams. The score and message are HTML text, only changed when they change (`_sc`, `_m`), since touching the page each frame is slow. Before the first point, the controls are shown.

@@ vbEnd
**`vbEnd(quit)`**: stops the loop and removes the overlay; quitting mid-game gets a remark.

@@ "window.addEventListener("
**Keys** while playing: left/right or A/D to move, Space, Up, W, Enter or Z to jump, Escape to quit. They're caught **first** (the `true` means the capture phase) and stopped, so the rest of the game doesn't also react to them.
