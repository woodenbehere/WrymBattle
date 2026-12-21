---
title: Archery
summary: Bows for Ilse once she's a High Cleric, ten kinds of arrow for battle, the fletcher's crate, and the archery range at the homestead: nine arrows at three distances, with draw, sway, wind and a first-person bow.
shots: archery map_farm
---
Version 3.176 gave Ilse a second way to fight. Once promoted to High Cleric she can use **bows**, and an archer's Fight command becomes **Shoot**, with special arrows for elements and effects. To practise, there's an **archery range** on the homestead's west lawn: a first-person mini-game with nine arrows at three distances. The range was later redrawn by hand in [[minigames/archery/2990-the-archery-range-redrawn-by-hand-at-3-d.js]].

@@ ^
**Bows.** Four bows are added to `GEAR`, each usable only by Ilse (`who: ['white']`) and only once promoted (`promo: true`), marked `bow: true`: a Shortbow (attack 16), a Longbow (26), an Elven Bow (34, plus magic and speed) and the Seraph Bow (44, plus magic).

@@ gearOk
**`gearOk(it, h)`**: can hero `h` use item `it`? It must list them, and if it's a promotion-only item, they must be promoted. The equip screens and the optimiser use it, so bows never appear for Ilse before her promotion. `isArcher(h)` is true when a hero's weapon is a bow; the battle menu and hero actions check it to offer Shoot instead of Fight.

@@ ARROWS
**Arrows.** Wooden arrows never run out. The others are bought or won, and each has a colour (for its shaft and flight), a power multiplier, and an effect:

| Arrow | Effect |
|---|---|
| Fire, Frost, Storm, Tide | ×1.15, with that element (so weaknesses double them) |
| Holy | ×1.25, holy damage |
| Venom | ×0.9, 70% chance to poison |
| Pinning | ×0.8, knocks the target's next turn back |
| Leech | ×0.9, heals the archer by about a third of the damage |
| Piercing | ×1, 40% chance of a critical hit (instead of 10%) |

`arrowsHave()` is the count of each arrow carried (`S.arrows`). `quiverId()` is the arrow type in the quiver, falling back to wooden when the chosen kind has run out.

@@ shootArrow
**`shootArrow(h)`: Shoot in battle.** Uses up one arrow (unless wooden). The archer steps forward; the arrow flies from them to the target in an arc 14 pixels high, taking longer the further it goes (between 0.18 and 0.34 s). Each step of the flight sets `S.arrowFx`: its position (straight-line progress plus `sin(p × π) × 14` of lift) and its angle along the arc (`atan2` of the arc's slope), so it tilts up then down like a real arrow.

**Damage** is the archer's strength × 8.2 × the arrow's power, varied ±12%, doubled on a critical hit. Elemental arrows burst into 14 sparks of their colour. Then the arrow's effect: poison, pin (empties the target's gauge and cancels its queued action, with a "Pinned!" pop-up), or leech (heals the archer by a share of the damage actually dealt, capped at their missing HP). When the last special arrow is used, the quiver goes back to wooden arrows with a message.

@@ drawArrowFx
**`drawArrowFx(c)`** draws the arrow in flight: the canvas is moved to its position and rotated to its angle, then a 12-pixel brown shaft, two white fletching marks at the back and a coloured head at the front.

@@ "const AR = { rack:"
**The range on the farm.** `AR` gives the range's layout on the homestead map: the rack of bows, the shooting line, the lane, the three rows of the range, the target column and the hay bales behind.

The farm's map is wrapped (in the older hook style): after the farm is built, the grass in the lane becomes range turf, the three targets and bales are placed, and the bow rack and fletcher's crate go in. The targets, bales and rack are solid (`C_BLOCK`), and the targets and rack can be used (`BUMP_EXTRA`).

@@ archeryRangeTiles
**Drawing the new tiles** (`archeryRangeTiles`, one of `drawExtraTile`'s extra tiles) on the 2D farm map, 16 × 16 pixels each with `f(colour, x, y, w, h)`: the range turf, a target (a straw boss with rings of white, black, blue, red and gold), a hay bale, the bow rack with bows hanging on it, and the fletcher's crate with arrows standing in it, their fletchings in the arrow colours.

@@ "layer('interact', 'farm@10380'"
**Using them.** On the farm, using a target or the rack offers the range; using the crate opens the fletcher's crate straight away.

@@ arOffer
**`arOffer(shop)`**: shows your best score, and offers to shoot a round, open the crate, read how it works, or leave. The rules in a sentence each: hold to draw and let go in the gold zone; drag to aim while the sight sways; aim into the wind; three arrows at each of 20, 40 and 60 paces; 50, 70 and 85 points win arrows.

@@ fletcherOpen
**The fletcher's crate.** `fletcherOpen()` opens a panel over the game; `S.flOn` marks it open. Clicks buy a bow (into the bag) or a bundle of 10 arrows, if you can afford it.

@@ flDraw
**`flDraw()`** builds the panel's HTML: a note (whether Ilse can use bows yet), the four bows with their stats and price, and every special arrow with its colour, description and bundle price, each with what you have and a Buy button (disabled if you can't afford it). The panel is placed exactly over the game canvas.

