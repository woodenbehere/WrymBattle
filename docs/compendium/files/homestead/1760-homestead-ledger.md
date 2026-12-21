---
title: The ledger's Larder tab: supply and demand
summary: Version 3.138 added a Larder tab to the Homestead ledger: what comes in and goes out of the larder each day (harvests, deliveries to the diners' runners, sales, other uses), averaged over a week, with how many days each food will last, charts of flows and stock, a 14-day projection, and (v3.138.2) what each diner needs, broken down by item.
shots: map_farm
---
@@ ^
**The tab** is inserted second in the ledger's list (`splice(1, 0, …)`). **`FLOW_KEEP`** (45 days of records), **`FLOW_AVG`** (averages over 7 days), **`FLOW_PROJ`** (projections 14 days ahead). **`lSel`**: the food selected for its own charts. **`LFOLD`**: which food categories are folded shut, remembered in the browser's `localStorage` (a small store that survives reloads), wrapped in `try` because it can be unavailable.

@@ flowDay
### Recording flows

**`flowDay(d)`**: the day's record of four **flows** for each food: `in` (arrived), `run` (taken by the diners' runners), `sold`, and `used` (anything else, such as cooking). Old days beyond 45 are dropped. **`flowAdd(d, kind, id, n)`**: adds to one.

@@ flowSync
**Catching everything** (`flowSync`): the larder changes in many places, and not all of them are tracked. So the ledger keeps a **snapshot** of the larder (`lsnap`). Whenever it looks, any difference between the snapshot and the larder now that wasn't explained is recorded: increases as `in`, decreases as `used`. Then the snapshot is updated (`flowMark`). This **reconciliation** means no flow is ever lost, even from code written later that knows nothing about the ledger.

@@ farmFlowDay
**The tracked paths**:

- **Each morning** (`farmDay`, with `farmFlowDay` doing the comparing): first reconcile, then compare the larder before and after the update, so everything the farm produced is `in` (and anything it consumed `used`).
- **Taking food** (`takeHome`): outside the morning update, a take is `run` if a runner is taking it for a diner (the `__runner` flag from [[homestead/1740-homestead-books.js]]), otherwise `used`.

@@ "const wrapS = fn =>"
- **Selling**: what left the larder in a sale is `sold`.

@@ dinerDemand
### The model

**`dinerDemand()`**: from every diner's daily log, what its kitchen used each day: the **demand** the homestead is there to feed.

@@ larderModel
**`larderModel()`**: for every food in the larder (or recently moving through it), averaged over the last 7 days (fewer if the records are younger): average in per day, out per day (runners, sold and used), to runners, and diner demand; **net** per day (in minus out); and **cover**: if it's running down, how many days the current stock will last (stock ÷ daily loss), otherwise infinite.

@@ flowSeries
**`flowSeries(M, id, days)`**: day-by-day series for one food (or all food): in, out, demand, and **stock at the end of each day**. The stock history isn't recorded; it's **worked backwards** from what's on the shelf now: each earlier day's stock is the later day's minus what came in plus what went out.

@@ larderCharts
**`larderCharts(M, id)`**: two charts:

- **In versus out** over the last 21 days, with diner demand dashed.
- **Stock and projection**: the stock history, then 14 days ahead at the recent pace (never below zero). For all food together, each food is projected separately and then added up, so one running out doesn't pull the total below what the others hold.

@@ "const lfmt = v =>"
`lfmt`: rounds to whole numbers from 10 up, one decimal below. **`coverTag(x)`**: a coloured label: **out** (none left but still wanted), **steady** (not running down), or how many days are left (red under 3, amber under 7).

@@ drawLarderTab
### The tab

**`drawLarderTab()`**:

- **All food**: totals (on the shelf and its worth, in, out, demand, net) and the four foods running out soonest, then the charts.
- **One food** (tap it): its own numbers and charts, with a way back.
- **Contents**: grouped by food category (in a fixed order, then alphabetically), each group a foldable `<details>` section with its count and net, and a row per food with its daily in, out and cover tag.

@@ "dl =>"
Drawn when the ledger shows the Larder tab (a failure shows a short message rather than breaking the ledger).

@@ "lOv.addEventListener('click', e => {"
Tapping a food selects it; folding a category is remembered.

@@ "const DD_COL = ["
### Who is asking for what (v3.138.2)

**`demandByDiner()`**: each diner's daily needs: what its kitchen **used**, plus what it was **short** of for meals it had to turn away. Counting shortfalls matters: a diner that ran out of eggs used none, but it needed them.

**`ddName`** and **`ddHome`**: names and larder stock for needs like "any fruit" (`any:` categories, matched with `fits`).

@@ demandBreakdown
**`demandBreakdown(M, id)`**: a chart of each diner's demand over 14 days; then, for each diner, a **stacked bar** of its 7-day average needs by item (each item's share of the bar's width) with a list of items, how much the homestead has, and how much is in that diner's kitchen. For a single selected food: each diner's daily need for it and its kitchen stock.

@@ "'drawLarderTab',"
The breakdown is inserted into the tab just before the contents list (found by searching the HTML for its heading).
