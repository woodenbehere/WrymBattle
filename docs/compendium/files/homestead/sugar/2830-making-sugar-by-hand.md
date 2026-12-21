---
title: Making sugar by hand (minigame)
summary: The sugar-making minigame, also from version 3.234. It walks through every real step of making cane sugar, each its own small game with a lesson card: cut and haul the cane, crush it at a steady crank, clarify the juice with lime and skim the scum, ladle it down the kettle train at the right moment, find the strike with the cold-water test, spin out the molasses, and (with the char filter) refine it white. Your scores across the steps set the quality of the batch.
shots: map_farm
---
@@ ^
### Drawing kit

The minigame draws on its own canvas with smooth (not pixelated) shapes, at 768 × 432, three times the game's 256 × 144, so every coordinate below is in game pixels and the canvas is scaled up 3× (`setTransform(3, …)`). **`SM_INK`** is the outline colour. **`smShape`** fills and outlines the current path; the helpers build a path and call it:

@@ smRR
- **`smRR`**: a rounded rectangle (`roundRect`).

@@ smCirc
- **`smCirc`**, **`smEll`**, **`smPoly`**: a circle, an ellipse, a polygon from a list of points.

@@ smLine
- **`smLine`**: a stroked line through points, with round ends and joins.

@@ smMix
- **`smMix(a, b, t)`**: blends two `#rrggbb` colours, `t` of the way from `a` to `b` (each of red, green and blue read from its two hex digits, mixed, and written back). This is how the syrup darkens smoothly as it cooks.

@@ smLabel
- **`smLabel`**: bold text with a dark outline (stroke, then fill), so it reads over anything.

@@ smGauge
**`smGauge(c, x, y, w, v, lo, hi, label)`**: a bar with a **green band** from `lo` to `hi` (the right range) and a yellow **needle** at `v`. Several steps are about keeping the needle in the band.

@@ smRoomBg
**`smRoomBg`**: the mill interior behind the machines: vertical planks in two shades, a window with sky and greenery, a soft **beam of sunlight** falling from it (a pale, nearly transparent trapezoid), and a stone floor laid in staggered courses.

@@ smFieldBg
**`smFieldBg`**: outdoors for the cutting: a sky with a sun and drifting clouds (circles moving with the clock, wrapping at 300 pixels), two layers of rolling green hills (polygons), and tilled soil flecked with clods.

@@ smCane
**`smCane(c, x, yb, h, lean, ripe, cut)`**: one stalk, drawn segment by segment: jointed (a darker ring at each node), leaning slightly, with long arching leaves and, when ripe, a feathery tassel; cut, it's just a short stump.

@@ SMG_STEPS
### The steps

Each step is an object with a `title`, a `teach` card (the real-world lesson, shown at the bottom left), and functions: `init(s)` sets up its state, `update(s, dt)` runs it, `draw(c, s, t)` paints it, and optionally `tap(s, x, y)` (a touch on the canvas), `btns(s)` (its buttons, each `[action, label, disabled, hold]`) and `act(s, a)` (a button pressed). A step finishes by setting `s.score` (0 to 1), an ending line `s.end` and `s.done` (how long to show it). Splitting the game into **one object per step with the same functions** is what lets the loop below run any of them without knowing which it is.

**Cut and haul**: six stalks swaying in the field. **Tap** each to cut it, with a swish and the stalk flying in an arc into the cart (its position along the arc is `fall`, 0 to 1; up and down by `sin(fall × π)`, turning a quarter-turn as it goes). A clock of **hours since cutting** starts with the first cut (1.4 game hours per second) and the **sugar left** in the cane falls once it passes 2 hours. When all are cut, **Haul it** to the mill: the score falls with every hour past 6. The lesson: cut low where the sugar is, and get it to the mill fast.

@@ "crush: {"
**Crush**: **hold** the crank button. The speed `sp` rises while you hold and falls when you let go. Between 0.4 and 0.75 (the band) the juice flows well; slower trickles; over 0.82 the **rollers jam** for a second. The score is how much of the time you kept it in the band. Drawn: the iron frame, three turning rollers (`ang`), cane going in and **bagasse** coming out, juice filling the trough, and the gear and crank.

@@ "clarify: {"
**Clarify**: first **add a pinch of lime** (the juice swirls milky); then the fire heats it (a thermometer climbs). Above 170°F, **scum** rises in blobs (no more than three at once, six in all), and you **tap** each to skim it with the paddle. Mud settles at the bottom of the cut-away tank. The score is for being quick. Drawn: the brick firebox and flames, the copper tank cut away to show the layers, the thermometer, the lime crock.