@@ "let AG = null;"
**The range game.** `AG` is the game in progress. `TCX` is the target's centre across the screen. `AR_DIST` sets each distance: the target's radius on screen (30, 20, 13 pixels), how strong the wind can be, and how much the sight sways.

@@ arStart
**`arStart()`**: the archer is Ilse if she's standing, otherwise the first hero standing. The overlay, the pointer, the keys and the loop come from the aiming games' shared shell ([[minigames/2045-the-aiming-games-shell.js]]): `aimOpen` lays an overlay with its own 256 × 144 canvas, a score line, a message box and a close button over the game canvas, and returns the state, `AG`, with the archery's own fields: the distance (`round`), arrows shot, score, scores per end, the aim point, how far the bow is drawn (`draw`, 0 to 1), how long it's been held (`holdT`), the wind, and the game state (`aim`, `fly`, `wait`, `over`). Archery tells the shell what pressing does (`arDrawStart`), whether the bow is held (`AG.drawing`), what letting go does (`arRelease`), and how to step, draw and end. `aimRun` then starts it: **press** draws the bow (or closes the game when it's over), **dragging** moves the aim by 60% of the finger's movement, **letting go** looses, and the loop updates (`arStep`) 60 times a second whatever the screen's refresh rate and draws (`arDraw`) every frame.

@@ arNewArrow
**`arNewArrow()`**: a fresh arrow, with a new random wind up to this distance's strength, in either direction.

@@ arDrawStart
`arDrawStart()` starts drawing the bow.

**`arRelease()`: where the arrow lands.** The impact point is the aim plus:

- the **sway** at the moment of release;
- the **wind**, pushing sideways more at longer range (`wind × (10 + round × 6)`);
- **under-draw**: releasing before 86% drawn makes the arrow drop, by up to 26 pixels plus 10 more per distance;
- a tiny random wobble.

@@ arSway
**`arSway()`: the sight's sway.** `aimSway` from the shell: two sine waves of different speeds on each axis, so the sight wanders in a loose, never-repeating loop, like a real archer's hold. It's steadier at full draw (×0.75), and after holding for 2.2 seconds the archer tires: the sway grows quickly. That's the tension of the game: draw fully, but don't hold too long.

@@ arScore
**`arScore(x, y)`**: the distance from the target's centre as a fraction of its radius, scored by the shell's `ringScore`: outside the target 0; inside, 10 at the very centre down to 1 at the edge, one point per tenth of the radius.

@@ arStep
**`arStep()`: each frame.** Arrow keys or WASD move the aim (kept inside the view). While drawing, the hold time grows and the draw creeps to full in just under a second.

While the arrow flies (about a quarter second), it lands at the end: its score is added, the hit is marked, a message is shown ("Bullseye! 10" with a word of praise), and a sound plays (best for 9s and 10s). After a pause, every third arrow moves to the next distance (clearing the hit marks), and after the ninth the round ends.

@@ arFinish
**`arFinish()`**: counts the round and records a new best. **Prizes**: 50 or more wins 3 arrows of a random special kind, 70 or more 5 more, and 85 or more 10 Holy Arrows. The fanfare plays, and the game saves.

@@ arDraw
**`arDraw()`: the view down the range.** The sky follows the clock: a gradient from day blue to night blue by how dark it is (`nightAmt()`), warmed toward orange-red around sunrise (6 AM) and sunset (7 PM) (`glow` peaks within 80 minutes of each). After dark, stars appear.

**In parts (v3.262).** So that no function runs past 150 lines, `arDraw` is split into named parts, each a function of its own just below it: `arDrawScene`; `arDrawTarget`; `arDrawBow` (limbs, flexing as you draw); `arDrawScoreLine`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "/* the sun crosses the sky from 6 AM to 7 PM"
The sun crosses the sky from 6 AM to 7 PM, then the moon rises. Then the treeline, the lane narrowing toward the target, the straw butt and the target face, scaled for the distance, with the arrows already shot sticking in it. After dark, a lantern lights the target.

@@ "/* wind flag */"
A **wind flag** streams in the wind's direction, longer in stronger wind. Then the **arrow in flight**, shrinking as it travels away, and the **sight**: a ring and crosshair at the aim plus the current sway.

@@ "/* the bow, bending as you draw */"
**The bow**, first-person, just right of centre. Its two **limbs** are curved strokes (a dark outline, a pale wood fill and a white highlight) whose tips bend further back the further you draw. The **riser** (the grip) is dark carved wood with a red-lacquered sight window and a gold arrow rest. The **arrow** runs from the bottom-right corner to the rest, its shaft tinted by the arrow type, its head sliding back toward the bow as you draw.

@@ "/* draw meter: gold zone is full draw */"
**The draw meter** on the left: a column that fills as you draw, green normally and red once you've held too long, with the gold zone at the top marking full draw. Below, the score line (archer, distance, arrow number, wind arrows, score) and any message, updated only when they change.

@@ arEnd
**`arEnd(quit)`** closes the range (`aimClose`) and refreshes the map. The keys (arrows or WASD to aim, Space or Enter to draw and loose, Escape to leave) are handled by the shell while the range is open.

@@ "'battleRender',"
The homestead theme plays at the range and the fletcher's crate (`sndPick`). The `battleRender` hook draws any arrow in flight over the battle scene.

