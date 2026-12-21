---
title: Spreading a spell over every enemy, and the touch controls
summary: Single-target spells can be spread across all enemies (damage split between them, the animation played on each); tapping enemies and heroes in battle; the touch joystick; the HP, MP, Fury and turn bars under each hero; and the active hero stepping forward.
---
This file grew to hold two things: spreading spells, and much of the **touch interface** (`TUI`) used on phones.

### Spreading a spell

In many classic RPGs, a single-target spell can be aimed at all enemies, with its damage divided between them. Here, tapping three times on the enemy picker spreads the spell (see `spreadTap` in [[ui/0920-ilse-s-and-morrow-s-spells-open-in-grou.js]]), which sets `S.spread` to the list of enemies while the spell runs.

@@ ^
**Auto heroes spread too.** If the auto-battle "Spread" option is set to 2 or 3 and that many enemies are alive, an auto hero choosing a single-target spell that costs MP marks it to be spread (`h._spread`).

@@ "const spreadFoes = () =>"
**Playing the animation on every enemy.** The effects (`fireFx`, `frostFx`, `boltFx`, `punchFx`, `slashFx`) take a position, normally the target's (`DX`, `DY`). `spreadWrap(f0)` **wraps** each effect: while spreading, it works out the offset from the target's centre and plays the effect at that offset on every enemy at once (`Promise.all` waits for all of them). The `inner` flag stops the wrapped function from spreading again if an effect calls itself. Reassigning `fireFx = spreadWrap(fireFx)` means every caller gets the spreading version without being changed.

@@ "'addFx',"
**Custom animations.** Many spells draw with `addFx(ms, draw)`, using `DX` and `DY` directly inside `draw`. While spreading, the draw function is called once per enemy each frame, with `DX`/`DY` temporarily set to that enemy's position, and put back afterwards (`finally`).

Only draw functions that **use** `DX` or `DY` are repeated. To find out, the code turns the function into its **source text** (`String(draw)`) and searches it for those names. That's unusual and fragile (it only works because the build doesn't rename variables: `minifyIdentifiers: false` in [[tools/build.mjs]]), but it saves changing dozens of animations.

@@ "const hd = hitDragon;"
**Splitting the damage.** While spreading, `hitDragon` deals `v / n` to each of the `n` living enemies, making each the target in turn so weaknesses and absorption apply per enemy. The original target is put back afterwards (or another living one).

### Tapping in battle

@@ tapFoe
**`tapFoe(e)`**: `stageXY` turns the tap into a position on the game screen (0–1 across and down), and `foeAt` finds the enemy there.

- **Main menu showing:** tapping an enemy **attacks it straight away** (a shortcut for Fight, then choose).
- **Picking a target:** tapping an enemy chooses it, as if its button were pressed.

@@ "stage.addEventListener("
In the classic interface, taps on the game go to enemies, then heroes (`tapHero`), then spreading. The listener uses the **capture** phase (`true`) so it runs before others, and stops the event if it handled it.

@@ endJoy
### The touch interface (`TUI.on`)

**The joystick.** `endJoy()` releases it and hides it.

@@ "if (!TUI.on || !S) return;"
**Taps in the touch interface:**

- **Dialogue:** a tap advances the speech.
- **Battle:**
  - enemies and heroes first;
  - while picking a target, nothing else;
  - while picking an enemy, spreading;
  - tapping a ready hero opens **their** menu first, moving them to the front of the queue.
- **Walking**, on the map or indoors:
  - on the **left half** of the screen, a **floating joystick** appears where the thumb lands (`setPointerCapture` keeps following that finger even if it leaves the element);
  - on the **right half**, the system ring opens (menus, options, the interactions switch).

@@ "'pointermove',"
**Moving the joystick.** The knob follows the thumb, up to 46 pixels from the centre (a longer drag is scaled back to that length along the same direction). Movement starts beyond 10 pixels, a **dead zone** so a resting thumb doesn't drift. `steer` holds the direction; walking code reads it. Lifting the finger (or the browser cancelling the touch) ends it.

@@ touchFrame
**`touchFrame()`**, every frame:

- The joystick is released if you're no longer walking (a cutscene, a conversation, a battle), and rings that don't belong to the current scene are closed.
- **The bars under each hero** are created once (four thin bars each: HP, MP, Fury and the turn gauge) and every frame **placed under the hero on the page**: the canvas's position on the page (`getBoundingClientRect`) plus the hero's position × the canvas's zoom `k`. They're HTML elements, not canvas drawing, so they stay sharp at any zoom. HP turns amber at half and red at a quarter; the Fury bar glows when full; a ready hero's bars are highlighted, as are valid targets while choosing.

@@ "const now = performance.now(),"
- **The active hero steps forward.** The hero whose menu is open glides to a spot (`SPOT`) beside the command ring, and back when done. Each frame they move a fraction of the way (`dt × 12`, at most all of it), which is **exponential smoothing**: fast at first, slowing as they arrive, then snapped exactly into place under 0.3 pixels. `mx`/`my` are offsets, so the hero's real position (used by the battle) never changes. `dt` is capped at 0.05 s so a stalled frame doesn't make them jump.
- The hero ring follows its hero.

@@ "onFrame(() => touchFrame()"
**Every frame.** `touchFrame` is one of the main loop's frame jobs (`onFrame`, [[core/0080-helpers-timing-fx-particles.js]]). It is called **through its name**, `() => touchFrame()`, not handed over as `onFrame(touchFrame)`: later files hook `touchFrame` (the Manual/Wait buttons in [[battle/0990-wait-active-and-auto-in-the-battle-s-top.js]], the magnifier in [[ui/0970-the-zoom-magnifier-under-the-mini-map.js]]), and a hook replaces the name. Handing over the function itself would keep the old, unhooked version, which is what hid those buttons in v3.258–v3.261. If the window is resized, the hero ring is redrawn or closed.

@@ "let ui = null;"
**The touch interface is the default.** Unless the player chose the classic interface (`ew-ui` = `classic`), it's turned on at start-up.
