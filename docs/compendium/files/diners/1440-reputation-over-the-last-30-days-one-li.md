---
title: Reputation over 30 days
summary: Version 3.122 charts every diner's reputation over the last 30 days, one coloured line each. From this version each day's closing reputation is saved; for older days it's worked out backwards from the daily logs.
---
@@ "'dinerDay',"
**After each day of business**, the diner's reputation at closing is saved (to one decimal), keeping the last 30 days in order.

@@ repSeries
**`repSeries(D, day)`**: the 30 days of reputation for one diner. For days before saving began, it **runs the day logs backwards**: starting from today's reputation, for each logged day (newest first) it **undoes** that day's change, the same change `dinerDay` makes, but worked out from the day's totals: `served × (average rating − 2) × 0.4` (more for a generous cook), minus half a point for each guest turned away, or one point for a closed day. Because the real change is made guest by guest and clamped to 0–100, this is a close estimate rather than exact; saved days replace it. The day before opening is 10 (the starting reputation). Days with nothing known are gaps.

@@ dinerRepChart
**`dinerRepChart(A, day)`**: an SVG chart from 0 to 100, with grid lines at 25, 50 and 75 marked with **stars** (where each new star is earned), day labels, and one line per diner in its colour. Gaps in a diner's record break its line into pieces (`segs`), so no line is drawn across days with no data; a piece of one day is a dot. A dot marks today. The legend gives each diner's reputation now.

@@ "dOv.addEventListener('click', e => {"
**Tapping** reads off every diner's reputation on that day.
