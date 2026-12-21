---
title: The diner's inventory tab
summary: Version 3.107's inventory page: for each dish on the menu, how many servings the kitchen can make; for each ingredient, how much is in the kitchen, at the homestead and in your pack, and how long the kitchen's supply will last at the past week's pace.
---
@@ dinerInv
**`dinerInv(t, D)`**:

- **Dishes on the menu**: servings the kitchen can make now (`servings`, [[diners/1230-bookkeeping-for-each-diner.js]]) and how many it could with the homestead and your pack too, badged OUT, LOW (under 5) or OK. Each dish is counted on its own; dishes sharing an ingredient draw on the same stock, which the note says.
- **Ingredients**: each ingredient the menu needs, once (with the dishes that use it and the most a plate needs). The foods that fit it are gathered (for `any:` ingredients, every fitting food seen anywhere), then: how many in the kitchen, at home and in your pack; how many were used this week; and **how long the kitchen will last** (stock ÷ average daily use). The badge: **NONE** if there's none anywhere, **OUT here** if there's some at home or in your pack, **LOW** if it'll last under two days or under three plates, else OK. For `any:` ingredients each fitting food gets its own line.
- A reminder of how to restock.
