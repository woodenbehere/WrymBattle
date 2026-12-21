---
title: The other four dragons' turns
summary: Frostfang, Gravemaw, Zephyrion and Maelstrom: how each chooses its attack, and the attacks only they have.
---
`dragonAct` ([[battle/0140-dragon-ai.js]]) hands a dragon its turn by its `variant`. The Ember Dragon's AI is in that file; the other four are here. Each was first written next to its dragon's lair (Frostfang's in the steeple file, Gravemaw's in its world file, Zephyrion's in Highmere's, Maelstrom's in the isles file) and they were gathered here in v3.259 so the boss fights can be found and compared.

All four follow the Ember Dragon's pattern: every fourth turn the dragon **charges** (a warning line, nothing else), and on the next turn unleashes its big breath; otherwise it rolls a random number and picks an attack, each with its own share of the roll.

@@ frostAct
**`frostAct(d)`**: **Frostfang**'s battle AI. Every four turns it rears back (a turn of warning), then breathes a **Blizzard** (900–1,000 ice to all). Otherwise: Glacial Claw 28%, a tail lash at the front row 17%, Ice Spikes 17%, Frost Breath (480–560 to all) the rest.

@@ iceSpikes
**`iceSpikes()`**: three bursts of frost on one hero, then 560–660 ice magic damage.

@@ "const SAND = ["
**Gravemaw.** `SAND` is the palette for its dust and rubble.

@@ rockfall
**Rockfall**: rocks rain down on the party (particles falling from the top of the screen), then 420–500 physical earth damage to each.

@@ landslide
**Landslide**, its charged attack: the dragon rears, the screen flashes sandy and shakes, a **wall of earth** rises up over the party and falls back (a brown rectangle whose top follows `H − sin(p·π) × 90`), then 880–980 to everyone.

@@ earthAct
**`earthAct(d)`**: Gravemaw's turn. Like the Ember Wyrm ([[battle/0140-dragon-ai.js]]), it **telegraphs** its big attack: every 4 turns it digs in ("The whole cavern trembles…"), and on its next turn unleashes Landslide. Otherwise:

| Chance | Attack |
|---|---|
| 25% | Granite Claw (700–800 to one) |
| 17% | Tail Lash on the front row |
| 16% | **Petrifying Glare** (200–260 and a 30% chance of **stone**) |
| 22% | Rockfall |
| 20% | Sand Breath (earth breath on everyone) |

@@ "const STORM = ["
### Zephyrion, the Sky Dragon

**`cyclone()`**: particles spiralling round the party, then 600–700 magic damage to everyone.

@@ skyAct
**`skyAct(d)`**: every 4 turns it gathers thunderheads, then unleashes **Tempest** (1,000–1,100 lightning to everyone). Otherwise:

| Chance | Attack |
|---|---|
| 22% | Gale Talon (to one) |
| 16% | a **dive** at the back row |
| 16% | Siren Gale (to all; may confuse) |
| 22% | Cyclone |
| otherwise | Lightning Breath |

@@ "const TIDE = ["
### Maelstrom, the Water Dragon

`TIDE` is the palette of its water effects. **`makeEnemy('tidewyrm')`** creates it:

- a dragon (`kind: 'wyrm'`) of the `tide` variant with **70,000 HP**;
- drawn in look 6 (the water dragon in [[art/2650-hand-drawn-dragons.js]]);
- three steals.

@@ tideAct
**`tideAct(d)`**, its turn. Every 4 turns it sinks and the sea begins to turn; next turn, **Tidal Wave** (950–1050 to everyone). Otherwise:

| Chance | Attack |
|---|---|
| 24% | Riptide Fang (800–900 to one) |
| 18% | Undertow (to all; 20% chance of confusion) |
| 16% | Brine Spray (to all; 40% chance of poison) |
| 12% (only below 80% HP) | **Rising Tide**: heals itself 4,000 |
| otherwise | Water Jet (to all) |

The healing is what makes it a test: without enough damage, the fight drags on.
