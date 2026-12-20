---
title: The interactions switch ("bump to talk")
summary: Turn off talking by walking into people and things; then Space, E or Enter uses whatever the hero is facing. Doors still open by walking into them.
---
Inside buildings and towns, walking into a person or thing normally talks to it or uses it. In a crowded room that interrupts you constantly. Version 3.199 added a switch.

@@ ^
**The setting.** `INT.on` (remembered in `localStorage` as `wb_int`) is whether bumping counts. `INT.bump` is set only while the room's movement is being worked out, so the code can tell a bump from a deliberate key press. The button shows a speech bubble, crossed out when off, with its CSS added here.

@@ setInt
**`setInt(on, quiet)`** saves the setting, updates the button and its description for screen readers, and (unless quiet) explains it.

@@ "'castleUpdate',"
**Telling bumps apart.** The room's update is wrapped to set `INT.bump` while it runs (`finally` makes sure it's cleared even if it fails).

@@ "layer('interact'"
**Ignoring bumps.** If interactions are off and this interaction came from a bump, it's dropped, **except doors and gates** (`d`, `D`, `L`) with no one standing in them, which always open so you can still walk through.

@@ "'v3.199: use what you face: remember which way the hero…',"
**Which way the hero faces.** Each update, if the hero moved, the direction of movement is remembered in `INT.dir`.

@@ intFacing
**`intFacing()`** finds what the hero is facing: straight ahead first (along the bigger part of the direction), then the other direction, then diagonally. A tile counts if someone stands there, or it's a usable thing (counters, chests, beds, signs…, the letters in the list, plus `BUMP_EXTRA`).

@@ "addEventListener('keydown', e => {"
**Space, E or Enter** uses what you face (not while talking, locked, paused or typing). **I** toggles the switch.

@@ "'sysChips',"
On a phone, the switch is an entry in the action ring (tap the right side of the screen), just before Options: "Bump to talk: On/Off".
