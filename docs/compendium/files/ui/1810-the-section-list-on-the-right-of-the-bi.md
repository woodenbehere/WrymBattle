---
title: Folding the section list
summary: Version 3.147: the list of sections on the right of the big menus (journal, homestead, options, diners…) folds away so the page gets the full width; each menu remembers.
---
@@ ^
For every big menu card (`.card.ffj`) with a section list: a fold button at the top of the list ("Hide ›", or ☰ when folded), with `aria-expanded` and a label that say which state it's in, so screen readers can tell. Folding adds the `side-min` class (the stylesheet does the rest). Which menus are folded is kept in `localStorage`, by the sheet's id.
