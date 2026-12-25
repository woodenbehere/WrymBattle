---
title: The day line above the sky icon
summary: "Day 12 · Spring 12/45 · Year 1", as sharp HTML text placed just above the sky icon, hidden while a sheet is open.
---
The calendar has **45-day seasons** and a **180-day year**. Version 3.137.2 shows it on one line, in HTML over the canvas so it's crisp at any size.

@@ ^
**The element** is added to the stage, with `aria-live` off so screen readers don't announce it every frame.

@@ "'drawSkyHud',"
**Every time the sky icon is drawn:**

- **The text:** worked out from the day number. The day of the season is `((d − 1) % 45) + 1`, the year `⌊(d − 1)/180⌋ + 1`. When snow lies on the land, a few words about it are added ("a dusting of snow", "deep drifts"), from `snowWord` in [[world/3000-the-land-changes-with-the-seasons.js]].
- **Placing it:** the text is positioned and sized from the canvas's place and zoom `k`. To avoid touching the page every frame, all of this is joined into a **key** and only applied when the key changes.
- **Keeping messages clear of it (v3.279):** the line's lower edge is written on the stage as the style variable `--under`. While the line is showing, the style sheet starts messages and place-name banners there instead of at the very top, where the line used to cover their first words.
- **When it shows:** only when no sheet is open and the game isn't on a result card.

`skyDayT` records when this last ran.

@@ "every("
**Hiding it when the sky isn't drawn.** If the sky icon hasn't been drawn for 0.3 seconds (a battle, the title screen), the line hides, checked four times a second (`every(250, …)`). The text's position uses the canvas and stage positions measured once a frame (`FRAME`).
