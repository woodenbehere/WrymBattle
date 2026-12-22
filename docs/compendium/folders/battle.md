---
title: Battle
summary: Everything that happens in a fight: combat math, hero actions, enemy and dragon AI, auto battle, status effects, summons, backdrops, controls, and the camp scenes when the party rests.
shots: battle_wyrm closeup_hero_garrick battle_goblin_slime_wolf
---
Start with [[battle-system|How a battle works]], which walks through a battle step by step. The files here are in the order they were written, so the oldest and most central come first:

- **The core.** The original backdrop ([[battle/0090-background.js]]), the dragon ([[battle/0100-dragon.js]]), the arithmetic ([[battle/0120-combat-math.js]]), what heroes do ([[battle/0130-hero-actions.js]]) and what the dragon does ([[battle/0140-dragon-ai.js]]).
- **Growth.** Each later file adds one feature, usually by hooking or wrapping the core functions.

The camp scenes live here too: they're played by the "rest" command, which was part of the battle code at first.
