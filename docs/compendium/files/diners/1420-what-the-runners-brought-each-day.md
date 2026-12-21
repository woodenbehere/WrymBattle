---
title: The runners' deliveries
summary: Version 3.136.4: a report of what the runners brought each day, as a chart of deliveries against what the kitchen used, bars of what was delivered most, and a line per morning.
---
@@ runnerReport
**`runnerReport(D)`**: if there are no runners, how to get them; if deliveries haven't been recorded yet, a note. Otherwise:

- A **chart** of ingredients delivered against ingredients used, day by day (`hsChart`, the game's shared bar chart). If deliveries keep up with use, the kitchen stays stocked.
- **Bars** of the most delivered foods this week, scaled to the largest, with their value.
- **Each morning**: how many arrived and what, or that a load was lost in an ambush, or that the runners stayed home.
