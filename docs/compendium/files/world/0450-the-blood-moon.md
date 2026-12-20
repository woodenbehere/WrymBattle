---
title: The Blood Moon
summary: Every other full moon rises red. The dead walk the wilds, town and castle gates are barred, the hidden valley glows behind the magi's barrier, and the kings pay a bounty for every zombie slain.
---
Version 3.2 made the moon matter. On every **second** full moon, the night is a **Blood Moon**: only zombies, ghouls and zombie knights roam the wilds, the gates of Valemont and the towns are shut until dawn, and the kings offer a reward for thinning the horde.

@@ ^
**Working out when.** The moon's cycle is 15 days ([[world/0440-sky-icon-moon-phases-weather-and-what-co.js]]):

- `moonAt(d)` is day `d`'s place in its cycle (7 = full);
- `cycleAt(d)` is which cycle it's in (0, 1, 2…).

**`bloodDay(d)`** is true on the full-moon day of every **odd** cycle: every other full moon, once every 30 days.

**`bloodNight()`**: a night runs from 18:00 to 7:00 the next morning, crossing midnight. So after 18:00 it checks today; before 7:00 it checks **yesterday**. It returns the day the Blood Moon belongs to (or 0), so the same night is recognised either side of midnight.

`isBloodMoon()` is true when it's dark and a Blood Moon night. `nextBlood(from)` finds the next Blood Moon day by trying each day in turn (130 days is more than enough). `zKills()` counts every undead the party has slain, by adding up the kill counts with `reduce`. `inValley(px, py)` tests whether a pixel position is in the hidden valley, which the magi protect.

@@ "'moonName',"
**Naming it.** Tonight's moon is called "Blood Moon"; and within a week of the next one, the sky readout warns "Blood Moon in 3 days".

@@ "layer('tickClock'"
**Announcing it.** When the red moon rises, once per Blood Moon (`bloodSaid` remembers which), you're told the dead are walking and the gates are shut. When it sets (between 5:00 and 12:00 the morning after) you're told it's over.

@@ "Object.assign(MON, {"
**The dead**:

| Monster | HP | Speed | Notes |
|---|---|---|---|
| Zombie | 3,000 | slow | |
| Ghoul | 4,200 | fast | |
| Zombie Knight | 7,000 | | Grave Blade (460–540); Death Rattle on everyone, with a 30% chance of **confusion** |

All are weak to **fire and holy**. Each is a letter-map sprite (the zombie knight's sword is the `s` column down its right side).

@@ "const ENC_BLOOD = ["
**`ENC_BLOOD`**: the groups of the dead. Under a Blood Moon (outside the valley), the encounter pool is these groups **three times** plus only the first two normal groups, so nearly every fight is undead. The encounter rate is also 2.5 times higher ([[mapUpdate]]).

@@ bloodShut
**`bloodShut(px, py)`**: is this tile shut tonight? The world map's `walkable` asks it. It's shut if it's:

- **the castle's gate**, approached from the south (the gate is five tiles below the castle);
- **a town** (Thornwick, Coralhaven, Stormhaven).

The tile you're **already on** is never shut, so you can't be trapped. Walking into a shut gate tells you so, at most every 2.6 seconds (`bloodSayT`).

@@ drawBlood
**`drawBlood(dt)`**, over the night on the world map:

- **A red wash** over everything, stronger as night deepens (`nightAmt`).
- **The valley's barrier.** An ellipse of golden light around the hidden valley: a **radial gradient** that's clear in the middle and brighter at the rim, pulsing, with a bright outline. The canvas is **scaled** vertically (`scale(1, ry/rx)`) so a circle becomes the ellipse. Eight **magi** stand round it, spaced by angle (sine and cosine), each with a column of light rising above them (a vertical gradient), robes in three colours and a hand glowing, and sparks rising.
- **Barred gates.** Iron bars (vertical strips every 3 pixels) over the castle gate and Thornwick.
- **The shambling dead.** Three zombies outside each, wandering in slow loops (sine and cosine of time with different speeds, so the path isn't a simple circle), bobbing as they walk, with green skin and red eyes.

@@ "const BMQ_TIERS = ["
### The kings' Blood Moon Hunt

**`BMQ_TIERS`**: the rewards, by how many undead you slay in one Blood Moon:

| Slain | Gold | Also |
|---|---|---|
| 5 | 3,000 | 2 Elixirs |
| 15 | 8,000 | 2 Grand Elixirs |
| 30 | 20,000 | the Sunlit Charm (+8 to strength, magic and both defences) |
| 50 | 40,000 | **Dawnbringer** (Garrick's sword, attack 100) |

Each gear reward is given only once; after that you get extra gold instead (`again`).

@@ bloodKingLines
**`bloodKingLines(king)`**: what any king says about the hunt, given his name. It returns lines to say, or `null` if he has nothing to add (so his normal talk continues).

- **No hunt yet, and a Blood Moon within a week:** he warns you and gives you the hunt. It records the night and your undead **count so far** (`base`), so only kills from now count.
- **A hunt is on:**
  - while it's still to come, or the moon is up, he reminds you of the tiers and your count, **once a day per king** (`bmqRem`);
  - **after dawn** the morning after, he counts your kills (`zKills() − base`), finds the highest tier reached, pays the reward, records your best, and saves.
- **Fewer than five:** he says there'll be another red moon.

Any king can take your report, since you might be anywhere when dawn comes.
