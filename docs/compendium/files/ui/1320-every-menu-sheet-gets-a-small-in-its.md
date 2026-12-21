---
title: The close button on every menu
summary: Version 3.87: every menu sheet gets a small ✕ in its top-right corner that closes everything at once and returns you to the game, wherever you are.
---
@@ SHEET_SKIP
**`SHEET_SKIP`**: sheets that don't get one (the title, the opening, choices and naming), since they must be answered.

@@ closeAllSheets
**`closeAllSheets(again)`**: closes open sheets one at a time, **newest first**, up to eight times. For each it looks for the sheet's own close button (named after it: `#partyClose` for `#partyOv`, or one whose text says Close, Back or Leave shop) and **clicks** it, so the sheet's own tidying up runs (saving, refreshing). After four rounds it just hides whatever's left. It runs once more 30 ms later, in case closing one sheet opened another (several go "back" to the one they came from).

@@ ensureX
**`ensureX(sh)`**: adds the ✕ button to a sheet's card, once.

@@ watchSheet
**`watchSheet(sh)`**: adds it, and keeps it there: many sheets rebuild their contents, which would remove it, so a **`MutationObserver`** (a browser feature that calls you back when an element's children change) puts it back each time. Every existing sheet is watched once the page has loaded.

@@ "'openSheet',"
Any sheet being opened is watched too.
