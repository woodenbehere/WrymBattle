---
title: The party panel
summary: The panel of party rows under the battle screen: each hero's name, level and class, HP and MP, the turn gauge and the limit gauge, and tags for every status, with the boss's health bars above, all updated only when something changes.
shots: battle_goblin_slime_wolf
---
@@ ^
**`rows`**: the row elements for each hero, with references to each part kept so they can be changed directly without searching the page each frame.

@@ buildParty
**`buildParty()`**: one button-row per hero: name, level and class, a space for status tags, HP (current and maximum), MP, the **turn gauge** (ATB, active time battle: it fills as the hero's turn comes round) and the **limit gauge**.

@@ "partyEl.addEventListener('click', e => {"
**Tapping a ready hero's row** opens their command menu, moving them to the front of the queue of ready heroes.

@@ updateHud
**`updateHud()`**, called often:

- The two gauges' widths are set every time (they move smoothly).
- **Tags** for every status: KO, stone, poison, confusion, haste, shell, regen, limit ready, back row, auto battle, defending, guarding, protected.
- Everything else is only touched when a **key** made from the values that matter (HP, MP, level, ready, KO, the tags, whether this hero's menu is open) has changed. Touching the page is slow compared with comparing a string, so this keeps battles smooth.
- HP turns yellow under half and red under a quarter; the row is highlighted when ready, dimmed when KO, glows when the limit is ready, and marked while its menu is open.

**The boss box**: a health bar for each dragon or special foe (those without a normal monster entry), again only rebuilt when a key of their names and rounded health changes.
