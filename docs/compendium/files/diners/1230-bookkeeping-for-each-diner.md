---
title: Bookkeeping for each diner
summary: Version 3.79 gave every diner proper books (an income statement, cash flow, a balance sheet, dish statistics and customer reviews), plus the shared cooking functions, the daily catch-up, the diner buildings in each town, the people inside, clearing the road for the runners, and the diner sheet.
shots: map_diner_village map_diner_ironhold
---
@@ ^
**`foodValue(id)`**: what a food is worth, the basis of all the bookkeeping: a cut's value, a fish's price, a crop's or good's selling price, or 20.

@@ dinerStats
**`dinerStats(D)`**: makes sure a diner has every record the books need, adding any that are missing. Older saves, from before a feature existed, get it filled in here, which is how the game **upgrades old saves** without a separate migration step: lifetime totals, per-dish records, reviews, cash records (starting with the value of the food already in stock), and the **investment** (the lease and the cost of each upgrade bought).

@@ foodIn
**`foodIn(D, k, n)`**: adds the value of food brought in to the diner's records.

@@ "const stars = r =>"
**`stars(r)`**: a rating as stars, to the nearest half (★★★½ 3.6). **`sr`**: a short rating. **`sg`**: gold with a proper minus sign.

@@ rTable
**`rTable(head, rows)`**: a report table as HTML, the first column left-aligned and the rest right-aligned (numbers line up), wrapped so it can scroll sideways on a phone.

@@ dinerReport
### The report

**`dinerReport(t, D)`**, the diner's report page:

- **Last 7 days**: served, turned away, average rating, profit.
- The **runners' deliveries** and the **daily profit** chart ([[diners/1420-what-the-runners-brought-each-day.js]], [[diners/1430-daily-profit-as-a-line-chart-with-a-zer.js]]).
- **Most used ingredients** this week, as bars.
- **Income statement** for yesterday and the week: **sales**, minus the cost of the food (**COGS**, cost of goods sold), gives the **gross profit**; minus wages gives the **net profit**, and the **margin** (net profit as a share of sales). These are the standard lines of a real income statement.
- **Cash flow** (all time): what's been collected from the till, paid in, and the food brought in.
- **Balance sheet** (today): what the diner holds (cash in the till, the value of its stock) against what's been put in (the lease, the upgrades).
- **Dishes** (all time): each dish's sales, revenue, cost, profit and rating, best first.
- **What customers say**: the latest reviews.
- **All your diners**: one line each for the week.

**In parts (v3.262).** So that no function runs past 150 lines, `dinerReport` is split into named parts, each a function of its own just below it: `dinerReportWeek`; `dinerReportBalance`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ dishStat
**`dishStat(D, rid)`**: a dish's running record.

@@ REVIEW_TXT
**Reviews**: three lines for each star rating, with `{d}` for the dish and `{t}` for the town, and **`WHO`**, the reviewers.

@@ addReview
**`addReview`**: a review with the rating rounded, the placeholders filled in (a regular expression with `g` replaces every one), keeping the last eight.

@@ invValue
**`invValue`**: the value of a stock of food. **`priceGuess(D, R, t)`**: what a dish would sell for now, worked out the same way as a real sale, by "cooking" from a **copy** of the stock (so nothing's used); if it can't be made, each `any:` ingredient is guessed at 60 G.

@@ canCook
### Cooking

**`ingOrder(R)`** and **`canCook(st, R)`**: whether a stock has everything a recipe needs. The ingredients are taken in an order with the **specific** ones first and the `any:` ones last, so an "any meat" can't use up the one food a specific ingredient needs. For each, it takes from the **foods with the most stock first** among those that fit, on a copy. Taking the locally best choice each time is a **greedy** method; ordering the ingredients this way is what makes it right in practice.

@@ cookFrom
**`cookFrom(st, R, use)`**: the same, for real: takes the food, adds up its cost, and notes what was used.

@@ servings
**`servings(st, R)`**: how many times a dish could be made from the stock (up to 99), by cooking it again and again on a copy.

@@ dinerTick
**`dinerTick()`**: for each diner that's behind, runs `dinerDay` for each day it missed, **at most 14** (so after a very long absence it doesn't take ages, and older days are simply skipped). Then one line about the total in the tills and any ambushes.

@@ "layer('tickClock', 'any@7096'"
It's checked every tick of the clock (cheap, since each diner knows its last day) and when you sleep to morning.

@@ "for (const [t, T] of Object.entries(DINER_TOWNS)) {"
### The diner buildings

For each diner town: the town's building at the diner's spot gets a **diner sign** (Ironhold's houses are listed separately), its door leads inside, and a map is made for the diner: a 14 × 10 room with the **counter** along row 2 (the kitchen at the left end, counters, and the **till**, `ψ`), a **chalkboard menu** on the wall (`χ`), two tables with chairs either side, the host's **podium** by the door (`ʮ`), and the door. Walking into the counter opens the diner's sheet (the kitchen opens the stock tab, the till and podium the overview, the rest the menu). Its greeting shows the stars, or the FOR LEASE sign before you've taken it.

@@ isWoodRoom
**`isWoodRoom()`**: rooms with wooden floors (the farmhouse and the diners), for the floor drawing.

@@ "let dnpcKey = '',"
**`dinerNpcs(t)`**: who's in the diner, **cached** until something that changes it changes (the town, the lease, the staff, the stars, a raid, the menu), compared as a JSON key:

- Before you lease it, the **landlord** offers it.
- The **cook** behind the counter and the **server**, each with a few lines (the cook tells you what the town likes); or the landlord saying you need a cook.
- A **runner** in the corner if the road needs clearing.
- **Customers** at the tables, one per star plus one: dwarves in Ironhold, mages in Highmere, ordinary folk elsewhere, saying nice things about a dish on the menu, asking for the town's favourite food, or rating the service.

@@ openDinerOffer
**`openDinerOffer(t)`**: lease it for 2,500 G, and go straight to hiring.

@@ roadFight
### Clearing the road

**`roadFight(t)`**: after an ambush, the runner asks you to fight the monsters on the town's road (`DINER_TOWNS[t].road`), with a white flash in and a black one out.

@@ dinerRoadFightOver
**Winning** (`dinerRoadFightOver`, which `showOver` calls) clears the road and keeps it safe for a week, with a bit of reputation for the diner; the message is added to the battle's end screen.

@@ "const dOv = document.createElement('div');"
### The diner sheet

**`dOv`**: the diner's menu sheet, made once: a dialog (`role`, `aria-modal` and a label, for screen readers) with a title, gold, tabs and a body. **`DUI`**: which diner and tab are showing, and whether it was opened from the journal (`remote`, read-only). **`openDiner(t, tab, remote)`** shows it; its drawing is in [[diners/1260-consolidated-statements-for-the-whole-h.js]].
