---
title: The diner sheet and consolidated statements
summary: Version 3.93 added consolidated statements for the whole diner business. This file also holds the diner sheet itself, with every tab (overview, reports, inventory, menu, stock, staff, upgrades), the homestead larder, every button's action, and the chalkboard and till tiles.
shots: map_diner_village map_farmhouse
---
@@ dinerAllReport
### All diners together

**`dinerAllReport()`**: the business as a whole, the way a company with several branches reports:

- **Last 7 days, all diners**, with the stacked charts by town ([[diners/1380-stacked-charts-for-journal-diners-all-l.js]]) and the reputation chart ([[diners/1440-reputation-over-the-last-30-days-one-li.js]]).
- **Consolidated income statement**: every diner's sales, food costs and wages **added together**, for yesterday, the week and all time, with gross and net profit and the margin.
- **Consolidated cash flow** and **balance sheet**: the same, for cash collected and paid in, stock and tills, against the leases and upgrades.
- **By location**: one row per diner, so you can see which carry the business.
- **Top dishes, all diners** and **most used ingredients**.

**In parts (v3.262).** So that no function runs past 150 lines, `dinerAllReport` is split into named parts, each a function of its own just below it: `dinerAllReportWeek`; `dinerAllReportBalance`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ LCAT_ORDER
**`LCAT_ORDER`** and **`LCAT_NAME`**: the order and names of food categories in lists.

@@ openLarder
**`openLarder()`**: the same sheet, showing the **homestead larder** instead of a diner.

@@ dRow
**`dRow(title, sub, right)`** and **`dBtn(lbl, act, dis, aria)`**: a list row and a small button. Each button carries its action as `data-dact` (`put:m_wolf`, `hire:2`), so **one click listener** for the whole sheet can handle every button by reading it: event delegation again.

@@ drawDiner
### Drawing the sheet

**`drawDiner()`** has three modes:

- **All locations** (`DUI.all`): the consolidated report, or the combined inventory ([[diners/1540-hero-s-diners-all-locations-inventory-ev.js]]).
- **The larder** (`DUI.larder`): every food in your pack or at home, sorted by name, each with **Store** (from your pack to the larder), **Pack** and **+10** (from the larder to your pack); **category buttons** down the side to show one kind, with counts; and **Store everything**. If you have hens but no eggs, a note explains where they went (shipped from the bin, or carried to the diners).
- **A diner**: the title with its stars, a **summary strip** (till, profit margin), and the **tabs**. From the journal (`remote`), only overview, reports, inventory and customize are shown, since the others need you there.

The tabs:

- **Overview**: what the town loves and the reputation; the till with **Collect** (or **Pay**, when wages are owed) and **Add to till**; the staff; the runners, with **Clear the road** after an ambush; and each logged day.
- **Reports**: `dinerReport` ([[diners/1230-bookkeeping-for-each-diner.js]]).
- **Inventory**: `dinerInv`.
- **Menu**: every recipe. Ones you don't know show their ingredients, a **price estimate** (`priceGuess`), whether it's a local favourite and the stars needed, with **Learn**. Ones you know show servings in stock and their rating, with **Add** or **Remove** (up to the menu slots). Signature dishes are marked ✦.
- **Stock**: the kitchen's food and your pack's, **grouped by type** and alphabetical inside each group (sorted by group order, then name, with `||` chaining the comparisons), with a heading for each group; foods the menu uses are ticked. Buttons for +1, All and Take, and **Stock everything the menu uses**.
- **Staff**: the cook and server (skill as ●●○, trait), with **Dismiss**, and this week's **applicants** with **Hire** (new ones each week).
- **Upgrades**: each one, owned, locked (needing another first, or more stars), or with its price.

**In parts (v3.262).** So that no function runs past 150 lines, `drawDiner` is split into named parts, each a function of its own just below it: `drawDinerHeader`; `drawDinerOver`; `drawDinerMenu`; `drawDinerStock`; `drawDinerStaff`; `drawDinerUp`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ closeDiner
**`closeDiner()`**: back to the journal if it was opened from there; otherwise refresh the diner's people and save.

@@ "dOv.addEventListener('click', e => {"
### Every button

One listener: a tab changes the page; otherwise the button's action is split into its name and argument (`'put:m_wolf'` into `put` and `m_wolf`) and handled:

- **Larder**: `lst` store one, `lpk` pack one, `lpk10` pack ten, `lstall` store everything, `lcat` filter.
- **Till**: `collect` takes the till into your gold, or, if wages are owed, pays what you can.
- `road` closes the sheet and starts the road fight.
- `learn` a recipe (every diner can then cook it); `menu` adds or removes a dish.
- **Stock**: `put`, `putall`, `take` (taking food back also takes its value off the food-in record), `putmenu`.
- **Staff**: `hire` (copies the applicant, `{ ...c }`, so the diner's staff isn't the same object as the list's), `fire`.
- `up`: buys an upgrade, adds it to the investment, and the **sky skiff** clears any blocked road at once.

Then it saves and redraws.

@@ dinerBoardTiles
### The chalkboard and the till

On the diner's top-down tiles (`dinerBoardTiles`, one of `drawExtraTile`'s extra tiles; the floor under each is drawn first with `below('u')`): the **chalkboard** (a dark green board in a wooden frame, on legs, with white chalk lines and a yellow price), and the **till** (a wooden counter with a grey cash register on it, gold keys and a drawer line).

@@ "layer('interact', 'farmhouse@7260'"
**Walking into things** in a diner: the counter opens the sheet at the right tab (the kitchen at **stock**, the till and podium at the **overview**, other counters at the **menu**), or the lease offer; the chalkboard reads out today's menu and prices; the tables have a line or two (someone carved a V into one, and Vesh looks innocent). In the farmhouse, the pantry (`α`) opens the larder.

@@ "'homeCmd',"
**The home action ring**: the larder and sleeping.
