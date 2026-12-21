---
title: The main loop
summary: The loop that runs the game every frame: measure the page, update, draw, refresh the HTML, run the frame jobs, and ask for the next frame.
---
This is where the game starts running. [[main-loop|The main loop]] explains the ideas.

@@ ^
**`frame(now)`** drives everything. It first measures the page once (`frameMeasure`: is a sheet open, where are the canvas and the stage), then works out `dt` (the time since the last frame, capped at 0.05 s), advances the game clock `S.t`, counts play time once the opening is done, calls `update`, `render` and `updateHud`, runs the frame jobs and timers (`frameJobs`, [[core/0080-helpers-timing-fx-particles.js]]), and asks the browser to call it again before the next screen refresh (`requestAnimationFrame`).

**Why it's the last file.** Until v3.259 this loop sat at the end of a farmhouse file (1700) and ran its first frame the moment that file loaded (`(function frame(now) { … })(last)`), while about a hundred later files hadn't run yet. That worked only because nothing in that first frame touched them: a `const` from a later file would have thrown "cannot access before initialization". Now the loop is in its own file, the last one, and even the first frame is asked for with `requestAnimationFrame`, so it always runs after the whole script has loaded.
