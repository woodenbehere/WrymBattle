---
title: Magic and items outside battle
summary: The Party screen's field menu: which spells and items can be used while exploring, who they can target, what they do, and poison ticking as you walk.
---
Healing between fights happens on the Party screen. This file is the part of it that casts spells and uses items, outside battle and without animations.

@@ ^
**`FIELD_SK`**: the spells usable outside battle, and how each targets:

- `'one'`: one ally (Mend, Greater Mend);
- `'all'`: everyone (Full Mend, Mend All, Sylph);
- `'status'`: Heal;
- `'ko'`: Revive and Arise;
- `'exit'` and `'phoenix'`: special cases.

**`FIELD_IT`**: the items usable outside battle, in menu order.

`fieldPend` remembers a spell or item that's waiting for you to choose a target; `fieldNote` is the result message shown.

@@ poisonStep
**`poisonStep()`**: poison outside battle. Called as the party walks: each poisoned hero loses 2% of their maximum HP per step (at least 1), but never below 1 HP, and the screen flashes green. Poison is a nuisance that makes you cure it, never a way to die while exploring.

@@ fieldTargets
**`fieldTargets(type)`**: who a spell or item could help right now: fallen heroes for `'ko'`; heroes with an ailment for `'status'`; poisoned or stoned ones; anyone missing MP for `'mp'`; otherwise anyone **missing HP**. So a potion can't be wasted on someone already at full health. `skType` and `itType` give each spell and item its type.

@@ drawField
**`drawField(h)`**: the field menu for the hero whose page is open.

- **Choosing a target:** if a spell or item is waiting for one, the list of possible targets comes first (with their HP, MP or status) and a Cancel button.
- **Result:** the last result message.
- **Magic:** each spell the hero knows that works outside battle, with a button that's disabled with a reason when it can't be cast: "Use in battle" (during a fight), "Knocked out", "Not enough MP", "Only indoors" (Exit), "No one needs it".
- **Items:** each usable item you have, with how many, disabled when no one needs it.

@@ fieldHealHp
**`fieldHealHp(x, n)`**: heals up to the maximum, and returns how much was actually healed (for the message).

@@ castField
**`castField(c, id, tg)`**: casts a spell, with the strengths from `HEAL_FX` ([[data/0115-heal-fx.js]]), the table battle reads too:

- Mend heals magic × 15, Greater Mend × 32;
- Full Mend magic × 22 to everyone, Mend All × 9, Sylph × 11;
- Heal cures everything;
- Revive raises a fallen hero at 25%, Arise at full;
- Phoenix raises the fallen at 50% and heals the rest.

@@ useField
**`useField(id, tg)`**: uses an item. What it does comes from `HEAL_FX` ([[data/0115-heal-fx.js]]), the same table battle reads, so the two always match: revive a fallen hero to a share of their HP, restore HP and MP (a number or all of it), clear a status. Then a message to suit: "recovers 500 HP", "is back on their feet", "is cured of poison"…

@@ "$('pField').onclick = e => {"
**Clicks**, handled by one listener on the whole menu (**event delegation**: the buttons are rebuilt often, so listening on their container is simpler than on each button). The button's `data-` attribute says what it is:

- **A spell** (`data-fs`):
  - Warp and Exit close the sheet and cast. Exit has to be **tapped twice**, the first tap arming it for 3 seconds.
  - Spells on everyone cast at once.
  - Others wait for a target.
- **An item** (`data-fi`): the Megalixir works at once; others wait for a target.
- **A target** (`data-ft`): casts or uses the waiting spell or item on that hero, or cancels.

Then the Party screen and menus are redrawn and the game is **saved**, so nothing used is lost if the app closes.
