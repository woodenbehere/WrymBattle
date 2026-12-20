---
title: Night monsters and enemy magic
summary: Every field monster has a night form, twice as tough and casting spells; the big cats and other night creatures roam by night; the far isles' monsters are five times as strong; and how enemies choose and cast spells.
shots: battle_ogre_salamander_bogfrog
---
Version 3.47 made the night dangerous. After dark, each familiar monster is replaced by a **night form** (a new name, darker colours, twice the HP and damage, and **spells**), and new creatures appear: lions, tigers, panthers, lynxes, jaguars and sabre-cats, wraiths, gargoyles and moths. The night creatures' data is in [[data/1060-nc.js]] and their maps in [[data/1070-nc-maps.js]].

@@ ^
**Enemy spells** (`FSPELL`). Each has a name, MP cost, an element, a power `pow` (multiplied by the monster's own attack strength, so a weak monster's Flame is weak), colours, and one of:

| Spell | MP | Power | Extra |
|---|---|---|---|
| Flame, Frost, Thunder, Torrent | 5 | 1.1 | fire, ice, lightning, water |
| Drain | 8 | 0.9 | heals the caster by half the damage |
| Poison | 4 | 0.35 | 75% chance to poison |
| Confuse | 6 | 0 | 45% chance to confuse |
| Mend | 6 | heals 25% | heals a hurt ally |

@@ "const NIGHT_SPELLS = {"
**Which spells each night form knows**, chosen to suit it: the goblin knows Flame and Poison, the bat Drain and Confuse, the mandrake Poison, Mend and Confuse. `NIGHT_NAMES` gives each its night name (Moonfang Wolf, Vampire Bat, Elder Nightmare…).

@@ nightForm
**`nightForm(base, name, spells, mp, tint)`** makes a night version of a monster: a copy (spread syntax) with double HP and attack damage, 2.5 times the experience and gold, the spells and MP, an extra 20% chance of dropping an ether, and, if `tint`, its palette **tinted** 30% towards dark blue (`tintHex`), so it looks like the same creature by moonlight.

@@ "for (const k in NIGHT_SPELLS) {"
**Making them.** Every regular monster with spells gets a night form named `n_<kind>`, with MP from 30 to 90 depending on its HP.

@@ "const ISLE_PFX"
**The night creatures** are built from `NC`: base settings (two steals, ether or greater potion; drops of each) are combined with the creature's data and map, then turned into a night form. **The far isles' versions** (`n_sw_lion`, `n_ne_tiger`…) are five times the HP, deal 2.2 times the damage, give 12 times the experience and 10 times the gold, have double MP, fight on the isle's backdrop, and are named for the isle ("Tide Lion", "Storm Tiger").

@@ "const NIGHT_NEW = {"
**Who roams where at night.** For each kind of land (`T_GRASS`, `T_FOREST`…), the groups of night creatures that can be met: tigers and panthers in forests, lions in the desert, lynxes and sabre-cats in the hills, jaguars on the ash fields. The isles have their own lists.

@@ "'encPool',"
**Changing the encounter list at night.** `encPool(t)` gives the groups that can be met on land type `t`. At night, every monster in it is swapped for its night form (`nightKind`), and the new creatures are added. On the isles, the isle's creatures are added instead. Under a **Blood Moon** (outside the valley) the list is left alone, because the Blood Moon has its own monsters.

@@ "'makeEnemy',"
**Enemy MP.** An enemy whose kind has MP starts the battle with a full supply.

@@ foeSpellPower
**`foeSpellPower(m)`**: how strong a monster's spells are: the average damage of its strongest single-target attack. Spells scale with the monster.

@@ pickFoeSpell
**`pickFoeSpell(d, m)`**: whether to cast, and what. Only spells it can afford are considered.

1. **Healing first:** if it knows Mend and an ally is below 45% HP, a 70% chance to heal the most hurt one.
2. Otherwise **half the time it doesn't cast** (and attacks normally), so night creatures still bite.
3. Otherwise a random attack spell, leaving out a status spell when every hero already has that status.

@@ castGlow
**The casting animation.** `castGlow` draws two rings expanding from the caster, fading out, with sparks rising. `boltTo` sends a bolt from one point to another along an **arc** (the straight line between them, lifted by `sin(p·π) × 10`, highest halfway), drawn as three dots with the trailing two slightly behind, which makes a little comet. `burstAt` scatters particles at the target.

@@ foeCast
**`foeCast(d, choice)`**: spends the MP, shows the spell's name and the glow, then:

- **Mend:** heals the chosen ally (or itself, if that ally died meanwhile) by about 25% of its maximum, with rising sparkles.
- **Poison or Confuse:** goes through `statusAtk`, so Garrick's Guard and the Warding Sash work against them.
- **Anything else:** a bolt to a hero chosen by `pickTarget`, a burst, and magic damage with the spell's element. **Drain** then sends a bolt back and heals the caster by half the damage actually done.

@@ "const maN = monsterAct;"
**Fitting it into the monster's turn.** `monsterAct` is wrapped: if the enemy has spells, MP and a spell chosen, it spends its turn casting; otherwise the normal turn runs. The first time an enemy casts, you're told that night creatures use magic and that Mana Siphon can drain their MP.
