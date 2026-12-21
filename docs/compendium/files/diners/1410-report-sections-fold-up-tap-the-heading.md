---
title: Folding report sections
summary: Version 3.136.6: each section of a diner report folds up when you tap its heading, daily profit comes first, and which sections you've folded is remembered.
---
@@ REP_FOLD
**`REP_FOLD`**: which sections are folded, kept in the browser's `localStorage` (so it lasts between visits, but belongs to this browser only), read safely (a damaged or blocked store gives an empty set).

@@ "'drawDiner',"
**After the report is drawn**, it's **restructured**: the children of the list are walked in order, and each heading (`.lab`) starts a section that collects everything after it until the next heading. Each section is then rebuilt as a **`<details>`** element with the heading as its `<summary>`. That's HTML's built-in fold-out, which works with the keyboard and screen readers without any script. The **daily profit** section is moved to the top.

Sections are remembered by their heading with numbers and anything in brackets removed (`Delivered in the last 7 days` and `…last 3 days` count as the same section).

On the **inventory** tab, a folded section still shows how many items are out, low or OK, counted from the badges inside by their class (`dbadge out`, `low` or `ok`, set by [[diners/1590-diner-inventory-tab-for-the-dishes-on-t.js]]).

Opening or closing a section saves it.
