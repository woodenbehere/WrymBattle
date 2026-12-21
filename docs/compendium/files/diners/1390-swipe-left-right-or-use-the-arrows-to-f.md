---
title: Flipping between diners
summary: Version 3.136.5: swipe left or right on the diner sheet (or use the arrows) to go to the next restaurant, staying on the same page.
---
@@ dinerCycle
**`dinerCycle(dir)`**: the next or previous diner you lease, round in a circle (`(i + dir + n) % n`, the usual way to wrap an index in both directions). If you're not standing in that diner, it opens read-only, and only pages that make sense from a distance (overview, report, inventory) are kept; otherwise it goes to the report. A short slide-in animation with the **Web Animations API** (`element.animate`), skipped if the person has asked their device for **reduced motion**.

@@ "let sx = 0,"
**Swipes**: on touch, the start of a one-finger touch is noted (but not on tables, charts or text boxes, which need their own scrolling or typing); on release, a **horizontal swipe** is one that moved more than 60 pixels sideways, mostly sideways (1.6 times more than up or down) and quickly (under 0.8 s). The same for a mouse drag. Both call `dinerSwipe` ([[diners/1400-a-swipe-turns-the-diner-s-pages-overvie.js]]). The touch listeners are **passive**, telling the browser they won't block scrolling, so the page scrolls smoothly.
