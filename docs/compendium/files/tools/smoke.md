---
title: The smoke test
summary: The full-game test run on every push: in a real browser, it visits every map, interior, street scene, inn and shop, starts every minigame and a spread of battles, taps every special tile in every map, and reports page errors, console errors and blank screens, with a screenshot of each stop and a one-page gallery.
---
@@ ^
A **smoke test** checks that nothing is on fire: not that every rule is right, but that every part of the game **opens and draws without crashing**. With hundreds of files changing each other's functions, a change in one place can easily break another; this catches that before players do.

**Usage**: `node tools/smoke.js [--only=pattern] [--out=dir]`. It needs **Playwright** and Chrome, and exits with 1 if anything fails.

@@ "/* the game lives inside one closure;"
**Reaching inside**: as in the benchmark ([[tools/perf.js]]), a copy of the page is made with `window.__ev = c => eval(c)` added inside the game's private scope, so the test can run code in it. The output folder's old screenshots are cleared.

@@ "/* a fresh, mid-game save:"
**`SETUP`**: a fresh game in a mid-game state (the first dragon beaten, the farm met, 10 AM, 5,000 gold), and a timer that keeps it from pausing.

@@ "/* how blank is the game canvas?"
**`PROBE`**: how **blank** the canvas is: it samples a 24 × 24 grid of pixels and counts the distinct colours (each reduced to 5 bits per channel, so tiny differences don't count). Fewer than six colours means a black or blank screen, which usually means a scene failed to draw even if no error was reported.

@@ "const checks=[];"
**The stops** are built **from the game's own tables**, so new content is tested automatically: every map (except the thieves' guild rooms, which need setup), every street scene, every town's inn, battles against **every everyday foe** in groups of three plus each dragon, every minigame (chess, volleyball, poker, archery, daggers, fishing and a fish fight, the sugar mill, the coffee grove, the roastery, the coffee bar, 3D chess, the chess review and school, the songwriter), the menus, and night scenes. Some scenes are allowed to be dark (`blankOk`: the mines, the farm at night).

Chess has a stop for each of its pages, including the chess table, practice, the trophies, your own mistakes, the promotion question, the board from Black's side, and Grandpa Amos (v3.288).

@@ "const list=ONLY?"
**Each stop**: a fresh page if needed, run its code, wait for it to settle, then collect: anything it **threw**, **page errors** and **console errors** (ignoring missing icons and network messages, which aren't the game's fault), problems the game caught and **logged quietly** to its own error log (any of them fails the stop, since v3.272), and the blank-screen probe. A screenshot is saved either way.

@@ "/* use every special tile in every map"
**Tapping everything**: for every map, it walks every tile and, for each **kind** of special tile once (and every door), stands the hero beside it and calls `interact`, as if the player walked into it, then closes whatever opened and goes back. Nothing may throw or log an error. This checks thousands of shop counters, signs, beds and fixtures in seconds.

**Can it be reached?** (v3.271) While it's there, it checks that anything solid which answers (opens a sheet or starts someone talking) also counts as usable (`canUse`), so the Use button can find it. A thing with a full set of answers that no button reaches would otherwise pass every other test.

**Can it be walked to?** (v3.272) From where you enter, it spreads out over every walkable tile, and each person, usable thing and way out must be next to one of them. A big piece of furniture counts if any part of it is reached. In towns, which are played at street level, everyone and everything on the map must appear in one of the streets instead.

@@ "const bad=res.filter(r=>!r.ok);"
**The report**: `report.json` with every result, a one-page **gallery** (`index.html`) of every screenshot (failed ones outlined in red), the pass count, the warnings, and the list of failures. The compendium's screenshots come from these pictures.
