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

@@ drawTitle
**`drawTitle()`**: Continue shows the slot, level and place of the most recent save (or is disabled); Start, once tapped when every slot is full, asks for a second tap, warning which slot will be replaced.

@@ tVer
**The version button**: on the title, it works the in-game version button (`verBtn`): tap twice to check for and install an update. While that's in progress it copies the in-game button's state every quarter second.

**Getting the map ready (v3.269).** Painting the world map takes a second or more on a phone, and it used to be done before the title could appear. **`paintAhead(ms)`**, called by the main loop every frame, does it behind the title instead, for up to `ms` milliseconds at a time:

1. On the first frame it looks at the save **Continue** would load (`latestSlot`), for the two things that change the picture: the story events that raise the isle and open the port, and the day.
2. It paints the map for those events (`paintSome`, [[world/0190-world-map.js]]).
3. Then it colours it for that day's season (`seasonSome`, [[world/3000-the-land-changes-with-the-seasons.js]]).

Tap Continue before it's done and whatever is left is finished on the spot. Once the title has gone, it only finishes a picture that's still half painted.

@@ openTitle
**`openTitle()`**: shows the title, with Continue (or Start, if there are no saves) focused. The words and buttons appear first; the dragons (`drawTitleArt`, [[art/2650-hand-drawn-dragons.js]]) start 30 ms later. **`leaveTitle()`** closes it.

@@ "$('tStart').onclick ="
**Start**: a free slot, or (on the second tap) the current one; a new game. **Continue**: loads the most recent save with `loadSave`; if an older copy had to be used, a message says so, and if nothing can be loaded, the title stays open. Then, once the whole script has loaded, the title opens.
