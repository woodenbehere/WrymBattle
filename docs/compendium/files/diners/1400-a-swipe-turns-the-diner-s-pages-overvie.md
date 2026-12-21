---
title: Swiping through the diner's pages
summary: Version 3.148: a swipe turns the diner sheet's pages (overview, reports, inventory, menu…); past the last page it rolls on to the next diner, and back past the first to the previous one. Shift and the arrow keys jump between diners.
---
@@ dinerSwipe
**`dinerSwipe(dir)`**: in the combined view, swipes between its report and inventory. Otherwise the next or previous **tab**; past either end, the next or previous **diner** (`dinerCycle`), arriving at its first page (going forwards) or its last (going backwards), like turning pages through a book of restaurants.

@@ "document.addEventListener('keydown', e => {"
**Shift + ← / →** switch diners, unless you're typing.

@@ "'drawDiner',"
**A bar at the top** of each diner's page when you have two or more: buttons for the previous and next diner (named), and "2 of 4".

@@ "dOv.addEventListener('click', e => {"
Its buttons switch diners.
