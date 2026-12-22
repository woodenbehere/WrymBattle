---
title: Core
summary: The engine room: the error log, hooks and layers, the canvas and the main render, helpers, game flow, saving and loading, settings, and keeping textures alive on phones.
shots: battle_goblin_slime_wolf overworld
---
These files are the game's foundations. The chapters [[game-state|The game state]], [[main-loop|The main loop]] and [[hooks-and-layers|Hooks and layers]] explain the ideas; the files show how they're done.

Some of the most important:

- [[core/0010-error-log-and-layers.js]] catches errors and defines `hook` and `layer`, which nearly every other file uses.
- [[core/0110-render.js]] draws a frame.
- [[core/0830-flow.js]] runs battles' clock and decides when they end.

Later files here add settings (text size, backups, the pause button, the interactions switch) and work around phone browsers throwing away cached pictures.
