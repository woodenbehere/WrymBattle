---
title: Auto battle: how heroes decide for themselves
summary: The four auto-battle strategies, per-hero habits, picking the best enemy to target, and aiChoose, the priority list a hero on auto works down to choose an action.
---
Any hero can be put on **auto**: when their gauge fills, the game chooses their action. The choice is made by **`aiChoose`**, a classic **priority list** (sometimes called a rule-based AI): a series of questions asked in order of urgency (*Is someone down? Is someone stoned? Is the party hurt?*), and the first one that has an answer wins. It's easy to read, easy to adjust, and behaves sensibly.

The settings sheet that turns auto on is in [[core/0860-mode-restart.js]].

@@ ^
**Strategies.** Each is a few numbers that tune the same rules:

| Strategy | `heal` | `group` | `save` |
|---|---|---|---|
| All-Out Attack | 35% | 35% | 0 |
| Balanced | 50% | 50% | 15% |
| Protect Allies | 70% | 65% | 10% |
| Save MP | 40% | 40% | 60% |

- `heal`: heal a single hero below this fraction of their HP;
- `group`: heroes below this count as hurt, for group healing;
- `save`: the fraction of MP to keep in reserve (a spell is only "spare" if casting it leaves at least this much).

@@ "const HABITS = {"
**Habits.** A hero can be given a habit, a skill they'll always prefer when they can use it ("Always Rage Strike", "Always Mend"…). Only those they've learned are offered.

@@ habitAct
**`habitAct(h, hb)`** turns a habit into an action, or `null` if it can't be done right now (not enough MP), in which case the normal rules take over:

- **Steal** becomes Plunder once there's nothing left to steal.
- **Mend** targets the most hurt hero.
- Morrow's "Always Fire" (and ice and lightning) uses **the strongest version he knows and can afford** (Firestorm, then Fire II, then Fire).

The `case` for the three elements has no `break` or `return` for heroes who aren't Morrow: it falls through to `default` on purpose, which finds no skill of that name and returns `null`.

@@ aiFoe
**`aiFoe(c)`**: which enemy an action should target. Steals go to an enemy that still has something to steal. Elemental spells go to the enemy most **weak** to that element (highest multiplier), and among equals the one with least HP. Everything else goes to the enemy with the least HP, to finish enemies off and reduce the number attacking.

@@ aiChoose
**`aiChoose(h)`** gathers what it needs to know, as small helpers: (Each class's choices are then a function in the table `AI_PICK`, which returns the chosen action; until v3.261 they were the cases of one long `switch`.)

- `pct(x)` is a hero's HP fraction;
- `can(id)` asks whether they know a skill and can afford it, and `spare(id)` whether casting it still leaves the strategy's reserve;
- `low` is the most hurt hero, and `crit` is true if they're under 30%;
- `hurt` is the heroes below the group threshold;
- it notes whether Ilse is able to heal, revive or cure, so other heroes don't waste items on something she'll do anyway.

Then the questions, in order:

1. **Fury.** Use a full limit straight away, except Ilse, whose limit heals everyone: she saves hers for when someone's down or the party is hurt.
2. **Habit**, if one is set and possible.

@@ "// raise the fallen"
3. **Raise the fallen.** In order of preference:
   - Senna's Phoenix, if two or more are down;
   - Ilse's Arise or Revive (unless saving MP and there's a feather to use instead);
   - Garrick's Martyr's Grace, if Ilse can't and he's healthy enough to pay;
   - a Phoenix Feather.

@@ "// status ailments: stone first, then confusion, then poison"
4. **Cure ailments**, the worst first: stone (a lost hero), then confusion (a danger to the party), then poison. All-Out Attack ignores poison, since it can't kill. Ilse casts Heal; if she can't:
   - Garrick uses Purification;
   - otherwise use a Stonebalm for stone, a Remedy for stone or confusion, or an antidote for a badly poisoned hero.

@@ "// group healing"
5. **Group healing**, when two or more are hurt (three for All-Out): Ilse's Full Mend or Mend All, or Senna's Sylph if Ilse can't heal. Spells are cast only if there's MP to spare, unless it's critical.

@@ "// single healing"
6. **Heal one hero** below the strategy's threshold. Ilse uses Greater Mend if the wound is bigger than an ordinary Mend would heal (more than magic × 18 missing), otherwise Mend. In a crisis, anyone uses an item: a greater potion for a big wound, a potion, then an elixir if they're below 20%.

@@ "// brace for Inferno, keep Bulwark up"
7. **Brace.** When the dragon is **charging Inferno** (unless going all out), or always when protecting allies:
   - Senna summons Golem to shield three or more;
   - Ilse casts Bulwark on the frailest unshielded hero;
   - otherwise weaker heroes **Defend**.
   
   Protecting allies also has Garrick **Guard** whenever another hero is below half HP.

@@ "// MP top-up"
8. **MP.** Drink an ether when below 20% MP (not when going all out).
9. **Rows.** Going all out, Garrick and Vesh move to the front row (full damage); protecting allies, a badly hurt Vesh steps back.

@@ "// attack, using the dragon's weaknesses for this phase"
10. **Attack.** Each hero has their own way:

- **Garrick**:
  - Lay on Hands for an ally in trouble;
  - Inner Focus when he's low;
  - Holy Blade (when saving MP, only against something weak to holy);
  - Consecration against two or more;
  - Smite from the back row (it ignores rows);
  - Shield Bash;
  - otherwise Rage Strike when healthy enough for the strategy, or Fight.
- **Vesh**: steal while there's anything to steal. Then:
  - the ninjutsu whose element does most against the enemies (adding up each enemy's multiplier), if it's worth it;
  - Shuriken against three or more;
  - Backstab;
  - Venom Edge on a big, healthy, unpoisoned enemy;
  - Assassinate, Twin Strike, or Fight.

@@ "black($k) {"
- **Morrow** scores every attack spell he knows: power × the element's multiplier (summed over every enemy for spells that hit all, or the best single enemy otherwise). When saving MP, the score is per point of MP. First he looks for a **kill**: the **cheapest** single-target spell that would finish off the weakest enemy (allowing 10% for bad luck). Otherwise he casts the best-scoring spell he can spare MP for. Out of MP, an ether; otherwise Fight.

@@ "summoner($k) {"
- **Senna** scores her attack summons by power × the total multiplier across all enemies (an enemy that absorbs the element counts against it), and when saving MP only uses one that hits a weakness.
- **Ilse** casts Radiance (Holy) when going all out, against something weak to holy, or when balanced with MP to spare; otherwise she hits with her staff.
