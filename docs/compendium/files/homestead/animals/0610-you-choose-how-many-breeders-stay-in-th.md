---
title: The Rabbitry
summary: Rabbits breed by half again every morning; you choose how many breeders stay in the hutches (more breeders, more Hare Haunch a day), and Bobby sends the rest to the larder. Walk inside to see up to 100 bunnies in four colours.
shots: map_rabbitry
---
@@ ^
**`rabKeep()`**: how many breeders to keep: your choice, between 2 and 66 (12 by default).

**The rabbits' sprites**: made from the Thornhare monster's sprite with its thorns removed (every `t` and `T` in its map replaced by `.`, transparent), in four coats: brown, white, grey and black.

@@ rabbits
**`rabbits()`**: the rabbitry's state: how many, whether surplus goes to the larder automatically, and how many have been sent in total.

@@ rabbitryDay
### Breeding

Each morning (`rabbitryDay`, one of the steps of `farmDay`), if the rabbitry is built and there's at least a pair, the number grows by **half**, rounded down but at least one (`R.n + max(1, floor(R.n × 0.5))`), up to 100. This is **exponential** growth: the bigger the warren, the more it grows, unlike the ponds' S-curve ([[homestead/0560-four-fish-breeding-ponds-where-the-anim.js]]), which slows as it fills. Then, if sending is on, everything over the chosen number of breeders goes to the **larder** as Hare Haunch.

So keeping `k` breeders gives `k / 2` Hare Haunch a day forever: 12 breeders give 6, the maximum 66 give 33.

@@ rabbitRow
**`rabbitRow`**: the rabbitry's row in the Homestead sheet's Animals tab: a buy button, disabled if it isn't built, you can't afford it, or it's nearly full.

@@ "() =>"
**The sheet's buttons** (attached after loading with `setTimeout`): buying a pair adds two (and refreshes the rabbits if you're standing inside); `k+1`/`k-5` style buttons change the breeders kept (checked with a regular expression, `/^k-?\d+$/`); `auto` switches sending on and off. The sheet is redrawn and the game saved.

@@ "const RAB_LINES = ["
**`rabNpcs()`**: up to 100 rabbits spread over two pens with the `(k × 37) mod size` trick, four coats in turn, each with a changing line (as in [[homestead/animals/0580-the-chicken-coop-step-inside-to-see-eve.js]]).

@@ "MAPS.rabbitry = {"
**The map**: 24 × 15: hutches (`ħ`) along the back wall with the sign in the middle, troughs of carrots and greens (`ŵ`), a plank aisle up the middle, and the door. Indoors, and the hutches are solid.

@@ rabbitryTiles
**Drawing** (`rabbitryTiles`, one of `drawExtraTile`'s extra tiles; flat view): the hutches (wooden frames with wire fronts) and the carrot troughs are drawn here. For every other tile (straw, planks, walls), the coop's drawing code is reused by **temporarily pretending** this map is the coop: `IM.id` is set to `'coop'`, the older tile drawers draw it (`below(t)`), and `finally` sets the id back. A quick way to share code that checks the map's id, though a shared helper would be clearer.

@@ "layer('interact', 'rabbitry@4422'"
**Walking into things**: the hutches and trough have lines, the sign opens the breeding settings (`rabSign`, [[homestead/animals/1790-the-rabbitry-sign-is-where-you-run.js]]), and the rabbitry's door on the farm leads inside.
