---
title: The homestead
summary: The family farm south of Castle Valemont: fields, seasons, ponds, the farmhouse and its furniture, the orchard, vineyard, beehives and brewing, the books, the isometric buildings, decorating and sitting. The animals, Bobby, coffee and sugar have folders of their own.
shots: map_farm night-farm map_farmhouse map_greenhouse
---
The homestead grew in layers, one version at a time, and the files read best in roughly this order:

- **The farm itself**: [[homestead/0550-seasons-and-the-homestead.js]] (fields, crops, seasons and the farm's tile codes), [[homestead/0560-four-fish-breeding-ponds-where-the-anim.js]] (fish ponds), [[homestead/1470-willow-pond-just-east-of-the-homestead.js]], [[homestead/1710-orchard-vineyard-bees-brewing-crops-brew.js]] (orchard, vines, hives, the brewery and winery), and [[homestead/0500-the-farm-and-towns-can-zoom-out-too-tou.js]] (zooming out).
- **The farmhouse**: the catalog of mail-order furniture ([[homestead/0650-the-farmhouse-the-catalog-mail-order-fur.js]]), the bigger house with bedroom, kitchen and living room ([[homestead/1700-the-bigger-farmhouse-bedroom-kitchen-liv.js]], which also holds the main loop), choosing what to do there ([[homestead/1270-in-the-farmhouse-you-can-always-choose.js]]).
- **Running it**: the journal's homestead tab ([[homestead/0660-the-journal-s-homestead-tab-and-auto-arr.js]]), the ledger and the books ([[homestead/1720-the-homestead-ledger.js]], [[homestead/1740-homestead-books.js]], [[homestead/1760-homestead-ledger.js]]), and the homestead in the party menu ([[homestead/1730-homestead-moved-into-the-main-party-men.js]]).
- **Going isometric**: the farmhouse in 3D ([[homestead/2200-the-isometric-farmhouse.js]]), the family meal acted out in it ([[homestead/2250-the-family-meal-plays-out-in-the-isometr.js]]), and every other building ([[homestead/2290-the-farm-buildings-go-isometric.js]]); then walk-in brewery and winery ([[homestead/2380-walk-in-brewery-and-winery-with-every-pi.js]]).
- **Living in it**: the action rings at home ([[homestead/2330-a-tidier-action-ring-at-home.js]], [[homestead/2350-farming-ring.js]]), standing beside long furniture ([[homestead/2340-a-person-standing-beside-long-furniture.js]]), decorating ([[homestead/2890-decorating.js]]) and sitting ([[homestead/2920-sitting-and-furniture.js]]).

The subfolders: [[homestead/animals]] (coop, barn, rabbitry, aviary, bees, the stable and hand-drawn animals), [[homestead/bobby]] (the old farmhand), [[homestead/coffee]] (grove, roastery, coffee bar) and [[homestead/sugar]] (cane and the mill).

A pattern to notice throughout: the farm's state is one saved object (`farm()`), each morning is one function (`farmDay`) that every feature hooks to do its overnight work, and each building is added by wrapping the farm map's `build`.
