---
title: The Rabbitry (settings)
summary: Version 3.131's rabbitry: buy a breeding pair and they multiply every morning, up to 100, with everything over the breeders going to the larder as Hare Haunch for the diners. This file holds only its numbers; the rabbitry itself is in the next file.
shots: map_rabbitry
---
@@ ^
- **`RAB_CAP`** (100): the most rabbits the hutches hold.
- **`RAB_KEEP0`** (12): how many breeders are kept by default.
- **`RAB_KEEP_MAX`** (66): the most breeders you can choose to keep (two thirds of capacity, so that a day's growth of +50% still fits: 66 × 1.5 = 99).
- **`RAB_PAIR`** (600 gold): the price of a pair.

Everything else is in [[homestead/animals/0610-you-choose-how-many-breeders-stay-in-th.js]]; the file was split from the original single file at a version boundary.
