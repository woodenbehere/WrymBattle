---
title: Sea battles
summary: Monsters at sea: a sea backdrop with the boat's deck, by day and by night; three strengths of each sea monster; harder the further you sail from the dock; and the encounter counter while sailing.
---
Version 3.16 added fights at sea, aboard the little boat. Three ideas are worth noticing: the **encounter counter** (how most RPGs decide when you're attacked), **tiers** of the same monster at different strengths, and **difficulty by distance** from safety.

@@ ^
**Sea backdrops.** Two new colour sets for `makeFieldBg`: day (blue sky, deep blue water) and night (near-black sky, dark water).

@@ "'makeFieldBg',"
**Painting the sea.** After the normal backdrop, nine wavy lines across the water (each a sine wave, shifted along so they don't line up) and, on the right, **the boat's deck**, where the party stands: planks (lighter stripes every 6 pixels), a dark edge and a railing of posts. At night everything is darker and a pale moon hangs in the sky.

@@ "const SEA_TIERS = ["
**Three strengths of each sea monster.** The monsters are defined once in `SEA_BASE` ([[data/0690-sea-base.js]]). For each one, three copies are made:

| Suffix | HP and attacks | Rewards |
|---|---|---|
| none (`kraken`) | 40% | 45% |
| `_2` | 70% | 75% |
| `_3` | 100% | 100% |

Each copy is a new object made with **spread syntax** (`{ ...B, hp: … }` copies every field then changes some), including copies of each attack (`B.atk.map(a => ({ ...a, … }))`, otherwise the three tiers would share and change the same attack objects). All are drawn 4 times as big (`scale`), can be stolen from once, fight on the sea backdrop, and get their size from their pixel map.

@@ "const SEA_DAY = ["
**Who you meet.** By day: sea serpents, giant crabs, sahagin and storm harpies; by night: the kraken, ghost pirates, the abyssal angler and sirens.

@@ seaTier
**`seaTier()`**: how far the boat is from the end of the harbour's pier, in tiles: under 10 is the weakest tier, under 24 the middle, beyond that full strength. Close to shore is safe to learn on; the open sea is dangerous.

@@ seaPool
**`seaPool()`**: the day or night groups, with the right tier's suffix added to each name.

@@ seaBattleAtNight
**`seaBattleAtNight`** (a step after every battle starts): a sea battle at night repaints the backdrop as the night sea.

@@ "layer('tickClock'"
**When you're attacked at sea.** Each tick, while sailing (and encounters are on):

1. How far the boat moved since the last tick is measured (ignoring tiny moves and huge jumps, which mean a teleport, not sailing).
2. Nothing happens in the tide dragon's whirlpool before it's beaten (its own fight), or near land.
3. Distance sailed is added up; for each **tile** sailed, the danger counter `S.seaDanger` goes down by 1 (1.3 at night, so night seas are busier).
4. When it reaches 0, a battle starts with a random group, and the counter is reset to a random **18–31** tiles.

A random counter like this, rather than a chance every step, makes fights neither too close together nor too rare: you always get at least 18 tiles of peace.
