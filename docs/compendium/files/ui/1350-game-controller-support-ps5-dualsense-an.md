---
title: Game controller support
summary: Version 3.98's controller support for the PS5 DualSense and any standard Bluetooth or USB gamepad. The left stick walks with full analog direction; the D-pad and stick move a gold focus ring around whatever is on screen (menus, battle commands, the touch ring, the title); ✕ confirms, ○ goes back, △ opens the command menu, L1 and R1 flip tabs, and the triggers or right stick scroll. Hits and fish bites rumble.
---
@@ ^
### The state

**`GP`**: which controller is in use, the buttons' state last frame (`prev`, to tell a new press from a held one), the direction being held and when it repeats next, the focused control, whether the command panel has the focus, whether the stick is walking, and rumble on or off (remembered). Button names to mappings (`GP.map`) and remapping come from [[ui/1660-options-controller-remap-any-controller.js]].

@@ GB
**`GB`**: the button numbers of the **standard gamepad layout**, which browsers present the same way for every controller they recognise: 0 is the bottom face button (✕ on PlayStation, A on Xbox), 12 to 15 the D-pad, and so on.

@@ gpPad
**`gpPad()`**: the controller to read, from the browser's **Gamepad API** (`navigator.getGamepads()`): the one used before if it's still connected, otherwise the first connected. The Gamepad API doesn't send events for button presses; the page has to **poll** it, reading every button and stick each frame.

@@ gpNice
**`gpNice(id)`**: a friendly name from the controller's id text, which contains the maker's USB vendor number (054c is Sony, 045e Microsoft, 057e Nintendo).

@@ gpRumble
**`gpRumble(ms, strong, weak)`**: vibration through the `vibrationActuator`, if the controller has one: a strong (low, heavy) motor and a weak (high, buzzy) one, each 0 to 1.

@@ gpVis
**`gpVis(el)`**: whether an element is actually visible (has a size, not hidden by its style or fully transparent). **`gpItems(c)`**: every focusable, enabled, visible control inside an element.

@@ gpLayer
### What the controller is talking to

**`gpLayer()`**: decides, each frame, which part of the screen the buttons should act on, in priority order: the opening, a dialogue, the **topmost** open sheet (sorted by its `z-index`, then by its order in the page), the lockpick, the battle-result card, aiming at a foe or ally, the touch ring, the battle commands, fishing, the command panel, or the **field** (walking about).

@@ gpFocus
**`gpFocus(el)`**: moves the gold focus ring (the `gpf` class) to a control, gives it the browser's focus too, and scrolls it into view if needed.

@@ gpCur
**`gpCur(L)`** finds the focused control in a list; **`gpDefault(L)`** the one to start on (the first that isn't a close button or a tab).

@@ gpMove
### Spatial navigation

**`gpMove(c, dx, dy)`**: moves the focus to the **nearest control in the direction pressed**, wherever controls are on screen, like a TV remote. For each other control, the vector from the current control's centre to its centre is split into:

- `along`: how far it is **in** the pressed direction (the dot product with the direction, `vx × dx + vy × dy`);
- `perp`: how far it is **to the side** (the size of the cross product, `|vx × dy − vy × dx|`).

The best control ahead is the one with the smallest `along + 2.2 × perp`, so a control straight ahead beats a nearer one off to the side. If there's nothing ahead, it **wraps round**: the control furthest **behind**, in roughly the same row or column. A slider is stepped instead, and a drop-down list changes its choice. Each move gives a tiny tick of rumble.

On the title screen, left and right on Continue turn to another save instead (v3.277), by sending it the arrow key a keyboard would.

@@ gpBack
### The buttons

**`gpBack(ly)`** (○): what "back" means depends on the layer: next line of the opening or dialogue; the ring's ‹ Back or close it; stop picking a lock; the battle menu's Back; leave the command panel; Escape for fishing. For a **sheet**, it first sends an **Escape key press** to it (most sheets already close on Escape); if nothing changed, it clicks a button whose text looks like going back (‹, Back, Close, Cancel, Done, Leave, Not now, No), or the sheet's ✕. The title screen can't be backed out of.

@@ gpOk
**`gpOk(ly, down)`** (✕): for fishing, sends Space down and up (it's a hold control); otherwise the next line, aiming, setting a lock pin, opening the menu in the field, or **clicking** the focused control. Afterwards (60 ms later, once the screen has redrawn), if nothing is focused in whatever's now on top, its first control is.

@@ gpMenu
**`gpMenu()`** (△): on the map or indoors, in the touch view opens the system ring beside the hero (working out where the hero is on screen) and focuses its first choice; in the classic view toggles focus to the command panel.

@@ gpTab
**`gpTab(ly, d)`** (L1 / R1): in battle with several heroes ready, cycles whose turn it is (rotating the queue); in a sheet, finds its **tab row** (buttons with `aria-pressed` in a parent whose id or class says tab) and clicks the next or previous tab, then focuses it.

@@ gpScroll
**`gpScroll(el, dy)`**: scrolls the nearest scrollable box (from the focused control upwards).

@@ gpTick
### Every frame

**`gpTick(now)`**, one of the main loop's frame jobs (`onFrame`, called through its name as `now => gpTick(now)` so hooks would be honoured): reads the controller (a button counts as pressed if it reports `pressed` or more than half its analog value), works out which were just **pressed** (`hit`: down now, up last frame) and just **released**, and:

- The first time anything is used, the page switches to controller mode (`gp` class), showing the focus ring.
- While **remapping**, presses go to the remapper instead.
- **Walking**: in the field, the left stick (beyond a **dead zone** of 0.28, since sticks never rest exactly at zero), or else the D-pad, sets the walking direction (`steer`) with full analog angle.
- **Menus**: the D-pad or a stick past 0.55 moves the focus, with **key repeat**: the first move at once, then after 340 ms, then every 115 ms while held, like a keyboard.
- Something is always focused as soon as a menu appears.
- **Holding confirm** for a third of a second in battle runs the heroes' turns on auto (`gpAutoFight`).
- Then each action: confirm, back, menu, options, auto (or reel in when fishing), previous and next tab, the big map, the quick actions, and **scrolling** with the right stick or the triggers (analog, so pressing harder scrolls faster).
- **A fish bite** rumbles.

@@ "addEventListener('gamepadconnected', e => {"
**Connecting** a controller: a rumble and a message with the right **button symbols** for that controller (`gpGlyphs`: ✕ ○ △ for PlayStation, A B Y for others). **Disconnecting**: stop walking and say so. **Touching the screen** leaves controller mode.

@@ "'shake',"
**Screen shake** also shakes the controller.
