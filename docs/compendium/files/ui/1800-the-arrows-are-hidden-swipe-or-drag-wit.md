---
title: Swiping between heroes and tabs
summary: Versions 3.145.1 and 3.146: on hero screens, swipe (or drag with the mouse) left or right to switch characters; on tabbed screens (the journal, homestead ledger, quests, options, shops) a swipe moves to the next or previous tab.
---
@@ ^
One set of listeners on the whole document, in the **capture phase** (so they see every touch first) and **passive** (so they never slow down scrolling):

- **`arrow(d)`**: the hidden ◀ or ▶ hero button of whichever screen is visible (an element is visible if it has an `offsetParent` and nothing above it is hidden).
- **`tabGroup()`**: the tab buttons of the first visible tabbed screen, if it has more than one tab.
- **`tabStep(d)`**: clicks the next or previous tab (wrapping), and scrolls the page back to the top.
- **`start`/`end`**: the same swipe test as the diners ([[diners/1390-swipe-left-right-or-use-the-arrows-to-f.js]]): more than 60 pixels across, mostly sideways, under 0.8 seconds; ignored if it starts on a table, chart or text box, or there's nothing to swipe. Swiping **left** goes forwards (like turning a page). A hero screen's arrow takes priority over tabs.

The mouse works by dragging with the left button.
