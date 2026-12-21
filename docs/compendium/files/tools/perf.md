---
title: The frame-time benchmark
summary: Times how long the game takes to update and draw one frame in six scenes (the world map, a street, the farm, a shop, a diner and the castle), in a real browser, to catch slowdowns.
---
@@ ^
**Usage**: `node tools/perf.js [file.html]`.

- It loads **Playwright** (from whichever of three places it's installed), a library that drives a real Chrome.
- The built game keeps all its code private inside one function, so a copy of the page is made with one line inserted just before the end of that function: `window.__ev = c => eval(c)`, a **door** for running code inside the game's scope from outside.
- The page is opened, a new game is started at 11 AM, and for each scene: go there, wait 0.6 s for it to settle, run 20 frames to warm up (so the browser's compiler has optimised the code), then time **200 frames** of `update(1/60)` and `render(1/60)`.
- The result is printed as JSON: milliseconds per frame for each scene, and the load time. For smooth 60 frames a second, a frame must take under **16.7 ms**.
