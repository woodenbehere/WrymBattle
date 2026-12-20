---
title: The Farming ring
summary: Version 3.201 put the whole Homestead book and the field work into nested touch rings under one Farming entry: field work, Buy (with seeds sorted by season), Build and Sell, plus a slider to buy any number of seeds or animals. It does this by reading the Homestead sheet's own HTML and pressing its buttons, so the sheet stays the single source of truth.
shots: map_farm
---
@@ ^
### Reusing the Homestead sheet

The Homestead sheet ([[homestead/animals/0630-like-the-rabbitry-you-choose-how-many-h.js]]) already knows everything: what can be bought, at what price, what's built, what's disabled. Rather than repeat all of that for the touch rings, this file **reads the sheet**.

**`frmTab(tab)`**: switches the sheet to a tab (without showing it), draws it, and **scrapes** each row: its name, its description, and its buttons (label, whether disabled, and their `data-` attributes, which identify what the button does). Then it puts the sheet back on the tab it was on. **`frmTabs()`**: the sheet's tab list.

@@ frmPress
**`frmPress(tab, attrs)`**: "presses" one of the sheet's buttons: draws that tab, finds the button with exactly those `data-` attributes (`CSS.escape` makes their values safe in a selector), and calls its `click()`. Whatever note the sheet would have shown is said in the log instead. So buying through the ring runs exactly the same code as buying through the sheet.

@@ frmOpen
**`frmOpen(title, items, hint)`**: shows a ring of choices with a hint line (the title and your gold). **`FRM.stack`** is a stack of the rings you've gone through, so **‹ Back** returns to the previous one (or, at the top, to the system ring).

@@ frmRoot
### The rings

**`frmRoot(field)`**: **Field work** (the commands for the plot you're on, if any), **Buy**, **Build**, **Sell**, and the full **Homestead book**. **`frmGo`** opens a ring and pushes it on the stack; **`frmRefresh`** redraws the current one after something changes.

@@ frmField
**Field work**: the plot commands (till, plant, water, harvest…), each closing the rings when chosen.

@@ frmBuy
**Buy**: one entry per sheet tab except Build and Sell (seeds, animals, the orchard…).

@@ frmSeasons
**Seeds by season**: the seed rows are grouped by the season their description starts with (found with a regular expression), current season marked "(now)", with a hint about the greenhouse.

@@ frmRows
**`frmRows(tab, title, flt)`**: a ring of a tab's rows:

- **Already built**: a tick and a reminder of what it does.
- **One button**: pressing it does it; if it's disabled, the ring says why (not enough gold, worked out by reading the price in the label, or not available). Buildings get a confirmation ring with their description first.
- **Several buttons** (buy 1, 5, 10): a sub-ring of them, plus **Custom amount** if the row supports it.

@@ "'openSysRing',"
**On the farm and in the greenhouse**, the system ring shows a single **Farming** entry instead of all the field commands and the Homestead book.

@@ frmQty
### Buying any number

**`frmQty(R)`**: does a row support custom amounts? Its buy buttons have data values ending in `:N` (`seed:turnip:5`); the unit price is the button's price divided by `N`. Animals are capped at 100, seeds at 99.

@@ "const slOv = document.createElement('div');"
**The slider sheet**: a range slider with − and + buttons, showing the amount and total cost, with **Buy** disabled if you can't afford it. Its maximum is what you can afford (up to the cap).

@@ "$('slOk').onclick = () => {"
**Buying**: a temporary button with the right data attribute (`seed:turnip:37`) is created inside the sheet's list, clicked, and removed. The sheet's own click handler treats it like any of its buttons, so the custom amount goes through the normal buying code.
