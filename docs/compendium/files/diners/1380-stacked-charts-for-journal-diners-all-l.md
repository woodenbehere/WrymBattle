---
title: Stacked charts for all diners
summary: Version 3.110's charts for the combined view: each day's sales and profit as a bar split into a coloured piece per town, with losses extending left of a zero line.
---
@@ DSTACK_COL
**`DSTACK_COL`**: a colour per town, in order.

@@ dinerStackCharts
**`dinerStackCharts(A, day)`**: the days of the last week with any business, and for each a **stacked bar** built from HTML elements (no canvas), each piece positioned by `left` and `width` in percent:

- The chart's width covers the **largest total of gains** in any day plus the **largest total of losses** (`pos` and `neg`), and the **zero line** sits at `neg / (pos + neg)` of the way across.
- Each town's piece starts at the zero line and stacks **rightwards** if it made money, or **leftwards** (striped, dimmer) if it lost, keeping a running edge for each direction (`px`, `nx`).
- At the end of each row, the day's total.

Two charts, daily sales and daily profit, with a legend.

@@ "dOv.addEventListener('click', e => {"
**Tapping a piece** shows which town, which day and the amount in the sheet's message line, and highlights it.
