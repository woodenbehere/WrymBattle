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

@@ "let tSlot = 0;"
**`titleSlot()`: which save the title is on (v3.277).** `tSlot` is 0 until you choose, and then the title is on the latest save. **`startSlot()`** says where Start would put a new game: the slot you chose or, if you haven't chosen, an empty one when there is one, so that a save is never replaced just because it was showing. `over` is the save that would be replaced, if any.

@@ drawTitle
**`drawTitle()`**: Continue shows the slot, level, place, day and time played (or "Empty"). Start says which slot it would use and, once tapped, asks for a second tap before replacing a save, naming the slot. An empty slot's Continue is marked `aria-disabled` rather than `disabled`, because a disabled button may not pass on touches, and it still has to take a swipe.

@@ turnSlot
**`turnSlot(dir)`**: on to the next slot or back to the previous one, round and round. It also takes back a "Tap again" (a warning about one slot must not count for another), and has `paintAhead` get the newly chosen save's map ready.

@@ "$('tPrev').onclick ="
**Swiping.** A press on Continue is remembered; if it's let go at least 30 pixels to the side, and more sideways than up or down, it was a swipe. The release is listened for on the whole window, since a swipe often ends off the button. A browser may also send a *click* after a swipe, which would load the save, so the next click is swallowed, in the capture phase, before Continue hears it. (`e.detail` is 0 for a click made by the keyboard or a controller, and those are let through.) The ‹ › buttons, the arrow keys and a controller's left and right do the same as a swipe.

@@ tVer
**The version button**: on the title, it works the in-game version button (`verBtn`): tap twice to check for and install an update. While that's in progress it copies the in-game button's state every quarter second.

**Getting the map ready (v3.269).** Painting the world map takes a second or more on a phone, and it used to be done before the title could appear. **`paintAhead(ms)`**, called by the main loop every frame, does it behind the title instead, for up to `ms` milliseconds at a time:

1. On the first frame it looks at the save **Continue** would load (`titleSlot`), for the two things that change the picture: the story events that raise the isle and open the port, and the day.
2. It paints the map for those events (`paintSome`, [[world/0190-world-map.js]]).
3. Then it colours it for that day's season (`seasonSome`, [[world/3000-the-land-changes-with-the-seasons.js]]).

Tap Continue before it's done and whatever is left is finished on the spot. Once the title has gone, it only finishes a picture that's still half painted.

@@ openTitle
**`openTitle()`**: shows the title, with Continue (or Start, if there are no saves) focused. The words and buttons appear first; the dragons (`drawTitleArt`, [[art/2650-hand-drawn-dragons.js]]) start 30 ms later. **`leaveTitle()`** closes it.

@@ "$('tStart').onclick ="
**Start**: a new game in the slot `startSlot` gives, on the second tap if that replaces a save. (The old save itself stays until the new game first saves, after the opening battle.) **Continue**: loads the slot shown with `loadSave`; if an older copy had to be used, a message says so, and if nothing can be loaded, the title stays open. Then, once the whole script has loaded, the title opens.
