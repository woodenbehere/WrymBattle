---
title: The main loop
summary: The loop that runs the game every frame: measure the page, update, draw, refresh the HTML, run the frame jobs, and ask for the next frame.
---
This is where the game starts running. [[main-loop|The main loop]] explains the ideas.

@@ ^
**`frame(now)`** drives everything. It asks the browser to call it again before the next screen refresh (`requestAnimationFrame`) **first**, so nothing that goes wrong afterwards can stop the game. Then it measures the page once (`frameMeasure`: is a sheet open, where are the canvas and the stage), then works out `dt` (the time since the last frame, capped at 0.05 s), advances the game clock `S.t`, counts play time once the opening is done, calls `update`, `render` and `updateHud`, and runs the frame jobs and timers (`frameJobs`, [[core/0080-helpers-timing-fx-particles.js]]). Last, `paintAhead` paints a few more rows of the world map's picture if it isn't finished: for up to 8 ms while the title is showing, and 3 ms while you play ([[ui/1170-the-title-screen.js]]).

**One error can't stop the game (v3.268).** Each of those steps runs through `loopStep`, which catches an error, writes it to the error log (as `loop:render` and so on) and lets the next step run. Before, a single error anywhere in a frame ended the loop, and the game froze until it was reopened. `loopRender` also tidies the canvas when drawing stops half way: it undoes any clipping, fading or shifting that was in force, so the next frame starts clean. If 120 frames in a row go wrong, about two seconds, you're advised to reopen the game. The smoke test treats a logged `loop:` error as a failure, so these are still caught before a release.

**Why it's the last file.** Until v3.259 this loop sat at the end of a farmhouse file (1700) and ran its first frame the moment that file loaded (`(function frame(now) { … })(last)`), while about a hundred later files hadn't run yet. That worked only because nothing in that first frame touched them: a `const` from a later file would have thrown "cannot access before initialization". Now the loop is in its own file, the last one, and even the first frame is asked for with `requestAnimationFrame`, so it always runs after the whole script has loaded.
