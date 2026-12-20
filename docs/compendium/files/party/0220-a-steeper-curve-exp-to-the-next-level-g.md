---
title: Levels, stats and experience
summary: How a hero's stats are worked out from their level and gear (recalc), the experience curve and its geometric interpolation between anchor levels, gaining levels, and battle rewards.
---
Every hero's stats are **derived**, never stored and edited: `recalc(h)` works them out from scratch from the level, the gear and any promotion. Change a hero's level or equipment, call `recalc`, and everything is right. This avoids a whole class of bugs where a stat is changed in one place and forgotten in another.

@@ ^
**`GROW`**: per class, strength and magic at level 10 (`str0`, `mag0`) and how much each grows per level. Maximum HP grows by a **fraction** of the base per level (Garrick +7.5%, Morrow +6%), strength and magic by fixed amounts, speed by a fraction of a point (so it rises every few levels). Garrick grows strongest, Morrow most magical. `MAX_LV` is 60.

@@ "const EXP_NEXT_PTS = ["
**The experience curve.** Rather than one formula, version 3.161 sets **anchor points**: the experience needed for the next level at level 11, 15, 20, 28, 38, 48 and 59. Between two anchors the need grows **geometrically**, by the same factor every level:

> need(L) = x × (y / x)^((L − a) / (b − a))

where `(a, x)` and `(b, y)` are the anchors on either side. Halfway between two anchors the need is the **geometric mean** of theirs. Each value is rounded to the nearest 10. `EXP_TOTAL[L]` adds these up: the total experience to **reach** level L, worked out once into a table.

The curve was then doubled and doubled again (`EXP_MUL` = 4) after play-testing, so `expAt(L)` (total experience for level L) multiplies the table by 4. Reaching level 60 takes about six million.

@@ recalc
**`recalc(h)`**:

1. **Gear.** Adds up every stat from every equipped item, and collects resisted elements and status immunity.
2. **Class.** Vesh becomes a **Ninja** once that flag is set: +10 strength, +4 speed, and his skills are called Ninjutsu. Promotions add their bonuses (`promoBonus`).
3. **Stats.** With `L` = levels above 10:
   - max HP = base × (1 + growth × L), and MP the same, plus any promotion MP;
   - strength = base + growth × L + gear, plus the weapon's attack (`str` is what attacks use, `bstr` the hero's own);
   - magic, speed, defence and magic defence likewise.
4. **Limits.** Current HP and MP are kept within the new maximums.

@@ initHero
**`initHero(h)`**: level 10, no experience, starting gear (a copy, so heroes don't share one object), starting skills, full HP and MP.

@@ gainExp
**`gainExp(h, n, ups)`**: fallen heroes gain nothing. Otherwise the experience is added and, in a loop (a big win can give several levels), each level reached recalculates stats and adds the **increase** in maximum HP and MP to current HP and MP. A hero at 500/1000 who gains 100 maximum goes to 600/1100, rather than being fully healed. Each hero who went up is reported.

@@ awardBattle
**`awardBattle(exp, gil)`**: every living hero gets the battle's **full** experience (it isn't split), and the gold goes to the party. Returns the level-up lines for the victory card. `fmtG` formats gold with thousands separators ("12,000 G").
