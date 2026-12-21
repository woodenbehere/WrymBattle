---
title: Status icons for each diner
summary: Version 3.129 put two small icons on each diner's journal line: a bowl showing whether food is in stock (green), running low (yellow) or out (red), and a gold coin that turns red when wages are owed. Tapping them opens that diner's inventory or till.
---
@@ dinerStockLevel
**`dinerStockLevel(D)`**: the same OK / LOW / OUT tests the inventory tab shows ([[diners/1590-diner-inventory-tab-for-the-dishes-on-t.js]]), boiled down to one answer:

- For each **dish** on the menu: out if no servings can be made, low if fewer than 5.
- For each **ingredient** the menu needs (each counted once, at the most any dish needs of it): out if the kitchen has none; low if the stock will last **less than two days** at the past week's pace (stock ÷ average daily use) or is less than three plates' worth.

Any OUT makes the whole diner out; otherwise any LOW makes it low. The rules themselves (`dishLevel`, `menuSpecs`, `ingLevel`) are shared with the Inventory tab ([[diners/1590-diner-inventory-tab-for-the-dishes-on-t.js]]), so the icon and the tab always agree.

@@ DSTAT_COL
**`DSTAT_COL`**: green, yellow and red.

@@ dinerIcons
**`dinerIcons(t, D)`**: the two icons as **inline SVG** drawn on a 12 × 12 grid with `shape-rendering="crispEdges"` (so the little rectangles stay sharp, like pixel art): a bowl (with steam rising unless it's out) in the stock colour, and a coin. Each is a button with a full description as its label (so a screen reader says "Something is running low at Valemont. Open its inventory."), pointing at the right tab.
