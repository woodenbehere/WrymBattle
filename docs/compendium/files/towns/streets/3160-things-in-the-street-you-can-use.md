---
title: Things in the street you can use
summary: The mine lift in Ironhold, the murals and rubble on its Sky Road, and the statues of Joseph and Mary in Coralhaven, which street-level towns had left behind on the old maps.
---
@@ ^
**Why it's needed.** The towns were first drawn from above, as maps, and later became streets seen from the front. Doors and people were carried over; a few things that were neither stayed behind on the old maps, where nobody could reach them. This file gives each a place in its street.

@@ ST_FIXED
**`ST_FIXED`**: for each scene, its fixtures: `x` along the street, `r` (how near you must be) and `use` (what it says or does). **`mapThing(has)`** borrows the thing from the town's old map: it finds the person or statue there that passes the test and uses *its* talk, so the words live in one place. `muralLines` reads two murals' texts from `IRON_LORE`.

@@ streetThing
**`streetThing()`**: the fixture beside the hero, if they're standing up against the buildings (the lift isn't used from the far kerb). The Use button asks for it after people and doors ([[ui/2970-jump-and-use-buttons.js]]).

@@ paintStreetLift
**`paintStreetLift`**: an iron cage in a wooden frame: the dark shaft, two posts, a pulley wheel (a circle), two cables, the cage's bars, and a red lever with a lamp that also joins the street's `lights`, so it glows at night. It's drawn once, with the rest of the street.

@@ paintStreetMurals
**`paintStreetMurals`**: four small reliefs on the pillars of the Sky Road arch. `panel` is a carved stone slab and `ship` a tiny airship, three gold bars; the four combine them to suggest what each mural's text describes.
