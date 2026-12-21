---
title: Hold your thumb on an enemy
summary: The touch version of hold-to-fight: keep a finger on an enemy and each hero you control fights it as soon as their turn comes.
---
The touch counterpart of holding the controller's confirm button ([[battle/1370-hold-the-confirm-button-in-battle-and-e.js]]), added in v3.153.

@@ ^
**Tracking the finger.** `HF` holds whether a finger is down on an enemy, which finger (`pointerId`, so a second finger doesn't confuse it), where it is in game coordinates, and when it went down.

- **Down:** only in battle, only the first finger (`isPrimary`), not on a button or open sheet, only inside the game canvas, and only on an enemy.
- **Moving:** the position follows the finger, so sliding onto another enemy switches target.
- **Up, cancelled, or the window losing focus:** ends it.

The listeners use the **capture** phase on the whole document, so they see the touch before anything else can stop it.

@@ "every("
**Every 80 ms** (a timer on the main loop's clock, `every`) while a finger is down:

- **Waiting to count as a hold:** nothing happens for the first 280 ms, so an ordinary tap stays a tap.
- **Who to attack:** the enemy under the finger right now.
- **Acting:** if a hero's menu is open with Fight available, the ring closes, the attack is queued, the phone vibrates briefly, and the first time you're told what's happening.

@@ "BATTLE_START_BEFORE.unshift(() => {"
Each new battle resets it (a step in `BATTLE_START_BEFORE`).

