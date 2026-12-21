---
title: The touch interface
summary: Version 3.26's touch view: hold the left side to walk with a virtual joystick, tap the right side for a ring of actions that fans out around your finger. The ring is built from the ordinary command menu's buttons, so every menu in the game works by touch without being written twice.
shots: overworld battle_goblin_slime_wolf
---
@@ ^
**`TUI`**: whether the touch view is on, the joystick and the open ring. Three elements are added to the page: the joystick (`tJoy`), the ring (`tRing`) and bars (`tBars`).

@@ placeOver
**`placeOver(on)`**: in touch view the battle-result card is moved out of the small game area onto the page itself (and back again), so it can use the whole screen. Moving an element in the page with `appendChild` keeps all its listeners.

@@ setUI
**`setUI(on)`**: turns the touch view on or off, remembers it, closes the big map, and gives a tip (turn the phone sideways if it's upright).

@@ stageXY
**`stageXY(e)`**: a touch's position as a fraction of the game canvas.

@@ optList
### Reusing the menus

**`optList(withDis)`**: reads the **ordinary command menu's buttons** off the page and turns each into a ring choice: its label (only the button's own text, not the small line under it: `nodeType === 3` keeps text nodes only), the value on the right, whether it's disabled, and a `go` that simply **clicks the real button**. This is an **adapter**: the battle, town, map and castle menus are only ever written once, as buttons, and the touch view presents them differently. The first tap on Exit keeps the ring open (it needs a second tap).

@@ sysChips
**`sysChips()`**: the general choices: in battle, auto battle and active/wait mode; full screen; **Camp** (with your tents) on the world map or at a dungeon's save circle; **Warp** if someone knows it; Options and Help.

@@ closeRing
**`closeRing()`**: hides the ring.

@@ layRing
**`layRing(cx, cy, items, hero)`**: places the choices round a point, with the radius growing with how many there are (and with the text size setting `TXT.cmd`):

- **Full ring** (`'full'`): evenly round a whole circle, starting at the top.
- **A hero's battle commands** (`true`): a **half circle** fanning out to the **left** of the hero (from just past straight up, round through the left, to just short of straight down), so your thumb doesn't cover them.
- **Elsewhere**: an arc on whichever side of the tap has more room (right of the tap if it's in the left 60% of the screen), and the centre is moved in so the whole arc stays on screen.

Each choice is a button positioned at `centre + (cos a, sin a) × R` (a little wider than tall, `1.15` or `1.25`, to fit their width), kept inside the screen, and appearing one after another (an `animationDelay` of 18 ms each). Its press is kept from reaching the game. Choosing it closes the ring (unless it's one to keep open), does it, and if that led into another menu level (there's now a Back button), opens the next ring.
