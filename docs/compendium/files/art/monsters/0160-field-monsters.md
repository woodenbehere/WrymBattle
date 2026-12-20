---
title: Field monsters
summary: The first monsters' data, the pixel monster drawer, elemental weaknesses, where enemies stand, making an enemy, how a monster attacks, dies and drops items.
shots: battle_goblin_slime_wolf battle_mandrake_bat_imp battle_ogre_salamander_bogfrog
---
Despite living in the art folder, this file is as much about **battle rules** as drawing: it holds the first monsters, the elemental damage table, where enemies stand, how an enemy is created, how a monster chooses and makes its attack, and how it dies. Monster data is in [[data/0150-mon.js]]; the hand-drawn versions that replaced the pixel art are in [[art/monsters/2440-hand-drawn-monsters-part-1.js]] and the files after it.

@@ ^
Every monster in `MON` gets its height (`h`, the number of rows in its map) and width (`w`, its longest row) worked out once.

@@ "Object.assign(MON, {"
**Eight more monsters**, written straight into this file: the Goblin, Dusk Bat, Dune Scorpion, Mandrake, Ash Salamander, Hill Ogre, Vault Sentinel and Ward Orb. Each entry has:

| Field | Meaning |
|---|---|
| `name`, `hp`, `exp`, `gil` | Name, hit points, and the experience and gold it gives. |
| `spd` | Gauge speed multiplier: 1.2 fills 20% faster than normal. |
| `scale` | How many screen pixels each sprite pixel becomes when it fights alone. |
| `bg` | Which battle background it's met on (`plains`, `sea`…). |
| `weak`, `absorb` | Elements that do double damage, and an element that heals it. |
| `steals`, `steal` | How many times it can be stolen from, and what. |
| `drop` | Items it may leave, each with a chance (`ch`, 0.35 = 35%). |
| `atk` | Its attacks: a name, a damage range (`lo`–`hi`), a weight (`w`, how likely it is to be chosen), a colour for the effect, and optionally `all` (hits every hero), `type` (physical or magic) or `st` (a status attack). |
| `pal`, `map` | Its pixel sprite, in the letter-map format. |

These eight are written here rather than in the data file; they're a candidate to move. Right after them, sizes are worked out again so the eight new monsters have them too.

@@ SK_EL
**Elements.** `SK_EL` maps Senna's summon names to the element they deal.

@@ elemMult
**`elemMult(elem, d)`**: how much an element hurts enemy `d`. 1 is normal, 2 is double, 0.5 half, and **−1 means it heals** the enemy.

The four dragons with their own nature each have a table: the Sky Dragon drinks thunder, the Earth Dragon earth, the Rime Dragon ice. The Ember Dragon (no variant) drinks fire; ice hurts it double in its first form but only half once it's molten, while water hurts it more once it's molten.

Any other monster: its `absorb` element heals it, elements in its `weak` list do double, and everything else is normal.

@@ drawMon
**`drawMon(c, def, cx, by, white, sc)`**: the original pixel monster drawer. Each map pixel becomes an `s × s` square, where `s` is the scale given or the monster's own. The monster is centred on `cx` and stands on `by`. Columns are drawn mirrored (`def.w − 1 − i`), because maps are drawn facing left and monsters face right toward the party. `white` draws every pixel white for the hit flash.

The hand-drawn monsters replaced this with a hook; it's still used for anything without hand-drawn art.

@@ liveFoes
**Targeting helpers.** `liveFoes()` lists enemies still standing. `setTarget(f)` makes `f` the current target: battle code reads `S.dragon` as "the enemy being hit" (a name left from when every battle was against a dragon), and `DX`, `DY` as where effects should land. `bestMult(e)` is the strongest effect an element has on any standing enemy, which the auto-battle AI uses to pick spells.

@@ hitAll
**`hitAll(base, elem)`** hits every standing enemy for `base` damage, varied by ±6% each, then targets back the one that was targeted before (or the first still standing).

@@ layoutFoes
**`layoutFoes()`**: where enemies stand. A dragon always stands in the same place. For monsters, `SL` lists the foot positions for one to six enemies: two columns, front and back, staggered so they don't overlap.

Each monster's size depends on the crowd: big monsters and lone monsters use their full scale; five or more are drawn at 2×; otherwise 3×. Their aim point (`ax`, `ay`, where effects land) is the middle of their body.

@@ makeEnemy
**`makeEnemy(kind, n)`** creates one enemy. The four dragons are written out in full: Zephyrion the Sky Dragon (90,000 HP), Gravemaw the Earth Dragon (40,000), Frostfang (32,000) and the Ember Dragon (16,000). `look` picks which dragon art to draw. Each starts with a random head start on its gauge.

These four objects repeat the same fifteen fields; only the name, look, HP and variant differ (a candidate for a small helper, listed under Optimizations & corrections).

@@ makeEnemy / const m = MON[kind],
**An ordinary monster** in a group of `n` has less HP the bigger the group (85% in a pair, 70% in threes or more), unless it's a big monster, so a pack isn't three times as long a fight.

@@ monsterAct
**`monsterAct()`**: a monster's turn. Its gauge is emptied and its turn counted.

It picks an attack at random, weighted: `r` is a random number up to the total of all weights; subtracting each attack's weight in turn until `r` drops to zero picks each attack with a chance proportional to its weight.

Status attacks go to `statusAtk`; single-target attacks to `single`. An attack on everyone shows its name, lunges the monster forward 10 pixels and back (`Math.sin(p × π)` goes out and back), shakes the screen, and hits every standing hero with sparks in the attack's colour.

@@ monDeath
**`monDeath(d)`**: the defeat message, ten blinks with violet and pink sparks, then a fade over 0.4 s. `fading` stops the battle flow treating it as freshly dead twice.

@@ rollDrops
**`rollDrops(f)`** rolls each of the monster's possible drops against its chance and adds the winners to the items. Note `S.items[dr.id]++` assumes the item already has a count; every drop today is a potion, a greater potion or an ether, which every save has, but a drop of any other item would become `NaN` (listed under Optimizations & corrections).
