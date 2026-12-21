---
title: The Homestead ledger
summary: Version 3.142 moved the homestead into the main menu as a ledger with fourteen tabs (overview, financial reports, fields, greenhouse, each animal building, ponds, orchard, vineyard, bees, brewing and earnings), with charts drawn as SVG from a daily record of what the homestead produced, and projections of how each population will grow.
shots: map_farm
---
@@ ^
**`hsOpt()`** returns nothing now: the homestead's own button in the walk-in menu is gone, and the **Homestead** command in the main menu opens the ledger instead.

@@ farmStockSnap
### A daily record

To draw charts, the homestead needs history. Around each morning's update (`farmDay`), a **snapshot** (`farmStockSnap`) of every crate and the larder is taken before and after; anything that went **up** is what was produced that morning (`p`). Each day's record also holds the **populations** (hens, cows, sheep, rabbits, harpies, and the fish and frogs in each pond) and total earnings, with the day's sales worked out as the difference from the day before (`de`). Only the last **45 days** are kept (`splice` trims the front of the list).

@@ "const HS_COL = ["
**`HS_COL`**: six chart colours.

@@ hsChart
### Charts in SVG

**`hsChart(series, labels, o)`**: draws a small line or bar chart as an **SVG** string (Scalable Vector Graphics: shapes described in text, which the browser draws crisply at any size). `series` is a list of lines, each with a name, colour and values; `labels` are the x-axis labels.

- **The scale**: the largest value is rounded up to a "nice" number (4, 8, or the next multiple of 20, 200 or 400 depending on size) so the gridlines fall on round numbers. `X(i)` and `Y(v)` convert an index and a value to positions inside the plot area (with margins for labels: `l`, `r`, `t`, `b`). `Y` is flipped (`1 − v / nice`) because SVG's y runs downward.
- **Gridlines** at quarters of the scale, with their values; **x labels** thinned out to at most about six.
- **A capacity line** (`o.cap`), dashed red, for populations with a limit.
- **Bars** (`o.bar`): one bar per value, side by side when there are several series.
- **Lines**: a `polyline` through the points; missing values (`null`) **break** the line into separate segments, and a segment of a single point becomes a dot. Dashed lines (`dash`) mark projections.
- **A legend** when there's more than one series, and an accessible label (`role="img"`, `aria-label`).

@@ hsHist
`hsHist(n)`: the last `n` days of records.

@@ hsProj
**`hsProj(n0, step, days)`**: **projects** a population forward: starting from `n0`, apply `step` (the same rule the game uses each morning) `days` times, collecting every value. Used for the "next 14 days" charts.

@@ "const hRow = (a, b) =>"
### The ledger sheet

**`LEDGER`**: the fourteen tabs. The sheet is built once as HTML; clicks on a tab chip redraw it and scroll to the top. Closing returns to the main menu (`ffmReturn`). **`openLedger()`** brings the farm up to date first.

@@ plotStats
**`plotStats(gh)`**: counts the field's (or greenhouse's) plots by state (tilled, planted, needing water, ready, withered) and, per crop, how many and the soonest harvest.

@@ drawLedger
**`drawLedger()`**, one branch per tab:

- **Overview**: the season, the headline numbers of every part of the homestead, and a chart of eggs, milk, hare and fish made each morning over the last 30 days (fish summed over every species).
- **Fields** and **Greenhouse**: plots by state, each crop's next harvest, and charts of harvests.
- **Coop** and **Barn**: flock and herd sizes against their capacity, and eggs, milk and wool each morning.
- **Rabbitry** and **Aviary**: population and capacity, the growth rule (+50% a day for rabbits, +25% for harpies, at least one, once there's a pair), how many are born tomorrow, what's sent to the larder, whether netting is on, and, when it's off, **how many days until full** (found by stepping the rule forward until it reaches capacity, at most 200 steps). Charts: the last 30 days, the next 14 projected, and meat to the larder.
- **Ponds**: the logistic formula itself as the heading ([[homestead/0560-four-fish-breeding-ponds-where-the-anim.js]]), each pond's fish and how many it will gain tomorrow, the S-curve a new pair follows over 16 days, and what's been netted.
- **Orchard**, **Vineyard**, **Bees** and **Brewing**: what's planted, in season and brewing, with charts of each morning's fruit, grapes, honey and finished drinks.
- **Earnings**: total earned and daily sales.
- **Financial reports**: from `finReport` ([[homestead/1760-homestead-ledger.js]]).

Before you've found the homestead, every tab just says where it is.

**In parts (v3.262).** So that no function runs past 150 lines, `drawLedger` is split into named parts, each a function of its own just below it: `drawLedgerOverview`; `drawLedgerFieldsGreen`; `drawLedgerCoop`; `drawLedgerBarn`; `drawLedgerRabbitAviary`; `drawLedgerPonds`; `drawLedgerOrchard`; `drawLedgerBrew`; `drawLedgerMoney`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.
