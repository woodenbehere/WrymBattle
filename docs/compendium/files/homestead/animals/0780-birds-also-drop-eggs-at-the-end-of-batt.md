---
title: Birds drop eggs
summary: Version 3.117: winged monsters leave an egg when you beat them, and the Harpy Queen a whole clutch of six, for the diners' kitchens.
---
@@ ^
**`BIRDS`**: the monsters that count as birds: harpies, sea harpies, the thunderbird, the phoenix, and the Sky Tree's hawks, owls and rocs.

**`rollDrops`** ([[battle/0900-items-dropped-by-monsters.js]]) is wrapped: after the normal drops, each bird adds an egg to the food bag (six for the Harpy Queen) and to the list shown after the battle. The monster's kind is reduced to its **base** first (`monBase`), and the Sky Tree's tier prefix (`sk2_`, matched by the regular expression `/^sk\d_/`) removed, so every tier of every bird counts.
