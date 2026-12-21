---
title: The party menu
summary: Version 3.14's main menu, in the style of classic console role-playing games: the party down the left with portraits, level, HP and MP; the commands down the right (item, skills, equip, status, order, journal, homestead, diners, quests, options, save); and play time, steps and gold. Double-tap a hero to move them between the front and back rows.
---
@@ ^
**`mOv`**: the menu sheet, a dialog with the party, the commands, and a box for time, steps and gold.

@@ ffmPortrait
**`ffmPortrait(h)`**: a hero's sprite drawn on a little canvas (knocked out or stoned if they are) and turned into an image address, for the party list.

@@ drawMain
**`drawMain()`**:

- **The party**: one row per hero: portrait, name, class, level, HP (red at a quarter or less), MP, their status (KO, stone, poison, confused), and back-row heroes indented, as in the classic games.
- **The commands**: Homestead appears once you've met Bobby, Diners once you have one; **Save** is disabled until the first dragon is beaten (before that the game is a tutorial).
- **Order** mode: a hint at the top while you're swapping heroes.
- **Play time** as hours and minutes, **steps** (distance walked ÷ 8 pixels), and gold.

@@ openMain
**`openMain()`**: opens it. **`ffmReturn`**: when a screen opened from this menu closes, the menu comes back, so it behaves like a menu tree. (`setTimeout(…, 0)` waits for the other sheet to finish closing.)

@@ "let ffmTap = { k: '', t: 0 },"
**Front and back row**: a **double tap** (two taps on the same hero within 0.4 s) swaps their row, moves their battle position, and updates the row at once, without redrawing the menu. This listener runs in the capture phase, before the ordinary one, and stops the second tap there.

@@ "mOv.addEventListener('click', e => {"
**Clicks**:

- In **Order** mode: the first hero tapped is picked, the second is **swapped** with them in the party (which is also the battle line-up), using array destructuring (`[a, b] = [b, a]`).
- A hero: selects them.
- A command: Order toggles order mode; Back closes; the others close this menu, open their screen, and mark that the menu should return afterwards. Item, Skills, Equip and Status open the hero screens for the selected hero ([[ui/0680-item-magic-equip-and-status-screens-in-t.js]]).

@@ "const openPartyRaw = openParty;"
**`openParty`** is replaced, so everything that opened the old party screen ([[ui/0260-party-screen.js]]) opens this menu instead. Closing the party, journal, saves or quest screens returns here; Escape closes it.
