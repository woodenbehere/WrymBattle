---
title: The Ember Wyrm's turn
summary: How the dragon chooses what to do: claws, bites, tail sweeps and fire breath, charging up an Inferno, and a harder set of moves in its molten second phase.
shots: battle_wyrm
---
When the dragon's gauge fills, `dragonAct` decides what it does. Like most game AI, it's a set of **weighted random choices with a few rules on top**: simple, but enough to feel like a creature with habits and a plan.

@@ pickTarget
**`pickTarget(list)`**: picks a random living hero (or one from `list`). If a hero is **guarding** (Garrick's Guard), they step in front of the chosen hero and take the hit instead, at half damage (`coverHit`, see [[battle/0120-combat-math.js]]). This applies even to the dragon's dive at the back row, so a guarding Garrick in the front row catches it too.

@@ single
**`single(name, lo, hi, col, type)`**: a single-target attack: banner, the dragon lunges forward 16 pixels (`d.dx`), a slash over the target, damage between `lo` and `hi`, then back.

@@ breathAtk
**`breathAtk(name, lo, hi, big, pal, elem)`**: breath on the whole party. The jaw opens (`d.jaw` from 0 to 1 over 220 ms), then for 0.8 seconds (1.1 for a big one) particles stream from the dragon's mouth (`d.mouth`, set by the drawing code) towards the heroes: fast to the right, spread up and down, in the palette's colours (fire by default; ice for frost dragons). A **big** breath adds a flash, a shake and a burst of 120 particles over the party. Every living hero takes magic damage, then the jaw closes.

@@ dragonAct
**`dragonAct()`**: the gauge empties and the turn is counted. The other dragons have their own functions, each in the file that added that dragon: [[frostAct]], [[earthAct]], [[skyAct]] and [[tideAct]]. For the Ember Wyrm:

1. **Inferno.** If it charged last turn, it unleashes **Inferno**: a huge breath (820–900 damage to everyone; 900–980 in phase 2). It remembers when, so it can't do it again soon.
2. **Charging.** Once it's below half HP (or in phase 2), if enough turns have passed since the last Inferno (5, or 4 in phase 2), it spends this turn **drawing breath**: "The dragon draws a long, rumbling breath…" and its eye goes white. This is the fight's big **telegraph**: you get one turn to prepare (Spellguard, healing, defending).
3. In **phase 2** it uses `phase2Act`.
4. Otherwise a weighted choice from one random number `r`: **Rending Claw** (30%, 600–700 to one hero), **Crushing Bite** (16%, 820–920), **Tail Sweep** (24%, 300–360 physical to everyone, the dragon twisting and dust kicking up), or **Fire Breath** (30%, 380–440 magic to everyone).

@@ phase2Act
**Phase 2, the Molten Wyrm**, uses the party's **rows** against it: **Molten Claw** (24%); **Tail Lash** on the whole **front row** (22%); **Diving Rake** at someone in the **back row** (20%), which pierces (back row doesn't halve it); **Magma Rain** on everyone (18%); otherwise stronger Fire Breath. If there's nobody in a row, that move's share falls through to the next one.

@@ tailLash
**`tailLash(list)`**: 620–720 physical to every hero in the front row.

@@ dive
**`dive(list)`**: the dragon lunges 56 pixels, past the front line, for 700–800 piercing damage to one back-row hero.

@@ magmaRain
**`magmaRain()`**: for 0.9 seconds, molten drops fall from the top of the screen across the party, then 430–500 magic damage to everyone.
