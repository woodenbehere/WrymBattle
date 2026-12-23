---
title: RECIPES: dishes
summary: Every dish that can be cooked: ingredients, price, tags, when it's learned and its star rating.
---
A data file: plain values only, moved out of the code that uses it so that code reads on its own. The **Connections** tab lists every file that uses it.

@@ ^
**`RECIPES`** lists the dishes the diners can cook: each has a name (`n`), its ingredients (`ing`: pairs of an ingredient id and how many; `any:veg` means any vegetable), a base price, tags describing it (comfort, hearty…) that each town's taste is matched against, what it costs to learn in gold (`learn`), and the stars a diner needs before it can (`star`). The homestead, the roastery and the sugar mill add their own dishes to it; meat cuts come from [[data/1210-cuts.js]].

An id can only be used once: a later file's `honeycake` (the homestead's Honey Cake) used to replace the Wisp Honey Cake here, so wisp honey had no recipe. The wisp cake is `wispcake` since v3.272.
