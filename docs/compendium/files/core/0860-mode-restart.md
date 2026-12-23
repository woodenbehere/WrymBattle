---
title: Battle mode, full screen, sheets, auto battle and Continue
summary: The Wait and Active buttons, the full-screen button, opening and closing panels (sheets) with pausing, starting a new game safely, the auto-battle settings sheet, Escape, and the button on the end-of-battle card.
---
A collection of controls around the edges of the game.

@@ setMode
**Battle mode.** `setMode(m)` switches between **Wait** (gauges pause while you choose a command) and **Active** (they keep filling), and marks the pressed button for screen readers (`aria-pressed`).

@@ "const fsBtn = $('fs'),"
**Full screen.** Browsers name the full-screen functions differently (Safari still uses `webkit` names), so both are tried. The button is hidden where full screen isn't available or the app is already running full screen (installed to the home screen). Tapping it enters or leaves full screen with the browser's navigation hidden; if the browser refuses, the button hides itself. Its label follows the state.

@@ openSheet
**Sheets** are the game's panels (help, shop, party, options…), each an element with the class `sheet`. `openSheet(el, f)` **pauses the game** and shows it, focusing `f` (without scrolling the page). `closeSheet(el)` hides it, moving focus off it first, and un-pauses only if no other sheet is still open.

@@ "let ngArm = 0;"
**Starting a new game** from the help sheet never destroys a save by accident. If there's an empty save slot, the current game is saved, the new game goes in the empty slot, and you're told your other saves are untouched. If all three slots are full, the first tap only arms the button ("Tap again to erase slot 2"), for 3.5 seconds; a second tap erases the current slot, copies and all (`dropSlot`), and starts over.

@@ "let pickStrat = 'balanced',"
**The auto-battle sheet.** While it's open, your choices are kept in `pick…` variables, and only applied when you confirm. "Spread" sets when auto heroes may use spells on all enemies: never, or with 2 or 3 or more.

@@ drawAuto
**`drawAuto()`** fills the sheet: a button per strategy (from `STRATS`), a row per hero to put them on auto, with a choice of **habit** (a skill they'll always prefer, from `HABITS`, listing only spells they've learned), the spread options, and the start/update and stop buttons (start is disabled until at least one hero is chosen).

`syncAuto()` shows whether auto is on, on the Auto button.

@@ "autoBtn.onclick = () => {"
**Opening it** copies the current settings into the `pick…` variables and focuses the chosen strategy. Tapping a strategy, a hero or a spread option updates the choices and redraws, keeping keyboard focus on what you tapped.

@@ "$('autoGo').onclick = () => {"
**Start** saves the settings into `S.auto` (and the options), closes the menu of a hero who's now on auto, and tells you which strategy is running. **Stop** turns auto off.

@@ "addEventListener('keydown', e => {"
**Escape** closes whichever sheet is open.

@@ "$('again').onclick = async () => {"
**The end-of-battle button** waits for any action still playing to finish, then does what the card said (`S.onContinue`: go back to the map, wake at camp…), or starts a new game if nothing was set.
