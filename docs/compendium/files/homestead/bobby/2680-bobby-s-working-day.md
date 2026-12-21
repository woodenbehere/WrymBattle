---
title: Bobby's working day
summary: Version 3.224 gave Bobby a timetable of chores: from coffee on the porch at 6 AM, through the coop, the barn, the fields, lunch, the hives, brewery and winery, to feeding the fish at 5 PM. He walks the farm's real paths between them (found by a breadth-first search), carries the right tool for each job, and goes indoors when it rains.
shots: map_farm
---
@@ ^
### The timetable

**`BOB_DAY`**: the jobs in order, each with a start time (`t`, minutes after midnight), a name (`k`), the tile he works at, a test for whether you've built the thing (`need`), whether it's **outdoors** (`out`), the **prop** in his hands, and a couple of lines he'll say there:

| Time | Job | Prop |
|---|---|---|
| 6:00 | coffee on the porch (sitting) | |
| 6:30 | the coop: collecting eggs | basket |
| 7:30 | the rabbitry | greens |
| 8:00 | the barn: milking | pail |
| 9:00 | the vines, if you've planted any | shears |
| 9:30–10:30 | three spots in the fields | hoe, can, hoe |
| 11:00 | the well | pail |
| 11:15 | the orchard | shears |
| 12:00 | lunch on the porch | |
| 1:00 PM | the beehives (not in winter) | smoker |
| 1:30 PM | the brewery | paddle |
| 2:45 PM | the winery | barrel |
| 3:45 PM | the aviary | bucket |
| 4:15 PM | the stable | brush |
| 5:00 PM | feeding the fish in the ponds | feed |

After 6:30 PM he goes in ([[homestead/bobby/1880-bobby-keeps-a-schedule-has-his-own-room.js]]).

@@ BOB_RAIN
**`BOB_RAIN`**: what he says when the rain has driven him inside.

@@ bobJob
**`bobJob()`**: the job for now: the **last one whose time has come**. If you haven't built that one (`need` fails), the **next** one you have; if none is left, the porch. If it's an outdoor job and **raining** (`wxRainy`, [[world/0440-sky-icon-moon-phases-weather-and-what-co.js]]), he works in the barn instead (or the brewery, or the porch, whichever you have), with his rain lines. `Object.assign({}, b, …)` makes a copy, so the barn entry itself isn't changed.

@@ bobPath
### Finding his way

**`bobPath(sx, sy, tx, ty)`**: a **breadth-first search** over the farm's tiles, the standard way to find a shortest path on a grid:

1. Start a queue `Q` with his tile, and a map `prev` of where each reached tile was reached **from** (keys are `y × 100 + x`, one number for each tile).
2. Take the first tile in the queue; for each of its four neighbours not yet reached and **walkable** (not solid, not a few other blocking tiles, though the porch boards, his chair and the goal itself are allowed), note where it came from and add it to the queue.
3. Because the queue is handled first in, first out, tiles are reached in order of distance, so the first time the goal is reached it's by a shortest route. Following `prev` back from the goal to the start gives the path, which is built backwards with `unshift`.

It returns `null` if the goal can't be reached.

@@ "bobbyRoute = function (x, y) {"
**`bobbyRoute`**, replaced: his evening walk to the door now follows a real path to the tile in front of it (the old version walked straight up and across, through anything).

@@ bobBusy
**`bobBusy()`**: true while anything is happening that he shouldn't walk off during: a dialogue, a cutscene, sitting on the porch, chess, or any of the minigame overlays (volleyball, the chat, chess, poker and others, found by their element ids).

@@ bobbyAtWork
**Arriving on the farm** (`bobbyAtWork`, a step of `farmNpcs`): he's already at the current job, sitting if it's the porch. His `talk` is wrapped (once, marked by `_jt`): at a job, there's a 60% chance he says one of that job's lines instead of opening the chat.

@@ "every("
**The day moving on**: every 0.7 seconds on the farm (`every(700, …)`), if he's free and not already sliding, he checks his job. If he isn't at it, he stands up and walks there by `bobPath`; at the end he sits if it's the porch, and faces towards the middle of the farm.

@@ bobbyWorkWalkStep
**Walking briskly** (`bobbyWorkWalkStep`, one of the steps of `wanderNPCs`): on top of the usual slide between tiles, his offset shrinks by another 22 pixels a second while he's walking, so he gets to work faster than the other characters stroll.

@@ "layer('castleRender', 'farm@15230'"
### Props and a little life

After the farm is drawn, if Bobby is at a job (not sitting or walking), the job's prop is drawn by his hand in rectangles, relative to his position on screen (`S.camOff`), each with a small animation from the clock `t`:

- **basket**: eggs in a basket and **grain** falling in arcs (`u`, a 0-to-1 loop, moves each grain along its path; five grains offset by a fifth each).
- **pail**: a milk pail with a white surface.
- **hoe**: a handle drawn as a line, the blade going up and down on a sine wave, with clods of earth when it comes down.
- **can**: a watering can and drops falling from its spout.
- **shears**: two blades, red handles, and clippings now and then.
- **smoker**: a bee smoker with **puffs** that rise, drift and fade (their opacity is `1 − u`), and four **bees** circling (sines and cosines at different speeds make a wandering loop).
- **paddle**: a brewing paddle stirring, with steam rising.
- **barrel**: a small barrel with two iron hoops.
- **brush**: a grooming brush going back and forth.
- **greens**: carrots with their tops.
- **bucket**: a feed bucket.
- **feed**: a sack, pellets thrown either side, and white **ripples** on the water where fish rise.
