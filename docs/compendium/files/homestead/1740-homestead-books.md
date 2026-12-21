---
title: The homestead's books
summary: Version 3.136 gave the homestead proper accounts, like the diners': every sale, purchase and delivery to the diners is recorded by category and day, and the Financial reports tab shows daily income bars, an income statement, a cash-flow statement and a balance sheet.
shots: map_farm
---
@@ ^
### Recording

**`finBook()`**: the books: the day they started, all-time totals by type (`all`), and per-day totals (`d`). **`finRec(type, g)`**: adds `g` gold to a type for today and overall. Only the last **60 days** of daily figures are kept.

@@ "const finCat = k =>"
**`finCat(k)`**: which sales category a good belongs to: crops, eggs/milk/wool, orchard (fruit, grapes, honey), drinks, meat and fish, or other.

@@ "const wrapSell = fn =>"
**Sales**: `sellAll` and `sellOne` are wrapped. Rather than changing the selling code, the wrapper takes a **copy of the crates before**, lets the sale happen, and records whatever **left** the crates at its price, by category. Measuring the change instead of instrumenting every path is a technique used throughout these books.

@@ "dd9 =>"
**Supplies to the diners**: when the diners' daily update runs (`dinerDay`), a global flag `window.__runner` is set (cleared in `finally`); any food taken from the homestead (`takeHome`) while it's set was taken by a **runner**, so its market value is recorded as **supplied**, revenue in kind rather than cash.

@@ "setTimeout(() => {"
**Purchases from the homestead sheet**: a click listener in the **capture** phase (`true`, so it runs before the button's own handler) notes the gold before the click and the kind of button (seeds, buildings, trees and hives), then, after the click has been handled (`setTimeout(…, 0)` runs it once the current event is finished), records the **difference** in gold. Sales buttons are skipped (the sale wrapper covers them), and so are animals, which record themselves when bought or sold ([[homestead/animals/0605-buying-and-selling-animals.js]]).

@@ finPeriod
**`finPeriod(days)`**: totals by type over the last `days` days.

@@ finReport
### The reports

**`finReport()`**, the Financial reports tab ([[homestead/1730-homestead-moved-into-the-main-party-men.js]]):

- **Daily income, last 14 days**: one bar per day, its width relative to the biggest day, green for a profit and red for a loss.
- **Income statement** (yesterday, the last 7 days, all time): sales by category, animals sold back, **total sales**; supplied to your diners at market value; **total revenue**; seeds; **net income**; and **margin** (net income as a percentage of revenue).
- **Cash flow** since the books started: cash from farming (sales minus seeds), then **cash invested** (animals, buildings and land, trees, vines and hives), giving the **net cash** to you; and food sent to the diners, which brought in no cash.
- **Balance sheet**: what the homestead is worth now: goods in the crates and the larder at their prices, **livestock** (chickens, cows and sheep at their purchase price, rabbits and harpies at half a breeding pair each), fish and frogs in the ponds, buildings at cost, and trees, vines and hives at cost.

Things bought before the books started still count as assets, but their purchase isn't in the cash flow.
