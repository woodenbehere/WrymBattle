---
title: The menu inside maps, and the dialogue window
summary: The command menu inside walk-in maps (Party, Journal, Exit, and Leave only where there's no way out on foot), and the dialogue window: showing lines one at a time and advancing them.
---
@@ ^
**`mapHasExit()`**: does this map have an exit tile? If so, you leave by walking out, so there's no Leave command (v3.57.1).

@@ renderCastleMenu
**`renderCastleMenu()`**: the menu inside a map (or Vesh's night menu when he's out alone):

- the place, the room, gold;
- Party, the homestead shortcut, the Journal;
- **Exit** where Ilse can cast it (tap twice: the first tap shows "Tap again to cast Exit");
- **Leave**, only if the map has no exit on foot;
- a reminder of how to use things, and the last message.

@@ "const dlgEl = $('dlg'),"
### The dialogue window

**`showDialog(lines, done)`** shows a conversation: a list of lines, one at a time, and an optional function to run when it's finished (to start a fight, give a reward…). While it's open, movement stops (keys and steering are released) and `S.dlg` tells everything else a conversation is on. An empty list just runs `done`.

@@ advanceDlg
**`advanceDlg()`** shows the next line; after the last, the window closes, the menus redraw and `done` runs.

@@ "dlgEl.addEventListener('pointerdown'"
**Advancing**: tapping the window, or Enter, Space, Z, Escape or any movement key. Held keys don't race through the lines (`e.repeat` is ignored). The key listener uses the capture phase and stops the key, so a movement key that advances the dialogue doesn't also move the hero.
