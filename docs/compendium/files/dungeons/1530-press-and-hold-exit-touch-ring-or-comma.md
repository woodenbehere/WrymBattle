---
title: Hold Exit to cast it
summary: Pressing and holding the Exit spell's button for half a second casts it at once, without the usual second tap.
---
Exit normally needs two taps, so it's never cast by accident ([[castExit]]). Version 3.112 adds a faster, still deliberate way: **press and hold**.

@@ ^
**`exitBtn(e)`**: is this event on an enabled Exit button in the touch ring or the command panel? `stop()` cancels a hold in progress.

@@ "'pointerdown',"
**Holding.** On pressing an Exit button (outside battle), the button gets a `holding` style (the stylesheet animates it filling up) and a 550 ms timer starts. If it completes and Exit is still allowed and ready:

- the phone **vibrates** briefly;
- the ring closes;
- Exit is cast.

The **click** that will follow when the finger lifts is marked to be swallowed (`eatClick`, for at most 0.8 seconds), so it doesn't also count as the first tap of a double tap.

@@ "'pointermove',"
**Cancelling.** Moving the finger more than 14 pixels, lifting it, or the touch being cancelled stops the hold. Each listener uses the **capture** phase on the whole document, so it sees the touch first.

@@ "'click',"
The swallowed click is stopped before anything else sees it.

@@ "'contextmenu',"
The browser's long-press menu is suppressed on Exit buttons.
