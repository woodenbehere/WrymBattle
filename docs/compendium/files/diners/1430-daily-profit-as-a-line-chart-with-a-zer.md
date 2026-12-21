---
title: Daily profit as a line chart
summary: Version 3.136.2 drew a diner's daily profit as an SVG line chart, with a zero line, a dashed average, red dots on losing days and tidy axis numbers, and you can tap a day to read it.
---
@@ profitLine
**`profitLine(P)`**: an SVG chart 300 × 140, with margins for the labels (`l`, `r`, `t`, `b`) and the plotting area `pw × ph` inside them.

**Nice axis numbers.** The range from the lowest value (or 0) to the highest (or 0) is divided into about four or five steps, and the step is rounded to a "nice" number: the power of ten just below a quarter of the range (`10 ^ floor(log10(span / 4))`), multiplied by the first of 1, 2, 2.5, 5 or 10 that gives five steps or fewer. The top and bottom are then rounded out to whole steps. This is the standard way charts get axis labels like 0, 250, 500 rather than 0, 237, 474.

- **`X(i)`** and **`Y(v)`** turn a day's position and a value into points in the chart.
- Grid lines at each step, the **zero line** brighter, labels shortened to "1.2k" above a thousand.
- Day labels on the bottom, about seven of them however many days there are.
- A dashed **average** line.
- A faint **area** under the line (a polygon down to zero at both ends), the **line** itself, and a **dot** for each day, larger and red on losing days.
- Below: the average, the best day and the worst.

The days are stored on the chart element itself (`data-pl`, as JSON) for tapping.

@@ "dOv.addEventListener('click', e => {"
**Tapping the chart**: the tap's position is turned into chart units (the SVG is scaled to fit, so the position is divided by its displayed width and multiplied by its `viewBox` width), then into the nearest day. A cursor line moves there and the day's profit, guests and turned-away guests are shown.
