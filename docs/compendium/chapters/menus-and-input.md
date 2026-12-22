---
title: Menus and input
summary: How you control the game: one set of menus written as plain buttons, shown as classic windows, as a touch ring around your finger, or driven by a controller's focus ring; sheets as accessible dialogs; touch, mouse, keyboard and gamepad all reaching the same code; and the small details that make each feel right.
shots: battle_goblin_slime_wolf overworld
---
## Menus are written once, as buttons

Every menu in the game (the battle commands, the town menu, the map's actions) is drawn by one function, **`renderMenu()`** ([[ui/0840-menus.js]]), as plain HTML **buttons** in the command panel. Each button carries its action in a `data-a` attribute (`fight`, `sk:fire`, `tg:2`), and **one click listener** for the whole panel reads it and acts. That's **event delegation**: one handler instead of one per button, and it keeps working when the buttons are redrawn.

Everything else is a different way of **pressing those same buttons**:

- **The classic view** shows the panel as a window under the battle, like a console role-playing game.
- **The touch view** ([[ui/0880-the-touch-optimized-interface.js]]) hides the panel and, when you tap, **reads its buttons off the page** (`optList`) and lays them out as a ring of choices around your finger; choosing one simply clicks the real button. This is an **adapter**: the menus don't know the touch view exists. Long lists become a column beside the hero, paged ([[ui/0920-ilse-s-and-morrow-s-spells-open-in-grou.js]], [[ui/0890-rings-with-too-many-choices-split-into.js]]).
- **A controller** ([[ui/1350-game-controller-support-ps5-dualsense-an.js]]) moves a gold focus ring over the same buttons and clicks them.
- **The keyboard** moves focus with the arrows and presses with Enter.

Writing a menu once and presenting it several ways is why every new feature works by touch, mouse, keyboard and controller without extra code.

## Sheets are dialogs

!shot options | The Options sheet: one of the game's menus, written once as HTML buttons so touch, mouse, keyboard and controller all work

The bigger screens (party, journal, options, shops, diners) are **sheets**: elements marked as dialogs (`role="dialog"`, `aria-modal="true"`, a label), opened with `openSheet` and closed with `closeSheet`. Screen readers treat them as windows. Every sheet gets a ✕ that closes everything at once ([[ui/1320-every-menu-sheet-gets-a-small-in-its.js]]), clicking each sheet's own close button so its tidying-up runs. Sheets opened from the party menu return to it when they close ([[ui/0670-the-party-menu-in-the-classic-style.js]]), so the menus behave like a tree.

Pressed states, chosen tabs and segmented controls all use **`aria-pressed`**: the same attribute tells screen readers which is chosen, the stylesheet how to draw it, and the controller and swipe code which tab is current. One fact, used three ways.

## Walking and using things

On the map and indoors you walk with a joystick on the left half of the screen (touch), the arrow keys or WASD, or the left stick with full analog direction. Since version 3.244, walking into things no longer uses them; the red **Use** button (Space, E or Enter, or ✕) uses what you're facing, and the green **Jump** button jumps ([[ui/2970-jump-and-use-buttons.js]]). A final interact **layer** lets bumps through only for doors and gates.

## Getting the feel right

The interface is full of small decisions that matter more than they look:

- **Press, not release.** The Use and Jump buttons act on `pointerdown`, which feels instant.
- **Guards against mistakes.** Clearing a save slot takes three taps; overwriting one, two; Exit in a dungeon, two; starting over when every slot is full, two ([[ui/0520-the-journal-and-save-slots.js]]).
- **Why it's greyed out.** Disabled items and spells say why ("Not enough MP", "Find a save circle") instead of just not working ([[ui/0680-item-magic-equip-and-status-screens-in-t.js]]).
- **Swipes.** Left and right swipes turn pages, tabs and heroes ([[ui/1800-the-arrows-are-hidden-swipe-or-drag-wit.js]]), with the same test everywhere: far enough, mostly sideways, and quick.
- **Holding repeats.** Holding a button in the diners repeats it, faster the longer you hold ([[diners/1560-press-and-hold-store-pack-10-and-the-st.js]]); holding a direction on a controller repeats after a pause, like a keyboard.
- **Lag forgiveness.** Lockpicking with a controller counts a press if the pick was in the gold zone during the last 70 ms, to make up for Bluetooth delay ([[ui/1360-lockpicking-with-the-controller-while-v.js]]).
- **Focus only for keyboard players.** Moving focus for touch players would pop up focus rings and scroll the page, so the game tracks whether you last used a key or a pointer (`kb`).
- **Respecting the device.** Reduced motion turns off shakes and blinking; text size settings scale every kind of text; the menu theme changes a handful of colour variables ([[ui/2910-the-look-of-the-menus.js]]); safe-area insets keep controls clear of notches.

## Spatial navigation

A controller has no pointer, so the focus ring has to move between buttons laid out anywhere on screen. **`gpMove`** works it out with two numbers for each candidate: how far it is **in** the pressed direction (a dot product) and how far **to the side** (a cross product). The best is the one ahead with the least sideways drift; if nothing is ahead, it wraps round to the far side. That's how one function navigates every menu in the game, whatever its layout.

```try
id: controller-nav
title: Moving the focus with a controller
kind: logic
show: gpMove
cut: gpItems, gpCur, gpFocus, gpRumble, gpDefault
inputs: Right, right, down = [[1, 0], [1, 0], [0, 1]] | Down, down, left = [[0, 1], [0, 1], [-1, 0]] | Up from the top (wraps) = [[0, -1]]
ideas: Make sideways drift cost more: change `perp * 2.2` to `perp * 6` | Remove the wrap-round (`else if (along < -4 …)`) | Move a button and see the path change
---
// buttons laid out anywhere, as a menu might have them: [x, y, w, h]
const B = [[10, 8, 30, 12], [50, 8, 30, 12], [90, 10, 30, 12], [12, 30, 40, 12], [70, 34, 30, 12], [30, 54, 50, 12]];
const els = B.map(([x, y, w, h], i) => ({ i, tagName: 'BUTTON', matches: () => false, getBoundingClientRect: () => ({ left: x, top: y, width: w, height: h }) }));
let cur = els[0];
const gpItems = () => els, gpCur = () => cur, gpFocus = e => (cur = e), gpRumble = () => {}, gpDefault = L => L[0];
const path = [cur.i];
for (const [dx, dy] of input) { gpMove(null, dx, dy); path.push(cur.i); }
const c = picture(130, 72, { zoom: 4, bg: '#1f1c28' });
B.forEach(([x, y, w, h], i) => { c.fillStyle = path.includes(i) ? (i === cur.i ? '#e2b25a' : '#6a5a8a') : '#3a3448'; c.fillRect(x, y, w, h); });
c.strokeStyle = '#8cc4ff'; c.beginPath();
path.forEach((i, k) => { const [x, y, w, h] = B[i]; k ? c.lineTo(x + w / 2, y + h / 2) : c.moveTo(x + w / 2, y + h / 2); });
c.stroke();
print('Focus went: ' + path.map(i => 'button ' + (i + 1)).join(' → '));
```
