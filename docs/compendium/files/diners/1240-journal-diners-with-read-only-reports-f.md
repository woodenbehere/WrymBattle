---
title: The diners in the journal
summary: Version 3.80 added a Diners page to the journal: one line per town with the week's customers, rating, profit and what's in the till, warnings for problems, and read-only reports for each diner and for the whole business, so you can check on them from anywhere.
---
@@ dinerJournal
**`dinerJournal()`**: one line per diner town. A town you haven't leased says so. For each diner: its stars, the last 7 days (served, average rating, profit), the till, and **issues** worth knowing about (no cook, an empty menu, the road blocked, wages owed when the till is below zero), with the status icons from [[diners/1250-status-icons-on-each-diner-line-in.js]] and a button for its report. Above the list, a line for **all diners combined**, and totals.

The average rating is weighted by how many were served each day (each day's average × its customers, added up, divided by the total customers), so a busy day counts for more than a quiet one, which is how an average of averages has to be done.

@@ "jOv.addEventListener("
**Clicks** on the journal (one listener, in the capture phase so it runs before the journal's own): a status icon opens that diner at its inventory or till; a diner's button opens its report; "all diners" opens the combined statements. All of them open **read-only** (`remote`), since you're not there.
