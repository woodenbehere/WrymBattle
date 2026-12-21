---
title: Combat math
summary: How damage to heroes and enemies is worked out (defence, rows, buffs, elements, critical hits), the limit gauge, knock-outs, healing and reviving, stealing, and stepping forward to attack.
---
This is the arithmetic of a battle. Every attack ends in one of two functions: **`hurt`** when a hero is hit and **`hitDragon`** when an enemy is hit. The name is historic: the game began with a single dragon. Now `S.dragon` always means **the enemy currently being targeted**, set by `setTarget` before each action ([[art/monsters/0160-field-monsters.js]]), so all this code works for any monster.

Damage is a chain of **multipliers**: start with the attack's raw power, multiply by one number for each thing that changes it, round at the end. Multipliers make the order irrelevant, and each effect easy to read on its own.

@@ ^
**`alive()`**: the heroes who can still act (not knocked out, not turned to stone).

@@ hurt
**`hurt(h, n, type, elem)`**: hero `h` takes a hit of power `n`. `type` is `'phys'` (a claw or bite), `'pierce'` (physical, but reaches the back row) or `'mag'` (magic); `elem` its element. The multiplier `m` starts at 1:

| Effect | Multiplier |
|---|---|
| Defending | × 0.5 |
| Bulwark (`protect`) | × 0.6 |
| Physical hit: armour's physical factor (`h.phys`) | × that |
| Physical hit on the **back row** | × 0.5 (pierce ignores rows) |
| Garrick covering this hero (`coverHit`, used once) | × 0.5 |
| Spellguard (`shell`) against magic | × 0.6 |
| Defence | × 100 / (100 + 1.6 × def), using magic defence against magic |
| Resisting the element | × 0.5 |

The defence formula never reaches zero: with 0 defence it's 1; with 62.5 it's 0.5; with 125 a third. Every point helps, but less and less, so armour can't make a hero invincible. Damage is at least 1. The number pops up over the hero and they flash.

A **confused** hero who survives a physical hit has a 50% chance of snapping out of it.

If HP reaches 0 they're **knocked out**, and every other living hero's limit gauge gains 12. Otherwise the hero's own limit gauge fills in proportion to the damage: losing all your HP in hits would fill 95%.

@@ gainLimit
**`gainLimit(h, n)`**: fills the limit (Fury) gauge, to at most 100. When it fills, "Fury!" pops up, and if that hero's command menu is open it's redrawn to show the Limit command.

@@ knockOut
**`knockOut(h)`**: a fallen hero loses every status and buff (poison, stone, confusion, defend, guard, Bulwark, Haste, Spellguard, Renew), their gauge empties, and they're removed from the queue of heroes waiting to choose (`readyQ`) and of actions waiting to run (`actQ`), so a queued attack from a fallen hero never happens. Their menu closes.

@@ heal
**`heal(h, n)`**: heals up to the hero's maximum. The number shown is the healing's full power, even if less was needed. Knocked-out heroes can't be healed, only revived.

@@ revive
**`revive(h, f)`**: brings a fallen hero back with fraction `f` of their maximum HP (at least 1) and an empty gauge.

@@ hitDragon
**`hitDragon(v, elem, crit)`**: the targeted enemy takes damage `v`. `elemMult(elem)` gives the element's multiplier for this enemy: 2 for a weakness, 0.5 for a resistance, and **negative for an element it absorbs**, in which case it's **healed** instead and you're told (once per element; the Ember Wyrm has its own line about drinking flame). Otherwise the damage is multiplied, the enemy flashes and the number pops up near it, at a random offset so several hits don't overlap.

**Discovering weaknesses.** The first time an element does extra damage, you're told, and `S.noted` remembers so it isn't repeated. The Ember Wyrm has two phases, and its weaknesses change between them (ice in the first, water doubly in the second, when it's molten), so its notes are remembered per phase.

At 0 HP the enemy is marked `dead`; the battle code handles the rest.

@@ strike
**`strike(h, mult, noRow, o)`**: a hero's physical attack. Damage = strength × 8.2 × the attack's multiplier, × 0.5 from the back row (unless `noRow`, for attacks that ignore it), × a random 0.88–1.12 so hits vary, × 2 for a **critical hit** (10% chance, or always with `o.crit`, which Vesh's Backstab uses).

@@ stepIn
**Stepping forward.** `stepIn` slides the hero forward (towards the enemy, which is left) over 150 ms, and `stepOut` back. They change `h.dx`, an offset from the hero's place, so the hero's real position never changes. `castPose(h, col, ms)` holds the casting pose (a coloured glow) for a moment.

@@ validTarget
**`validTarget(type, h)`**: can this item or spell be used on this hero? Feathers and Revive need a fallen hero (`'ko'`); antidotes a poisoned one; gold needles a stoned one; remedies any of those; ethers someone with MP. Everything else needs the hero to be standing.

@@ trySteal
**`trySteal(h, chance)`**: each enemy has a limited number of steals. With probability `chance`, the thief takes something: from the Ember Wyrm, a potion (42%), ether (26%), Phoenix Feather (20%) or elixir (12%), worked out by comparing one random number with running totals; from a monster, a random entry from its `steal` list. The stolen count is kept for the records.
