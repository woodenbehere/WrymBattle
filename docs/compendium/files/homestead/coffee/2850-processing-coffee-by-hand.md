---
title: Processing coffee by hand (minigame)
summary: Version 3.235's coffee-processing minigame, and the general step runner it is built on (the roastery and the sugar mill use it too). You pick only the ripe cherries, choose the washed or the natural method (which changes the steps that follow), then pulp, ferment, wash and dry, or spread and sun-dry, and finally hull, winnow and sort the beans. Every step teaches what real coffee farmers do.
shots: overworld
---
@@ ^
**`PRG`**: the running game, or `null`.

@@ prRun
### A general step runner

**`prRun(cfg)`**: a runner for any list of steps (first written for the sugar mill, [[homestead/sugar/2830-making-sugar-by-hand.js]], then made **general**), so any list of steps can be played: `cfg` gives the title, the list of step names, the step definitions (`defs`), a background for the summary (`bg`), a `finish(quality)` that returns what to show at the end, and an optional `close`. It also takes `leave` (the ✕ button's label), `scoreOr` (count a step with no score as this), `summary` (draw the result card's middle yourself) and `close(done, quit)`. The sugar mill, the coffee steps and the roaster all run on it.

- **The overlay**: the canvas, the step title, the lesson card, a message line, the buttons and a quit button, fitted over the game canvas (and re-fitted when the window is resized).
- **Touch on the canvas**: converted to game pixels. The canvas is shown with `object-fit: contain`, which can leave **bars** at the sides or top, so `pt` works out the actual scale (the smaller of width and height ratios) and the offset of the picture inside the element before converting.
- **Buttons**: one listener on the button area (event delegation). A button marked as **hold** sets `s.hold` while it's pressed and clears it on release, cancel or the finger leaving; others call `act`.
- **The loop**: `requestAnimationFrame` with a real time step `dt` (capped at 0.05 s, so a pause doesn't jump), calling `prTick` and `prDraw`; errors are noted rather than stopping the loop.

The one addition: a step's `init`, `act` and `draw` are also given the runner itself (`G`), so a step can **change the steps that follow**, which the coffee method choice does.

@@ prNext
**`prNext()`**: records the step's score (a step can set `null` to not count, as the method choice does; with `scoreOr`, a missing or zero score counts as that instead), moves on, and shows "Coffee · Step 3 of 8 · Pulp" and the lesson card.

@@ prBtns
**`prBtns()`**: rebuilds the buttons only when their list changes.

@@ prTick
**`prTick(dt)`**: runs the step, shows messages for a couple of seconds, and moves on after a finished step's ending line.

@@ prDraw
**`prDraw()`**: scales by 3 and draws the step or the summary.

@@ prFinish
**`prFinish()`**: the **quality** is the average step score; `finish` turns it into goods and returns the heading, lines, note, button label and a little picture.

@@ prDrawSummary
**`prDrawSummary`**: the room behind, a panel with one to three **stars** (above 0.6 and 0.85), each a ten-point polygon alternating between an outer radius of 8 and an inner one of 3.4; then the game's own `summary`, the lines, and the picture.

@@ prEnd
**`prEnd(quit)`**: tidies everything up, including the resize listener, then calls `close`. `prBtns` rebuilds the buttons only when they change (compared as JSON text), since replacing them every frame would interrupt a held press; `prTick` runs the step, shows a step's message for 2.6 seconds, and when the step is done shows its ending line, counts down, then goes to the next.

@@ "layer('tickClock', 'proc-minigame'"
The clock stops while it runs.

@@ gcBg
### The scenery

**`gcBg`**: the grove behind the steps: a sky, a row of shade trees with leafy crowns (clusters of circles), and the ground with tufts of grass.

@@ gcBranch
**`gcBranch(c, cherries, t)`**: a coffee branch swaying across the screen, with **paired leaves** along it (both sides of each node, as on a real coffee plant), and the cherries hanging from it, each coloured by its kind: green, yellow, orange or deep **red**, with a shine.

@@ GC_STEPS
### The steps

**Selective picking**: 16 cherries on the branch, 9 red and the rest green, yellow or orange, in a random order (drawn one by one out of a pool, so every arrangement is equally likely). **Tap** the red ones. Tapping an unripe one shakes it, with a message, and costs 15% of the score. The lesson: cherries on one branch ripen at different times, so real pickers go over the same bush again and again.

@@ "method: {"
**Choose a method**: two pictures and two buttons. **Washed** inserts four steps after this one (pulp, ferment, wash, dry the parchment); **natural** inserts two (spread, dry in the sun), with `splice` into the runner's step list. This step doesn't score.

@@ "depulp: {"
**Pulp** (washed): **hold** to turn the depulper's crank; keep the speed in the band (too fast nicks the beans). Scored by time in the band. Drawn: cherries in the hopper, the spiked drum turning, red pulp out one chute and pale beans out the other.

@@ "ferment: {"
**Ferment** (washed): the hours go by in the tank. **Rub a handful** to feel the beans: **slimy** before 16 hours, **gritty like clean pebbles** from 16 to 30 (ready), **sour** after. **Drain** when they're ready. After 44 hours it's gone sour by itself. This is how it's really judged: by feel, as the sticky layer (**mucilage**) breaks down.

@@ "wash: {"
**Wash and float** (washed): beans flow along the channel; light, bad **floaters** bob on top. **Tap** six of them to skim them off; quicker is better.

@@ "spread: {"
**Spread the cherries** (natural): four heaps on the drying beds. Tap each three times to spread it flat (heaped cherries stay wet in the middle and go mouldy).

@@ "dryn: {"
**Dry in the sun** (natural): the cherries start at 60% moisture and dry in the sun. **Mould** creeps up all the time, so you **rake** to knock it back. Every 9 seconds **rain** comes, with a one-second warning: uncovered, the cherries get wetter and mould faster, so **cover** them, and uncover again after (covered, they don't dry). **Stop** between 9.5% and 12.5% moisture for full marks (real coffee is dried to about 11%); mould costs score, and at full mould the batch is spoiled. The rain is drawn as a grey wash and slanting streaks.

@@ "dryw: {"
**Dry the parchment** (washed): the same, without mould (the fruit is already off), starting at 50%.

@@ "hull: {"
**Hull and winnow**: **pound** the mortar eight times to crack the husks (the pestle drops with each), then **hold** to toss the beans in the basket in the breeze until the chaff has blown away. Drawn differently for washed (papery parchment) and natural (dark dried fruit) beans.

@@ "sort: {"
**Sort**: 32 beans on the table, 6 of them bad (black, broken or bug-bitten, chosen at random with a `Set` so there are exactly six different ones). **Tap** the bad ones; tapping a good one costs score. "Specialty grade" if you get them all without a mistake.

@@ gcStart
### Starting it

**`gcStart()`**: up to 30 lbs of cherries. Steps: pick, the method (which adds its own steps), hull and sort. At the end, the cherries become green coffee at **one pound per five of cherries**, adjusted by quality, into the farm's crates. The grove has now **learned**, so it can process on its own, using the method you chose.