@@ "boil: {"
**Boil down**: four kettles from biggest to smallest. The **cook gauge** for the current kettle fills (faster with a hotter fire); **ladle it on** to the next kettle when the needle is in the band around 0.62. Early leaves work for the next kettle, late scorches it. The fire dies down by itself, so you **feed bagasse** to keep it hot. Each ladle is scored by how close it was, and the step's score is their average. The syrup in each kettle is drawn **darker** than the one before (green to amber), with bubbles and steam.

@@ smStage
**`smStage(T)`**: what a drop of syrup at temperature `T` (°F) does in cold water: below 228 it dissolves (0), then a **thread** (1), **soft ball** (2, from 235 to 246), **hard ball** (3, up to 268), and **soft crack**, brittle threads that snap (4). These are the real candy-making stages: soft ball is 235–245°F, hard ball 250–265°F, the crack stages start near 270°F (hard crack proper is 300–310°F). Past 290 the step ends with the syrup scorching.

@@ "strike: {"
**The strike**: the syrup's temperature climbs by itself (slower once it's past 230). **Test a drop**: it falls into a glass of cold water and does what its stage does (melting away, a thin thread, a soft round ball, a hard ball, a glassy crack), with a line saying what it means. **Strike!** pours it off: a soft ball scores full marks, one stage either side about half, anything else a quarter. Wait past 290 and it **scorches**. A thermometer at the side is marked with the stages, and the syrup colour darkens with the heat (`smMix`).

@@ "spin: {"
**Grain and spin**: first the syrup **grains** in the cooler (crystals growing, a couple of seconds). Then **hold** to spin the centrifugal: the speed must stay in the band (0.55 to 0.85); above 0.97 it **wobbles**. In the band, molasses is flung out (drawn as drops flying from the drum into the pail below) and the sugar in the basket turns from dark to golden. Scored by time in the band.

@@ "refine: {"
**Refine** (only with the char filter): **hold** to pour dissolved sugar into the top of the charcoal column; it drains by itself. Keep it from **overflowing** (each second spilled costs score). While there's syrup in the column, **clear** syrup drips out of the bottom and white crystals build up.

@@ smStart
### Running the game

**`smStart()`**: needs 6 stalks. An overlay over the game screen with the canvas, the step title, the lesson card, a message line, the buttons and a quit button. The steps are the six, plus refining if you have the filter. Up to `MILL_BATCH` stalks go in.

- **Touch on the canvas**: converted to game pixels. The canvas is shown with `object-fit: contain`, which can leave **bars** at the sides or top, so `pt` works out the actual scale (the smaller of width and height ratios) and the offset of the picture inside the element before converting.
- **Buttons**: one listener on the button area (event delegation again). A button marked as **hold** sets `s.hold` while it's pressed and clears it on release, cancel or the finger leaving; others call `act`.
- **The loop**: `requestAnimationFrame` with a real time step `dt` (capped at 0.05 s, so a pause doesn't jump), calling `smTick` and `smDraw`; errors are noted rather than stopping the loop.

@@ smNext
**`smNext()`**: records the finished step's score, moves on (or finishes), sets up the next step's state, title and lesson.

@@ smBtns
**`smBtns()`**: rebuilds the buttons only when they change (compared as JSON text), since replacing them every frame would interrupt a held press.

@@ smTick
**`smTick(dt)`**: runs the step; shows a step's message for 2.6 seconds; when the step is done, shows its ending line, counts down, then goes to the next.

@@ smDraw
**`smDraw()`**: scales by 3 and draws the step (or the summary).

@@ smFinish
**`smFinish()`**: the batch's **quality is the average of the step scores**. The cane is taken from the crates and the yield worked out with that quality ([[homestead/sugar/2820-sugarcane-and-the-sugar-mill.js]]) and added. The mill is now **learned**, so it can run batches on its own from now on.

@@ smDrawSummary
**`smDrawSummary`**: a panel with one to three **stars** (above 0.6 and 0.85), each a ten-point polygon alternating between an outer radius of 8 and an inner one of 3.4; what the cane became; and sacks and a barrel.

@@ smEnd
**`smEnd(quit)`**: stops the loop, removes the resize listener (unlike Bobby's chat, this one is tidied up) and the overlay; quitting leaves the cane on the rack.

@@ "layer('tickClock', 'sugar-minigame'"
**The clock stops** while you work. The overlay's **styles** are added once as a `<style>` element: full-screen black behind, the step title at the top centre, the lesson card in a serif font on parchment at the bottom left, big touch-friendly buttons stacked at the bottom right (lit up while held).
