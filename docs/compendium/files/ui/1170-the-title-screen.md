---
title: The title screen
summary: Version 3.31's title screen: two animated dragons facing each other, the game's name, Continue (from your most recent save) and Start, and the version button for updating.
---
@@ "addEventListener("
While the title is showing, **Escape** does nothing (caught first, in the capture phase), so it can't be closed into an empty game.

@@ "const titleOv = document.createElement('div');"
**`titleOv`**: the title screen: a 380 × 144 canvas for the dragons, the title "Drakes of Dusk and Dawn" as a heading (with `role="heading"` so screen readers announce it), the buttons and the version.

@@ latestSlot
**`latestSlot()`**: of the three save slots, the one saved **most recently**.

@@ drawTitleArt
**`drawTitleArt(ms)`**: the **battle dragon drawing**, borrowed twice per frame, as the story scenes do: a pose is set (looking ahead, or round; the jaw opening slowly on a sine wave, the second dragon out of step with the first by `ph`), `drawDragon` paints it onto its own canvas `dc`, and it's copied to the left half, then again **mirrored** to the right half (translate to the right edge, `scale(-1, 1)`), so two dragons face each other. The real dragon state is put back afterwards. It keeps going until the title is hidden.

@@ drawTitle
**`drawTitle()`**: Continue shows the slot, level and place of the most recent save (or is disabled); Start, once tapped when every slot is full, asks for a second tap, warning which slot will be replaced.

@@ tVer
**The version button**: on the title, it works the in-game version button (`verBtn`): tap twice to check for and install an update. While that's in progress it copies the in-game button's state every quarter second.

@@ openTitle
**`openTitle()`**: shows the title, with Continue (or Start, if there are no saves) focused, and starts the dragons. **`leaveTitle()`** closes it.

@@ "$('tStart').onclick ="
**Start**: a free slot, or (on the second tap) the current one; a new game. **Continue**: loads the most recent save with `loadSave`; if an older copy had to be used, a message says so, and if nothing can be loaded, the title stays open. Then, once the whole script has loaded, the title opens.
