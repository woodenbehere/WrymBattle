---
title: The Wait/Active and Auto buttons in battle
summary: Two buttons in the battle's top-right corner on phones: tap Auto to switch auto battle on or off, hold it for the settings; tap the other to switch between Wait and Active.
---
On phones the battle needs its two most-used settings within reach, so version 3.37 put two small buttons in the corner of the battle screen.

@@ ^
**The buttons** are created once and added to the stage.

@@ tbToggleAuto
**`tbToggleAuto()`**: switches auto battle on or off. If no hero has been chosen for auto yet, turning it on puts **everyone** on auto, so the button always does something. A hero whose menu was open and is now on auto loses the menu. The settings are saved and you're told what changed, and how to reach the settings.

@@ "const ab = $('tbAuto');"
**Tap or hold.** Pressing Auto starts a 550 ms timer. If you're still holding when it fires, it's a **long press**: a short vibration (on phones that support it) and the full auto-battle settings sheet opens. Lifting the finger, cancelling, or sliding off before then cancels the timer, and the tap counts as a normal tap. `tbHeld` remembers that a long press happened, so the click that follows when you lift your finger is ignored. The browser's own long-press menu is turned off (`contextmenu`).

@@ "tBtl.addEventListener('click', e => {"
**Tap Wait/Active** switches the battle mode and explains it; **tap Auto** toggles auto.

@@ syncTBtl
**`syncTBtl()`**, every frame (it's hooked onto `touchFrame`): the buttons show only in a battle in the touch interface; the labels say Wait or Active, and "Auto · 3" (how many heroes are on auto) or "Manual".
