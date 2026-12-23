---
title: The bigger farmhouse and family meals
summary: Version 3.66 drew the farmhouse's four rooms in detail (icebox, stove, sink, beds, couches, the dining table), made its furniture do things, and added family meals that make everyone Well Fed for a week.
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

@@ furnitureRehome
**Rebuilt walls** (`furnitureRehome`, called by `enterInterior`): the farmhouse's layout changed in this version. On entering, any placed furniture that's now inside a wall, on a kept-clear tile or on a fixed piece is put back in storage, with a message.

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

**`familyMeal()`**: cook with **6 farm goods** from the crates (taking from whichever there's most of, one at a time, round and round, so no one kind runs out), or if there aren't six, **buy groceries** for 500 gold. Then the cut scene (`mealScene`, in [[homestead/2250-the-family-meal-plays-out-in-the-isometr.js]]), and everyone is Well Fed for 7 days and fully restored.

@@ "hc2 =>"
**Cook a family meal** is added to the farmhouse commands, showing the days left.

@@ houseFurnitureTiles
**`houseFurnitureTiles`**, in parts (v3.262). So that no function runs past 150 lines, `houseFurnitureTiles` is split into named parts, each a function of its own just below it: `houseIcebox` (icebox, kept cold by a frost rune); `houseCounterJars`; `houseStove` (iron stove with a pot on); `houseKitchenIsland` (kitchen island); `houseCouch`; `houseCardTable` (low table with a card game left out); `houseDiningTable` (dining table with a cloth, a runner and place settings); `houseChairBack`; `houseChairFront`; `houseBigBed`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.
