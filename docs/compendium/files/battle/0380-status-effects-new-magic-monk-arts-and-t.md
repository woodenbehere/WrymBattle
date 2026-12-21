---
title: Status effects, stronger magic, knightly arts and thief tricks
summary: Version 2.5's big battle update: poison, stone and confusion; the third tier of spells and summons; Garrick's knightly arts and Vesh's tricks; the Exit spell; Ironhold's Rune Hall and Training Hall; and doHero2, which carries them out.
shots: battle_goblin_slime_wolf battle_mandrake_bat_imp
---
Version 2.5 added a lot to battles at once, and this file shows the game's usual way of growing: it **adds to the existing tables** (`Object.assign(SK, …)`, `.push` onto a shop's stock) rather than editing them, then adds a new function, `doHero2`, for the new actions, which [[doHero]] passes anything it doesn't recognise to.

@@ ^
**New skills** (in `SK`; see [[data/0060-sk.js]] for the format). `all: true` marks spells that hit every enemy; `t: 'status'` targets an ally with a status ailment, `t: 'field'` is used outside battle.

- **Ilse**: Heal (cures poison, stone and confusion) and Exit.
- **Morrow**: the third tier, Firestorm, Glacier and Stormcall, which hit every enemy; and Blight, which poisons.
- **Senna**: three new summons, Pyralis (fire), Gaian (earth) and the mighty Drakonis.
- **Garrick**: the knightly arts: Inner Focus, Shield Bash, Smite, Consecration, Purification and Martyr's Grace. All free (0 MP), as they're done with faith and steel rather than magic.
- **Vesh**: Twin Strike, Venom Edge, Smoke Bomb and Assassinate.

@@ "for (const id of ['undine', 'glacia', 'raijin']) SK[id].all = true;"
Three older summons are marked as hitting everyone. Then:

- **Powers.** Their spell powers go into `POW` (damage = magic × power).
- **Elements.** Their elements go into `SK_EL`.
- **Tomes.** Each skill becomes a **tome** that can be bought (`TOMES`: who can learn it, the price, and the level needed).

@@ "Object.assign(ITEMS, {"
**New items and gear.** Status cures:

- Antidote (poison)
- Stonebalm (stone)
- Remedy (everything)

Two new pieces of gear:

- the Warding Sash, an accessory that makes its wearer **immune** to status ailments;
- Tiger Fangs, Garrick's claws.

They're added to the shops.

