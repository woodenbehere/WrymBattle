---
title: Castle Arcanum, Highmere, the Isle of Aether and its tower
summary: Version 2.7's big chapter: the magi's spells, items and gear; the sailing ship; the storm wall around the Isle of Aether; the hidden village of Highmere; Castle Arcanum and the ritual that raises the isle; the hundred-floor Tower of Aether, generated floor by floor; and Zephyrion, the Sky Dragon.
shots: map_highmere map_arcanum battle_skywyrm
---
@@ ^
**`tintHex(hex, to, a)`**: blends one colour towards another by fraction `a` (each of red, green and blue is read from the hex text with `parseInt(…, 16)`, blended, and written back with `toString(16)` and `padStart`). Used everywhere to make "the same monster, but in other colours".

**The magi's spells**: Grand Mend, Rebirth, Sunburst, Skyfall (meteors on every enemy), and two summons: Valgard (which may **cleave** an enemy in two) and Emberwing (which revives and heals the party). Their powers, their tomes (expensive, level 30 and up), and three new items: the Grand Potion, Greater Tonic and Grand Elixir.

@@ "Object.assign(GEAR, {"
**Gear** of the magi, sold in Highmere's shops (`SHOPS`), and the magi's sprites.

@@ "const BOAT = {"
### The sailing ship

**`BOAT`**: a 16-pixel letter-map sailboat (red sail, white canvas, wooden hull). **`drawBoat`** draws it, mirrored when sailing west, with two specks of white **wake** at bow and stern that swap places four times a second. **`drawParkedBoat`** bobs it at its mooring. **`placeBoat`** ties it at the end of the new port's pier. **`overIsle()`**: is the party over the Isle of Aether (where the airship can't land)?

@@ "const STX = 10,"
### The storm wall

Until Zephyrion is beaten, a ring of storm surrounds the risen isle. Its shape is an ellipse with radii `STX` × `STY` tiles; **`stormNorm(x, y)`** gives a position's elliptical distance from the isle's centre (1 on the storm's edge).

@@ stormHit
**`stormHit(ox, oy)`**: flying **into** the storm (getting nearer the centre while inside the ellipse) throws the airship back: it returns to where it was, gets a **knock-back** velocity outwards (`S.knock`, 240 pixels a second for 0.6 seconds), and a lightning bolt, a flash, a shake and a line. Ships at sea sail through (this is only called for flying).

@@ "const STORM_PUFFS = Array.from({ length: 70 }, (_, i) => ({"
**`STORM_PUFFS`**: 70 clouds spaced round the ring, each with an angle, a distance (82–118% of the radius) and a size, from fixed formulas so the storm looks the same every time.

@@ drawStorm
**`drawStorm(dt, top)`** is called twice per frame:

- **Below the ship** (`top` false): each puff's **shadow**, then the clouds themselves, three overlapping circles in darker to lighter grey (lit from the upper left). The whole ring **rotates** slowly (`t = S.t × 0.05` added to every angle).
- **Above everything** (`top` true): 120 rain streaks scattered round the ring, and now and then a **lightning bolt** (a jagged line downward, white then yellow) with a flash, brighter if you're close.

It's skipped entirely when the storm is off screen.

@@ canLand
`canLand()`: open ground, and not the isle.

@@ "MAPS.highmere = {"
### Highmere

The hidden village of the magi, in the valley only the airship can reach: floating lanterns, a fountain, the magi's shops and an inn.

@@ "const MAGI_CIRCLE = ["
### Castle Arcanum

**`MAGI_CIRCLE`**: eight places in the Circle of Magi. **Castle Arcanum** itself: the thrones of King Corvin and Queen Elowen, the Grand Library (with books to read), the Circle of Magi, and eight magi who wander the halls, created with `MAGI_CIRCLE.map(…)` and spread into the list (`...`). Each remembers its circle position.

@@ raiseIsle
**`raiseIsle()`**, the cutscene that raises the Isle of Aether:

1. **Gather.** Every mage takes their place in the circle (`n.circle`).
2. **Chant.** For 2.6 seconds, violet and blue particles stream from each mage to the circle's centre (their velocity is the distance to the centre × 1.6, so they arrive together), and a ring pulses outwards.
3. **Rise.** A white flash and a shake; the story flag is set and the **world is rebuilt** with the isle (generated but hidden until now, [[world/0190-world-map.js]]); the cinematic of the isle rising plays (`isleCine`).
4. **Afterwards.** King Corvin explains the tower and sends you to King Aldous for a ship.

@@ "const TW_TIERS = ["
### The Tower of Aether

A hundred floors, **generated** like the mine ([[dungeons/0350-deepdelve-seeded-cave-generator.js]]). Five tiers of 20 floors, each with a name prefix, a tint, a strength multiplier and a palette. This is the design the later twenty-floor dungeons copied (see Optimizations & corrections).

@@ "const TW_BASE = ["
**The monsters**: eight base monsters, copied for each tier with HP × 1.3`m`, experience × 2.2`m`, gold × 2`m`, attacks × (0.9 + 0.35`m`) and colours tinted 40%. Two backdrops: the tower's white stone and the storm above.

@@ "for (const [n, t] of ["
**The Colossi**: on floors 25, 50 and 75 a giant (the Yeti Chieftain's shape, much stronger, tinted by tier) guards the stairs.

@@ "MON.skyicon = {"
Zephyrion's bestiary icon, and the **waystone** (see [[dungeons/0720-the-waystone-wakes-on-a-triple-tap-it-g.js]]). **`TW_GEAR`**: unique gear in the first chest of floors 20, 40, 60 and 80.

@@ towerGen
**`towerGen(n)`**: floor `n` from the cave generator, seeded by its number, its size varying with `n`, with crystals in the walls and extra chests every tenth floor.

@@ makeTowerFloor
**`makeTowerFloor(n)`**:

- **Stairs** to the floors above and below.
- **The Colossi** on floors 25, 50 and 75, guarding the stairs.
- **Zephyrion** at the top.
- **Chests:** the unique gear, or loot by tier.
- **The Tower Warden** on floor 1, who sends you to the highest tenth floor you've reached.
- **Waystones** on every tenth floor.
- **Encounters:** five groups, rotated through the base monsters by floor number.
- **Highest floor:** recorded as `towerMax`.

@@ ensureMap
**`ensureMap(id)`**: makes maps that are generated on demand: houses (`h_…`) and tower floors (`tw1`–`tw100`). Other files hook it to add their own (the Sky Tree, the Rabbit Hole…).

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

@@ doHero3
### The magi's spells in battle

**`doHero3(h, id, tg)`** (the third link of the action chain):

- **Grand Mend**: heals everyone magic × 22.
- **Rebirth**: revives at full HP.
- **Sunburst**: an expanding white-and-orange burst, magic × 60.
- **Skyfall**: the screen darkens and meteors streak down, fire on every enemy, then damage to all.
- **Valgard**: a summon whose sword sweeps across the screen; each enemy that isn't a boss has a **25% chance to be cleaved** (damage equal to its remaining HP), otherwise magic × 40.
- **Emberwing**: rising fire; the fallen revive at half, the rest are healed.

Anything else goes on to the next link.
