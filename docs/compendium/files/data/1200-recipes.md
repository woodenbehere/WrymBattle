---
title: RECIPES: dishes
summary: Every dish that can be cooked: ingredients, price, tags, when it's learned and its star rating.
---
A data file: plain values only, moved out of the code that uses it so that code reads on its own. The **Connections** tab lists every file that uses it.

@@ ^
**`RECIPES`** lists the dishes for the farmhouse kitchen and the diners: each has a name (`n`), its ingredients (`ing`: pairs of an ingredient id and how many; `any:veg` means any vegetable), a price, tags describing it (comfort, hearty…), which step of learning unlocks it (`learn`), and a star rating. Cooking and the diners read it; meat cuts come from [[data/1210-cuts.js]].
