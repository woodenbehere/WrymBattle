---
title: Paging rings with too many choices
summary: Version 3.82: an action ring with more choices than fit is split into pages, with "More ›" to go on and "‹ Back" to go back.
---
@@ "'layRing',"
**`layRing`**, wrapped. A ring has room for 6 choices in battle and 8 elsewhere (`POS`). If the choices fit, or this is already a paged ring, it's laid out as normal.

Otherwise the choices are split into **pages**. The first page holds `POS − 1` choices plus **More** (and one fewer if the ring already has its own Back), later pages `POS − 2` plus **More** and **Back**, and the last page takes whatever's left (it has no More, so it can hold one more). The loop that works out where each page starts (`starts`) adds a page while what's left won't fit on a last page.

The page shown gets "More › 2/3" and "‹ Back" choices that lay the ring out again at the next or previous page. Each choice is marked `pg` so the wrapper doesn't page it again. Because the ring's style and any **hint** elements are set up by other hooks **after** this one, they're copied just after layout (`setTimeout(…, 0)`, which runs once the current work is finished) and put back whenever the page changes.