@@ "Object.assign(SHOPS, {"
**Two new shops in Ironhold.** The **Rune Hall** sells the strongest spells and summons; the **Training Hall** (Master Bryn's dojo) teaches the knightly arts and thief tricks.

@@ "// monsters that inflict status"
**Monsters that inflict status.** New attacks are pushed onto existing monsters. Each attack has a status (`st`) and a chance (`ch`):

| Monster | Attack | Status | Chance |
|---|---|---|---|
| Slime | Toxic Ooze | poison | 70% |
| Scorpion | Venom Sting | poison | 60% |
| Mandrake | Shriek (whole party, no damage) | confusion | 30% |
| Harpy | Siren Song (whole party, no damage) | confusion | 30% |
| Crag | Stone Gaze | stone | 40% |
| Spider | Petrifying Gaze | stone | 35% |

Two existing attacks gain a status too.

@@ "// Ironhold's new halls"
**Ironhold's new doors and people.** The halls' doors are added to Ironhold's map, and two people are inserted before the last person in its list (`splice`). **Master Bryn**'s words depend on whether Garrick has become a Paladin yet, so `talk` is a function, worked out each time you speak to him. **Rune-sage Olla** introduces the Rune Hall.

@@ "const ST_NAME"
### Status effects

Each status is a flag on the hero (`h.poison`, `h.stone`, `h.confuse`).

@@ inflict
**`inflict(h, st, ch)`**: nothing happens to a fallen or stoned hero or one who already has it. An **immune** hero (Warding Sash) shows "Immune". Otherwise there's a chance `ch` (certain if none given); failing it shows "Resisted".

- **Stone** takes the hero out of the fight like a knock-out (gauge emptied, queued actions removed), but they aren't dead, and are cured, not revived.
- **Confusion** closes their menu: they act on their own.

@@ cureStatus
**`cureStatus(h, only)`**: cures one status or all; "No effect" if there was nothing to cure.

@@ poisonTick
**Poison.** Every 4 seconds of battle time (counted in [[core/0830-flow.js]]), a poisoned hero loses 6% of their maximum HP, but **poison never kills**: it stops at 1 HP. Enemies can be poisoned too (`poisonFoe`, not the Ember Wyrm): they lose 4% of their maximum every 4 seconds, at most 900 a time so it doesn't melt bosses, and **can** die of it. `foePoisonTick` checks the battle's end if nothing else is happening (`afterAction`), since no action caused this death.

@@ statusAtk
**`statusAtk(a)`**: an enemy attack that inflicts status: on one hero (chosen by [[pickTarget]], so a guard can take it) or all. Sparkles in the attack's colour, damage if it has any, then `inflict`. The boss dragons use it too.

@@ confusedAct
**Confused heroes** have a 55% chance of attacking a **random ally** (at about half strength, × 4.1 instead of 8.2; the blow is marked with `S.allyHit` so night battles' damage multiplier, [[battle/2120-random-encounters-at-night-are-20-harde.js]], leaves it alone), otherwise they attack the enemy normally. Afterwards there's a 30% chance they come to their senses.

@@ "const exitOk = () => {"
### The Exit spell

**Exit** takes the party out of any dungeon, castle or town to the world map.

- **When it's offered** (`exitOk`): Ilse knows it, you're inside somewhere, not on a ship, and not in a solo scene.
- **When it can be cast** (`exitReady`): she's conscious, has the MP, and you're not resting or in a cutscene.

The menu button **arms** for 3 seconds (tap twice, so it's never cast by accident).

@@ castExit
**`castExit()`**: spends the MP, stops movement and locks controls (`S.cut`), plays ten points of light spiralling in on the hero, then leaves. Inside a building within a town, `leaveCastle` would normally go back out to the town (the map's `parent`); here `parent` is cleared for a moment so it goes **straight to the world map**, and put back afterwards (`finally`, so it's restored even if leaving fails).

@@ "// #region new hero actions"
### The new actions

@@ eachFoe
**`eachFoe(fn)`**: runs `fn` for every living enemy, each one made the **current target** first (since [[hitDragon]] and the effects work on the current target). Then the original target is put back, or, if it died, the first enemy left.

@@ doHero2
**`doHero2(h, id, tg)`**: the new skills. Each is a function in the table `HERO_ACTS2`, keyed by its id; anything else goes on to `doHero3`. (Until v3.261 they were the cases of one long `switch`; as a table, each is a named function of its own, and the dispatcher stays short.)

- **Heal**, **Purification**: cure every status.
- **Inner Focus** (`chakra`): Garrick heals 30% of his HP and shakes off poison and confusion, in a rising swirl of gold.
- **Shield Bash** (`pummel`): 2 to 4 blows at 0.75 each (stopping if the enemy falls); "lands 3 blows!". (Later replaced by a single bash that knocks the enemy's turn back: [[battle/1150-ironhold-s-knightly-arts-for-garrick-rep.js]].)
- **Smite** (`wavefist`): a streak of gold from Garrick to the enemy (its position moves from his hand to the target as `p` goes 0 → 1), then 1.6 × a strike, ignoring rows.
- **Consecration** (`earthslash`): a line of light runs across the ground (its length grows with `p`), then every enemy is struck.

@@ "phoenixpalm($k) {"
- **Martyr's Grace**: Garrick gives 15% of his own HP (never his last point) to revive an ally at 30%.
- **Twin Strike**: two strikes at 0.9.
- **Venom Edge**: a strike with a 70% chance to poison.
- **Smoke Bomb**: smoke over the party, then escape, which never fails, except from the dragon or a boss.
- **Assassinate**: against anything but a boss, a 20% chance to strike a **vital point**, dealing damage equal to its remaining HP (an instant kill); otherwise 2.2 × a strike.

@@ "firaga($k) {"
- **Firestorm**, **Glacier**: the effect on every enemy at once (`eachFoe`), then damage to all.
- **Stormcall**: a bolt on each enemy in turn.
- **Blight**: green poison bubbles, damage and an 80% chance to poison.

@@ "ifrit($k) {"
**The new summons.**

- **Pyralis**: a firestorm over the enemies, fire damage to all.
- **Gaian**: four heavy quakes, each shaking the screen and throwing rocks up from every enemy, earth damage to all.
- **Drakonis**: twelve points of violet light spiral into the centre (the first half of the animation), then a ring of white light bursts outwards (the second half), and massive non-elemental damage to all (magic × 52).

Anything else goes on to [[doHero3]], in the file that added Highmere and its spells.
