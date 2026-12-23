---
title: The battle command menu
summary: The command panel: in battle, each ready hero's commands (Fight or Shoot, Throw, skills or spells, Item, Defend, Row, Run, and their Fury when the limit gauge is full), then the lists of skills, items, arrows, daggers, foes and allies to choose from. Outside battle it hands over to each scene's own menu.
shots: battle_goblin_slime_wolf
---
@@ openMenu
**`openMenu(h)`**: opens a hero's commands at the top level.

@@ opt
**`opt(a, label, right, sub, dis, cls)`**: one command button: its action as `data-a`, the label with a small line under it, a value on the right (MP cost, count, %).

@@ renderMenu
**`renderMenu(focus)`**: outside battle, the castle, fishing or map menu is drawn instead (each defined with its scene). In battle:

- **No hero ready**: "Waiting" (or "Victory" / "Defeat"), whether auto battle is on, and the last five lines of the battle log.
- **A hero's commands** (`root`): their **Fury** first when the limit gauge is full; **Fight** (with a note in the back row that it does half damage) or, for an archer, **Shoot** with the arrow loaded and how many, plus **Quiver**; **Throw** for Vesh (no back-row penalty); their skills under the class's name for them (Skills, White Magic, Summons…); **Item**; **Defend**; **Row** (to front or back); **Run**, except against a dragon.
- **Skills**: every battle skill with its MP cost and description, disabled if you can't afford it or it has no target (say, revive with no one down).
- **Items**, **quiver** (arrows you have), **pouch** (daggers): each with its count.
- **Foe**: each living foe with its health in percent.
- **Target**: each ally the skill or item can go on.
- **Back**, on every list but the top.

With the keyboard, the first command is focused (without scrolling the page).

**Against the Hollow Night** (`S.hollow`, [[battle/3180-the-hollow-night.js]]) there's a **Lantern** command as well, and a hero whose magic is snuffed out sees “snuffed” beside their skills.

@@ "cmdEl.addEventListener('click'"
**Choosing**:

- **Fight**, **Throw** with a dagger, or a single-target attack **skill**: if there's more than one foe, pick one first; then the hero's action is **queued** (`queueHero`), to happen when the battle gets to it.
- **Run**, **Row**, **Defend**, **Fury**: queued straight away.
- **Quiver** and **pouch**: choose the arrow or dagger.
- Skills for allies, the fallen or status, and **items**: choose an ally.
- **Back** goes to the list you came from, worked out from what you were doing (an item's target goes back to items, a skill's foe to skills, a dagger's foe to the pouch).

@@ hlFoe
**Highlighting**: moving the mouse over or tabbing to a foe in the list highlights that foe in the battle, so you can see which one you're choosing.

@@ "cmdEl.addEventListener('keydown', e => {"
**Keys**: up and down move through the commands (wrapping round), Escape goes back.

@@ "addEventListener("
**`kb`**: whether the player is using the keyboard (set by any key, cleared by any pointer), so focus is only moved for keyboard players. Moving focus for touch players would pop up focus rings and scroll the page.
