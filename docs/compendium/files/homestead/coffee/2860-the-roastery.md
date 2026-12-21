---
title: The roastery
summary: Version 3.236 added a roastery on the farm. Green coffee from the grove is roasted light, medium or dark in a drum roaster; the first roast is done by hand (heat the drum, watch the colour and listen for first and second crack, drop, cool fast), and after that a batch can be started from the menu or by a hired roaster. Roasted beans rest a day, then go to the diners, which can now serve coffee.
shots: map_farm
---
@@ ^
### Goods, building and recipes

- **`GOODS`**: light, medium and dark roast coffee, in a new `coffee` category.
- **`BUILD.roastery`**: 9,000 G.
- **`RECIPES`** for the diners: a cup of house coffee (any roast), coffee with cream and sugar (milk and **white cane sugar** from the mill), an espresso (dark roast only) and a café latte. `any:coffee` in an ingredient means any good in the coffee category. These link the farm's chains together: the dairy, the sugar mill, the grove and the roastery all feed one cup.

@@ ROAST_LV
**`ROAST_LV`**: the three roasts, each with the temperature range the beans must be dropped in (light 395 to 415°F, medium to 432, dark to 450) and a bean colour.

@@ "const ROAST_BATCH = 10,"
**Up to 10 lbs a batch; a roaster costs 110 G a day. `roastery()`**: the saved state (learned, current batch, hired hand, runs, the hand's house roast).

@@ greenHave
**`greenHave`** and **`greenTake(n)`**: green coffee of either kind; taking uses washed first, then natural.

@@ roastStart
**`roastStart(lv, n, q)`**: roasted coffee weighs about **84%** of the green beans (adjusted a little by quality), since real roasting drives off about a sixth of the weight as water and smoke. Ready next morning, after **resting**.

@@ roasteryDay
**Each morning** (`roasteryDay`, one of the steps of `farmDay`): a rested batch goes into the crates; a hired roaster, with 3 lbs or more of green coffee and no batch on, is paid and roasts a batch at the house roast. They're only paid on days there's coffee to roast.

@@ "const M = MAPS.farm,"
### On the farm

A 4 × 3 building beside the stable, with a door inside.

@@ "'drawFarmBuilding',"
**Painted** in red **brick** with a dark slate roof, a tin **stack** with a cap, a door, and a **sign of a steaming cup**.

@@ "layer('castleRender', 'roastery-smoke'"
**Smoke** from the stack while a batch is on, as for the sugar mill.

@@ RO_ROOM
### Inside

**`roBuild()`**: the **drum roaster** (2 × 3 tiles, with its cooling tray) at the back left, sacks of green coffee, resting bins, the grinder, the cupping table along the back, and down the right the bagging bench, shelves of tins and a crate of bagged coffee.

@@ RO_ST
**`RO_ST`**: the room's colours (warm brown wood).

@@ roPaint
**`roPaint`**: a chalkboard **roast log**, a burlap sack hung as a curtain, and the roaster's exhaust pipe running up the wall.

@@ "Object.assign(HOME_TILE, {"
**The pieces** in 3D:

- **The drum roaster**: a cast-iron body on legs, a front plate with a **sight glass** and the **trier** (a scoop pulled out to look at the beans), the hopper on top, the stack, and in front a round perforated **cooling tray** with stirring arms. While a batch rests it shows beans in the tray.
- **Sacks** of green coffee, stamped with a cherry.
- **Three resting bins** with brass scoops, one per roast, filled with that roast's colour if you have any.
- **The burr grinder**: cast iron, a glass hopper of beans, a big red flywheel, a drawer of grounds.
- **The cupping table**: rows of cups, round spoons, a kettle, bowls of each roast.
- **The bagging bench**: a brass scale, kraft bags and twine.
- **Shelves of tins** with painted labels, and a **crate** of bagged coffee.

@@ "MAPS.roastery = {"
**`MAPS.roastery`**: the room as a map, with a greeting by state.

@@ RO_LINES
**`RO_LINES`**: what each piece teaches: green beans keep a year but roasted ones are best in weeks; fresh coffee **gives off gas** for a day or two, so it rests; grinding is coarse for a pot, fine for espresso; and **cupping**, how roasters taste: grounds in a cup, hot water, four minutes, break the crust, slurp from a spoon.

@@ roastMenu
**`roastMenu()`**: what's going on and how much green coffee. Before your first roast: roast by hand (5 lbs) or how it works. After: roast a batch (choosing light, medium or dark), roast by hand, hire or let go the roaster, change the **house roast** (cycling light, medium, dark), or how it works.

@@ roHow
**`roHow`**: the seven stages of a real roast: **charge** a drum already at about 400°F; **drying** (green to yellow, smelling of hay and bread); **browning** (sugars and proteins reacting, the **Maillard reaction**, making hundreds of flavours); **first crack** around 390°F (popping like popcorn as steam bursts out; light roast); **development** (medium); **second crack** around 435°F (a quicker crackle, oils on the surface; dark); and **cooling fast**, because the beans keep cooking from their own heat.

@@ "layer('interact', 'roastery'"
**Walking into things**: the door goes in; the roaster opens the menu; everything else explains itself.

@@ "let roasteryArtSig = '';"
**Redrawing when things change** (`roasteryArtCheck`, and `roasteryFx` for the wisps, both called by `homeRender`) (the same signature trick as the sugar mill: a batch on, sacks in fives, which roasts you have, bags in fours), and while a batch rests, a few wisps rising from the cooling tray.

@@ "const T = Object.values(BOB_TOPICS)"
**Bobby** on coffee: light tastes of fruit, dark of a campfire; let the beans rest a day.

@@ roBg
### Roasting by hand

**`roBg`**: the sugar game's room background with a warm, smoky tint.

@@ RO_COL
**`RO_COL`**: the **colour of the beans by temperature**, as a list of stops: green-grey at 300°F, yellow, tan, cinnamon at 385, brown, chocolate, nearly black at 450, black at 480. **`roBeanCol(T)`** finds the two stops either side of `T` and blends between them (`smMix`), so the beans darken smoothly through the roast. This is the same idea as a gradient, worked out by hand.

@@ RO_STEPS
**Charge the drum**: hold **More heat** to raise the drum's temperature (it cools when you let go). Charge between 385 and 420°F for full marks, shown as the green band on the gauge. Too cool means a slow, flat roast; too hot scorches.

@@ "roast: {"
**Roast**: the beans heat up by themselves; **holding** raises the rate of heating (up to 2.2 times, falling back to 0.4 when you let go), the way a roaster turns the gas up and down. As it climbs:

- **First crack** at 385°F: "pop!" labels float up from the drum, often.
- **Second crack** at 435°F: smaller "crk" labels, faster.
- **Pull the trier** to look: the beans described by colour and smell (grey and grassy, yellow and bready, tan, cinnamon, chestnut, dark chocolate with oils shining, black and smoking).
- **Drop the beans!**: the roast is judged by temperature: before 395 it's underdeveloped (sour), then light, medium, dark, and past 455 burnt. Hitting the roast you aimed for scores full marks, another roast 0.6, under or burnt 0.2. At 480 it burns by itself.

The gauge shows the beans' temperature with the band for your target roast; a colour strip of `RO_COL` with a marker shows where the beans are.

@@ "cool: {"
**Cool fast**: **hold** to stir; the beans cool fast while stirred (70°F a second) and slowly otherwise. Under 110°F scores full marks; taking longer than 14 seconds scores half. Drawn: the beans in the round tray, placed with the golden angle again (`i × 2.399`, at a radius that grows with the square root of `i`, which spreads them evenly over a disc) and swirling round as you stir, with the stirring arms.

@@ roDrum
**`roDrum(c, t, beanCol, flame, dump)`**: the roaster for all three steps: a stand, a row of flickering **burner flames** (taller with more heat), the drum **cut away** so you can see 70 beans tumbling inside in the current colour, the hopper and stack, and, when dropping (`dump` from 0 to 1), the beans pouring out into the tray.

@@ roStart
**`roStart()`**: first you choose the roast you're **aiming for**, then the three steps run in the general step runner ([[homestead/coffee/2850-processing-coffee-by-hand.js]]). At the end: the roast you actually got (a burnt or underdeveloped one is counted as medium, at a much lower yield), 84% of the weight adjusted by quality, into the crates. The roastery has now learned.

@@ "'prNext',"
**Passing results between steps**: when the runner leaves the roast step, the roast you reached and the beans' colour are kept on the runner, so the cooling step can draw the right colour and the finish knows the roast.
