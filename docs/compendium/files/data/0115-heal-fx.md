---
title: Healing items and spells
summary: HEAL_FX: what each potion, ether, feather, elixir and healing spell does, in one table read by both battle and the Party screen.
---
@@ ^
**`HEAL_FX`**: one entry per healing item or spell, saying what it does rather than how it looks:

- `hp`: HP restored, a number or `'max'`; `mp`: MP restored, likewise;
- `mag`: for spells, HP restored as a multiple of the caster's Magic (Mend is 15 × Magic);
- `revive`: the share of max HP a fallen hero comes back with (a Life Feather 30%, Rebirth 100%);
- `cure`: a status to clear (`'all'` for every one);
- `all`: every hero rather than one.

Battle ([[battle/0130-hero-actions.js]] and the spell files) adds the animations and a little randomness (spells heal 95% to 105%); the Party screen ([[party/0270-magic-and-items-outside-battle-party-scr.js]]) adds the messages. Before v3.259 each wrote its own numbers, so changing one (say, potions healing 600) meant remembering the other; now both read this table.
