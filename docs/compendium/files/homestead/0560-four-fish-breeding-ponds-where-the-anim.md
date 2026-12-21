---
title: The fish-breeding ponds
summary: Version 3.130 put four ponds where the animal pen used to be. Stock one with a pair of any fish you've caught and they breed every morning, following the logistic S-curve of real populations; Bobby nets the surplus into the larder for the diners, keeping each pond at the size where it grows fastest. Frogs move in too.
shots: map_farm
---
@@ ^
**`POND_RECTS`**: the four ponds' rectangles on the farm. **`POND_CAP`** (30): the most fish a pond can hold. **`POND_KEEP`** (15): the size Bobby nets down to. **`POND_R`** (2/3): the growth rate. Pond tiles (`ƥ`) are solid.

**`ponds()`**: the four ponds' state (which fish, how many, whether Bobby nets them daily), created when first needed. **`pondIx(tx, ty)`**: which pond a tile belongs to.

@@ pondNear
**`pondNear()`**: the pond the hero is facing, or failing that any pond right beside them, so its commands show in the action menu.

@@ pondsDay
### How fish breed

Each morning (`pondsDay`, one of the steps of `farmDay`), for every stocked pond with at least a pair, the population grows by the **logistic equation**:

> x′ = x + r · x · (1 − x / K)

with growth rate r = 2/3 and capacity K = 30. When the pond is nearly empty, `(1 − x/K)` is close to 1 and the fish multiply quickly (two thirds more each day); as it fills, that factor shrinks towards 0 and growth slows to a stop at 30. Plotted over time it makes an **S-curve**, the classic shape of real animal populations in a limited space. The exact (fractional) population is kept in `p.x` so small daily gains add up properly; the whole number shown is `p.n`.

**Netting the surplus**: the curve grows fastest at **half** capacity, where the daily gain r · K/4 is exactly 5 fish. So once a pond passes 15, Bobby nets it back down to 15 each morning (if daily netting is on), and those fish go into the **larder**, where the diners' runners collect them. That's the most fish a pond can give per day, forever. (`1e-9` guards against a value like 15.999999 rounding down wrongly.)

**Frogs**: every stocked pond also has frogs following the same curve, starting from two, netted the same way into the larder as Frog Legs.

When it's the latest day being processed, the news reports what was netted.

@@ pondRefresh
`pondRefresh()`: repaints the farm and the menu after a change.

@@ pondMenu
**`pondMenu(i)`**:

- **An empty pond**: choose a fish you have at least two of (from your basket, pack or the larder, the first seven alphabetically), and a pair goes in (taken from what you carry first, then the larder).
- **A stocked pond**: how many there are and how it grows; net everything but a breeding pair of fish and of frogs into the larder; switch daily netting on or off; or release them all (with a confirmation).

@@ "layer('interact', 'farm@4243'"
Walking into a pond opens its menu.

@@ pondTiles
**Drawing a pond tile** (`pondTiles`, one of `drawExtraTile`'s extra tiles): water with ripples and a stone **rim** only on the tile edges that are the pond's edges (checking whether the tile is on the pond's left, right, top or bottom row), a lily pad (with a frog on it if there are frogs) on some tiles, and the **fish**: up to 12 shown, spread across the pond's tiles (each tile draws the fish whose number is its own index plus multiples of the tile count), each a little body, belly and tail pointing one way or the other.

