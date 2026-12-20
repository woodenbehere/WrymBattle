---
title: Aiming with a controller in battle
summary: After choosing Fight, a spell or an item, the D-pad moves a pointer between enemies (or heroes), with an "all enemies" stop for spreadable spells, and confirm chooses.
---
With a game controller there's no tapping, so version 3.100 added a pointer you move with the D-pad. The command menu still holds a button for each possible target; aiming just moves between those buttons and presses one.

@@ gpAimList
**`gpAimList()`**: the targets you can aim at, in D-pad order.

- **Choosing an enemy:** every enemy whose button is enabled, sorted top to bottom then left to right, plus `'all'` at the end if the spell can be spread over several enemies.
- **Choosing a hero:** every hero whose button is enabled.

Targets are numbers (their index); `'all'` is a special stop.

@@ gpAimCur
**`gpAimCur()`** returns what the pointer is on, and **`gpAimSet(v)`** moves it there: it updates the menu's highlighted enemy (`hl`) or hero (`thl`), focuses that button and updates the hint.

@@ gpAimSync
**`gpAimSync()`**, whenever the menu changes. A **key** made of the menu view, the action and the hero tells whether this is a new choice. If so, the pointer is placed sensibly: for a **heal or cure**, on the **most hurt** hero who can be targeted; otherwise on the first in the list. If the pointer's target has gone (an enemy died), it moves to the first.

@@ gpAim
**`gpAim(d)`**: D-pad left/right (or up/down) moves to the next or previous target, **wrapping round** at the ends (`(i ± 1 + n) % n`), with a tiny rumble.

@@ gpAimOk
**`gpAimOk()`**: confirm. A stronger rumble. On **"all"**, it pretends you've already tapped twice (`spT.n = 2`) and taps a third time, which spreads the spell, reusing the touch code exactly. Otherwise it remembers the enemy (for hold-to-fight) and clicks the target's button.

@@ gpAimHint
**`gpAimHint()`**: the hint under the ring: who's targeted ("All 3 enemies (damage is split)", an enemy's label or a hero's name), and which buttons to press, shown with your controller's symbols. It only changes the text when it's different, to avoid needless page updates.

@@ "'battleRender',"
**The pointer.** After the battle is drawn, with a controller in use:

- **Aiming at all enemies:** a white arrowhead pointing left at **every** living enemy, from just right of it. It's drawn as four lines getting shorter (two halves of a triangle) plus a stem, bobbing up and down.
- **Aiming at a hero:** the same arrow, pointing right, beside them.

The enemy's own pointer is drawn by the menu code.
