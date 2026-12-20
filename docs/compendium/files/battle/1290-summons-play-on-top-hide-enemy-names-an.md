---
title: Summons play on top
summary: While a summon is on screen, the enemy names and HP bars are hidden so they don't cover it.
---
The enemy bars ([[battle/1040-enemy-hp-bars-under-each-enemy.js]]) are HTML laid over the canvas, so they'd sit on top of a summon's grand entrance. Version 3.73 hides them during summons with one CSS class on the stage, `summoning`, which the stylesheet uses to hide them.

@@ ^
**On** when a summon's introduction starts (`summonIntro`).

@@ "const dh9 = doHero;"
**Off** when the hero's action finishes, however it finishes (`finally` runs even if the action fails), and at the start of every battle, just in case.
