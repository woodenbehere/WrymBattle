---
title: Remapping controller buttons
summary: Version 3.99's Controller tab in Options: remap any controller button to any action, with the right button names for PlayStation, Xbox and Nintendo controllers, extra actions you can put on spare buttons (party, journal, camp, warp, full screen…), rumble on or off, and a reset. It also adds the Tower of Aether to Warp once you've been inside.
---
@@ ^
**The actions** you can map are listed in the data folder ([[data/1650-gp-acts.js]]), each with its default buttons. **`GP_DEF()`** makes a fresh copy of the defaults. The saved map is read back and **cleaned**: only button numbers 0 to 17, and never the D-pad (12 to 15), which always moves and navigates. An older setting that swapped ✕ and ○ is turned into a map.

@@ gpSaveMap
**`gpSaveMap()`**: keeps the map in `localStorage`.

@@ gpFamily
**`gpFamily()`**: PlayStation, Xbox or Nintendo, from the controller's id.

@@ GP_GLYPH
**`GP_GLYPH`**: what each button is **called** on each family, by button number. The same position is ✕ on PlayStation, A on Xbox and **B** on Nintendo (Nintendo puts A on the right), so the game always shows the label printed on the player's own controller. **`gpG(i)`** names one button; **`gpGlyphs(k)`** names an action's buttons ("✕ / R2").

@@ gpAssign
**`gpAssign(k, btn)`**: puts a button on an action. A button can only do one thing, so it's taken off any other action that had it; if that leaves the other action with **no** button, it gets this action's old button **in trade** (a swap), and the message says so, so you can't lock yourself out of something important by accident.

@@ gpListen
**`gpListen(B, was)`**: while waiting for you to press a button for an action, the first newly pressed button is assigned (the D-pad is refused). The press that set it is marked as already seen (`GP.prev` all true), so it doesn't also **do** the action on the same frame.

@@ gpRefocus
**`gpRefocus(k)`**: puts the controller's focus back on the action's row after redrawing.

@@ gpQuick
**`gpQuick(A, ly)`**: the extra actions: full screen, wait/active mode (anywhere), and, when you're free to act (walking, the command panel, the ring, not in battle or a cutscene): the party menu, journal, random encounters, **camp** (on the world map, or at a dungeon's save circle), and **Warp** (with the reason if you can't).

@@ controllerOptions
**The Controller tab** (`controllerOptions`, which `drawOptions` calls) (added to the Options tabs): whether a controller is connected (and how to pair one), rumble on or off, the **main** actions and the **extra** ones, each with a chip showing its buttons ("Press a button…" while waiting) and a clear button, and **reset to default**.

@@ "optOv.addEventListener("
**Its controls**: turning rumble on gives a sample rumble; tapping an action's chip waits up to **6 seconds** for a button press (tapping again cancels); clear removes its buttons; reset restores all. Afterwards the same row is focused again.

@@ "'warpDest',"
**Warp**: once the party has been inside the Tower of Aether (and it isn't sealed, and you're not in it now), it's added as a destination.
