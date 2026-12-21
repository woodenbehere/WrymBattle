---
title: Gloamhollow: spells, gear and the chasm
summary: Version 3.21's setup for Gloamhollow, the sorcerers' city under the Storm Isles: two spells for every magic user (Mana Siphon and Wall), wood-and-cloth gear and the Thrift Ring, the city's four night-time shops and sorcerer townsfolk, and the chasm on the world map that only the airship can fly down.
shots: map_umbra
---
@@ ^
### Mana Siphon and Wall

Two spells, learnt by **every** magic user (`MAGES`). Since a tome is for one class, each spell gets a copy per class: `osmose_black`, `wall_white`, and so on, all pointing to the same skill (`SK[id] = SK[s]`), with `teach` naming the real spell to learn.

@@ mpCost
**`mpCost(h, sk)`**: what a spell costs this hero: 1 MP with the Thrift Ring (`h.eco`), otherwise the spell's cost. Twenty-odd places use it.

@@ resetMagicWalls
Every battle starts with no Wall (`resetMagicWalls`, a step before every battle starts).

@@ "hu7 =>"
**Wall reflects magic** (`hurt`): if a magic attack hits a hero whose wall still has charges, one charge is used, violet sparks fly back, a ring flashes, "Reflect" pops up, and the enemy takes **80%** of the damage instead. The hero takes nothing.

@@ "const dh5 = doHero4;"
**Casting them** (this wraps `doHero4` by direct reassignment rather than `hook`):

- **Mana Siphon**: 14 violet motes wind back from the enemy to the caster (each starting a little later, on a wavy path: `sin(q × 9 + k) × 4`), magic × 3.2 damage, and MP gained: 24 + 32% of magic. If the enemy has an MP pool, you can't drain more than it has, and it loses what you take.
- **Wall**: three charges for each standing ally, with a shimmer on each.

@@ "ai7 =>"
**Auto-battle** (`aiChoose`): a mage casts Wall if nobody has one and any enemy has a magic attack, and uses Mana Siphon when below 30% MP (pointless with the Thrift Ring, so skipped then).

@@ "Object.assign(GEAR, {"
### Gear for Gloamhollow

Rods, staves, robes and hats for magic users (nothing metal), and two prizes with no price: the **Thrift Ring** (every spell costs 1 MP) and the **Night King's Hat**.

@@ "const METAL = new Set(["
**`METAL`**: every metal weapon and armour in the game. Gloamhollow's gate magi turn away anyone wearing metal ([[towns/0750-descend-works-from-anywhere-near-the-ch.js]]).

@@ "rc7 =>"
`recalc` notes whether a hero wears the Thrift Ring; `gearLine` adds "Every spell costs 1 MP" to its description.

@@ "Object.assign(SHOPS, {"
**The shops**: The Whittled Wand, Threads of Night, Gloamhollow Stores and the Hall of Whispers (the two spells). All four are **night shops** (`NIGHT_SHOPS`): open after dark, which in an underground city is always.

@@ "const B = SPR.black,"
**The townsfolk**: nothing but sorcerers, made by recolouring the Black Mage's sprite (`mk` spreads the original palette, `...B.pal`, then overrides a few colours).

@@ chasmOnWorld
### The chasm

**`chasmOnWorld`** (a step in `WORLD_GEN_STEPS`): on the north-east Storm Isle, search a ring 3.5 to 7 tiles from the isle's centre for a grass, forest or hill tile with land to its west and north, preferring 4.5 tiles out and the east side (the score is how far from ideal). That tile becomes the **chasm** (`WORLD.chasm`). It runs inside `try … catch`, so a failure can't break world generation. `onChasm(px, py)`: is this point on it?

@@ drawChasmOnWorld
**Drawing it** (`drawChasmOnWorld`, a step in `WORLD_DRAW_STEPS`): the chasm is painted straight onto the world texture, in **both** frames (`tex` and `tex2`, which alternate for animation): three nested ellipses, each darker, built row by row (each row's half-width from the ellipse formula, `hw = r × √(1 − (dy/ry)²)`), with violet specks of light far below, one of which twinkles between the frames.

@@ "bs7 =>"
**You can't walk onto it.** It reuses the check the Blood Moon uses for closed places (`bloodShut`), with a message at most once every three seconds. The airship can't land on it either (`canLand`).

@@ "rm7 =>"
**Descend**: flying the airship within three tiles adds a "Descend" command to the menu, which glides down into the chasm and on to Gloamhollow (`chasmGlide`, then `umbraDown`, in [[towns/0750-descend-works-from-anywhere-near-the-ch.js]]).
