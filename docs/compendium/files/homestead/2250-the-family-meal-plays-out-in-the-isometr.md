---
title: The family meal in the isometric farmhouse
summary: Version 3.193 redid the family meal cut scene inside the isometric farmhouse's own kitchen and dining room, with the party and Bobby in their places, instead of a separately painted picture.
shots: map_farmhouse
---
@@ ^
**`mealScene(used)`** plays after a family meal is cooked ([[homestead/1700-the-bigger-farmhouse-bedroom-kitchen-liv.js]]): a 10.4-second effect in four phases of equal length, each with a caption (cooking, serving, the toast, supper), drawn with the farmhouse's real rooms:

- **The rooms**: the Kitchen for the first phase and the Dining Room for the rest, each painted by `homePaint` ([[homestead/2200-the-isometric-farmhouse.js]]) and cached like a normal visit.
- **Who's there**: `spr(k)` is Bobby (`hob`) or the hero of that class if they're in the party (`campHero`). Three sit on the far side of the table facing us (Ilse, Bobby, Morrow) and three on the near side with their backs to us (Garrick, Vesh, Senna), each with a depth so the table and plates sort correctly between the rows.

**Cooking**: Ilse at the stove with her back to us, Bobby chopping behind the island, Vesh rummaging in the icebox (his walking frame alternating as if he's shifting things). The **stirring spoon** sways in the pot (`sin(t × 6)`), steam rises from it in six fading puffs, the knife moves on the board and vegetables in the colours of the goods actually used pile up.

**Serving, the toast and supper**: the table laid with plates, food and mugs (drawn with the table, so the near row sits in front of them); for the toast every **mug** rises, they meet over the table with a **clink**, and "Cheers!"; then steam over second helpings. Warm glows from the candles and the hearth.
