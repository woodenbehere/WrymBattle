---
title: What the heroes do
summary: Every hero action in battle: the five Limit Breaks, attacking, defending, changing rows, running, every item, and the original skills and spells with their animations; and queueing an action to run.
shots: battle_wyrm
---
When you choose a command, it doesn't happen straight away: it's **queued** (`queueHero`, at the end of this file), because other actions may be playing. When its turn comes, `doHero` runs it.

Every action is an **`async` function**: it can `await` an animation (`tween`, `sleep`, an effect) and carry on when it's done, so an attack reads in order: step in, slash, wait, deal damage, step back. See [[javascript-primer|the JavaScript primer]] for `async`/`await`.

Damage numbers are always **attribute × a fixed power × a little randomness**: strength for weapons, magic (`h.mag`) for spells. Doubling a hero's magic doubles their spells.

@@ doLimit
**Limit Breaks.** When a hero's Fury gauge is full they can use their limit: a banner with its name (`LB`), a pink flash, then:

- **Garrick (fighter)** leaps across the screen in an arc (`dy` follows `sin(p·π)`, up and down again), slashes three times, and strikes for **5 times** a normal attack, ignoring rows, in a shower of sparks.
- **Vesh (thief)** darts in and strikes **six times** at 1.1 each, jittering, then steals with certainty if there's anything left.
- **Ilse (white mage)**: columns of light fall on every hero; the fallen are revived at half HP, everyone else **fully healed**, and everyone gets Bulwark.
- **Morrow (black mage)**: rings of light expand from the enemy, then a blast for **magic × 45**, non-elemental (nothing resists it).
- **Senna (summoner)** calls Thalassa: water rises up the screen (its level follows a sine curve, rising and falling), with a wave along the top, and hits **every enemy** for magic × 30 water damage.

The effects are drawn with `addFx(ms, draw)`, which calls `draw(c, p)` every frame for `ms` milliseconds, with `p` going from 0 to 1. Almost every animation in the battle is a function of `p`.

@@ doHero
**`doHero(h, kind, id, tg)`** runs one action. `kind` is the command, `id` which item or skill, `tg` the target hero. Each skill or spell is its own function in the table `HERO_ACTS`, keyed by its id; skills not in the table go on to `doHero2` (`_default`). (Until v3.261 they were the cases of one long `switch`; as a table, each is a named function of its own, and the dispatcher stays short.)

- **Confused** heroes act at random (`confusedAct`).
- **Limit** empties the gauge and runs the limit (checked again, since it was queued earlier).
- **Row** swaps between front and back row: the hero slides to the new place. The back row takes half physical damage, and deals half with weapons.
- **Throw** throws a dagger (Vesh), and an **archer**'s Fight shoots an arrow (both in later files).
- **Fight**: step in, a white slash, a normal strike, step back.
- **Defend** halves damage until the hero's next turn.
- **Run**: impossible against the dragon or a boss; otherwise a 75% chance. The party runs off to the right.

@@ "if (kind === 'item') {"
**Items.** The count is checked (another hero may have used the last one while this action waited) and so is the target, then one is used. What it does comes from `HEAL_FX` ([[data/0115-heal-fx.js]]), shared with the Party screen, and one loop applies it to the target (or the whole standing party), with the healing sparkle and an "+60 MP"-style number. Potions heal 500, greater potions 1500, X-potions fully; ethers restore 60 MP, greater ethers 200; Phoenix Feathers revive at 30%; an elixir restores everything; antidotes, gold needles and remedies cure poison, stone or both; a **megalixir** fully restores the whole party.

@@ "const sk = SK[id];"
**Skills and spells.** The target is checked, then the MP. The cost is `mpCost(h, sk)`, which can be less than the listed cost (equipment can reduce it). Then a banner shows the name and the skill's own function in `HERO_ACTS` runs.

@@ "rage($k) {"
**Garrick's Arts.** *Rage Strike* costs 10% of his maximum HP (never his last point) and strikes for 2.2 × a normal attack. *Guard* makes him take hits meant for weaker allies (handled in the enemy's turn).

@@ "steal($k) {"
**Vesh's Tricks.** *Steal* has a 72% chance. *Plunder* (`mug`) attacks and has a 45% chance to steal too.

@@ "cure($k) {"
**Ilse's white magic.** Mend heals magic × 15 (× 32 for Greater Mend, `cura`), Mend All heals everyone magic × 9; Bulwark (`protect`) and Spellguard (`shell`) cut physical or magic damage to 60% for 30 seconds of battle time; Renew (`regen`) heals a little at a time for 30 seconds; Revive brings a fallen hero back at 25%.

@@ "flame($k) {"
**Morrow's black magic.** Ember, Frost and Spark (`flame`, `frost`, `thunder`) hit for magic × 13 in fire, ice and lightning. The stronger versions (`fira`, `blizzara`, `thundara`) and Holy use powers from the `POW` table ([[towns/0230-spells-sold-at-the-magic-shop.js]]), and play their effect twice.

@@ "holy($k) {"
**Holy**: a white flash, then eight points of light spiral in to the enemy (their angle turns with `p`, their distance shrinks to nothing).

@@ "glacia($k) {"
**Senna's summons.** Each begins with `summonIntro` (a coloured flash and the summon's entrance), then a banner and its effect:

- **Glacia**, Frozen Gale: an ice storm across the enemies, ice damage to all.
- **Raijin**, Storm Drum: lightning bolts strike down across the enemy side, shaking the screen every third bolt, lightning damage to all.
- **Undine**, Tidal Surge: a wave sweeps across, water damage to all (magic × 22).
- **Sylph** helps the party instead: green wind swirls, then four rounds one after another (heal magic × 11, Haste, Spellguard, Renew) for everyone.
- **Golem**, Earthen Wall: stone pillars rise in front of the party then sink (their height follows `k2`, rising for 60% of the time and falling after) and everyone gets Bulwark.

@@ "_default($k) {"
Every skill added later is handled by `doHero2` ([[battle/0380-status-effects-new-magic-monk-arts-and-t.js]]), which in turn passes on what it doesn't know. This chain is how the battle grew without rewriting this file.

@@ queueHero
**`queueHero(h, kind, id, tg, foe)`**: the hero is no longer ready (and leaves the menu queue), and an action is added to `S.actQ`. When it runs: if the hero has fallen or been stoned meanwhile, nothing happens; the target enemy is chosen (the one picked, or the first one alive if it's dead now); the action runs; the hero's gauge empties; and the turn counter goes up.
