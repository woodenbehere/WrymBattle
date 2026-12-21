---
title: The bigger farmhouse, family meals, and the main loop
summary: Version 3.66 drew the farmhouse's four rooms in detail (icebox, stove, sink, beds, couches, the dining table), made its furniture do things, and added family meals that make everyone Well Fed for a week, with a ten-second cut scene of cooking, a toast and eating. The very end of this file is also where the game's main loop starts.
shots: map_farmhouse
---
@@ ^
### Drawing the rooms

**`drawExtraTile`**, for the farmhouse's fixed furniture (the Greek-letter tiles, in wooden rooms): each piece drawn into its 16 × 16 tile, pixel by pixel:

- **`α` the icebox**, kept cold by a frost rune; **`β`**, **`δ`** counters, cupboards and a sink with a pump (**`γ`**); **`ε`** the kitchen island;
- the iron **stove** with a pot on;
- **`κ`** the big bed (four tiles);
- **`ζ`** and **`ξ`** couches, **`η`** the low table;
- **`θ`** the dining table, **`ι`** and **`ο`** its chairs.

The diners reuse this furniture (their floor drawn by `dinerFloorTile`, [[diners]]).

@@ "ei4 =>"
**Rebuilt walls**: the farmhouse's layout changed in this version. On entering, any placed furniture that's now inside a wall, on a kept-clear tile or on a fixed piece is put back in storage, with a message.

@@ "layer('interact', 'farmhouse@8492'"
**Using the furniture** (walking into it): the **bed** offers sleep ([[homestead/1270-in-the-farmhouse-you-can-always-choose.js]]); the **icebox** says how many farm goods are ready to cook with; the **counters** have things on them; the **dining table and chairs** offer a family meal; the **sink** pumps water; the island, couches and low table each have a line.

@@ wellFed
### Well Fed

**`wellFed()`**: how many days of Well Fed are left (`S.flags.meal.until` minus today), or 0.

@@ "rc8 =>"
**The effect** (`recalc`, [[party/0220-a-steeper-curve-exp-to-the-next-level-g.js]]): while Well Fed, Attack, Magic, Defense, Magic defense and Max HP are each 10% higher. The bonus for each is recorded in `h.mods` so the status screen can show it.

@@ "layer('tickClock', 'any@8505'"
When it runs out, every hero's stats are recalculated and you're told.

@@ "const MEAL_COST = 500;"
### The family meal

**`familyMeal()`**: cook with **6 farm goods** from the crates (taking from whichever there's most of, one at a time, round and round, so no one kind runs out), or if there aren't six, **buy groceries** for 500 gold. Then the cut scene, and everyone is Well Fed for 7 days and fully restored.

@@ "hc2 =>"
**Cook a family meal** is added to the farmhouse commands, showing the days left.

@@ "const MEAL_SEATS = ["
### The cut scene

**`MEAL_SEATS`**: who sits where at the table (Bobby, `hob`, among the heroes).

@@ mealScene
**`mealScene(used)`**: a 10.4-second effect, fading in and out over its first and last 4%, in four phases of equal length (`q`, with `pp` the progress within the phase), each with a caption:

1. **Cooking**: the kitchen, with the icebox, counters, stove and sink; Ilse at the stove stirring the pot (steam rising), Bobby chopping at the island, vegetables in the colours of the goods actually used.
2. **Serving**: Bobby carries out the platters; Vesh reaches for a roll.
3. **The toast**: the dining room, a lantern, the long table with everyone seated; mugs are raised and clinked, "Cheers!".
4. **Eating**: second helpings, steam rising from the plates.

`zOver()` makes sure the scene draws over the whole screen even when the view is zoomed.

@@ "let last = performance.now();"
### The main loop

**This is where the game starts running.** `frame(now)` is the loop that drives everything ([[main-loop|The main loop]] explains it): it first measures the page once (`frameMeasure`: is a sheet open, where are the canvas and the stage), then works out `dt` (the time since the last frame, capped at 0.05 s), advances the game clock `S.t`, counts play time once the opening is done, then calls `update`, `render` and `updateHud`, then the frame jobs and timers (`frameJobs`, [[core/0080-helpers-timing-fx-particles.js]]), and asks the browser to call it again before the next screen refresh (`requestAnimationFrame`).

`(function frame(now) { … })(last)` is a **named function expression called immediately**: it runs the first frame right here, then schedules the rest. Its odd location is one of the findings in Optimizations & corrections.
