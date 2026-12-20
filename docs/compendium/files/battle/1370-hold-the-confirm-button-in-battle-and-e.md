---
title: Hold confirm to have everyone fight
summary: With a game controller, holding the confirm button makes each hero Fight as soon as their turn comes, at the enemy you last picked.
---
A quick way through easy fights with a controller (v3.102): **hold** the confirm button and every hero attacks when their turn comes. The controller code ([[ui/1350-game-controller-support-ps5-dualsense-an.js]]) calls `gpAutoFight` while the button is held.

@@ gpAutoFight
**`gpAutoFight()`**: only when a hero's menu is open, on the main command list with Fight available, or already choosing an enemy for Fight.

**Which enemy:**

- the one highlighted, if you're choosing;
- otherwise the one you **last** attacked this way, if it's still alive;
- otherwise the top-left living enemy (sorted by height, then from the left).

The ring closes, the attack is queued, the controller gives a short rumble, and the first time you're told what holding does (with the right button symbol for your controller, from `gpGlyphs`).
