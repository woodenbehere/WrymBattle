---
title: Running every live example
summary: Opens the compendium in a real Chrome and runs every live example the way a reader's phone would, with each of its input buttons; fails if one throws, shows nothing, runs out of time or draws an empty picture. It can also photograph each example and the compendium's own pages.
---
@@ ^
**Usage**: `node tools/try-check.js [--only=pattern] [--shots=dir] [--pages=dir]`, after `node tools/compendium.mjs`. It needs Playwright and Chrome, like [[tools/smoke.js]], and runs on every push.

@@ "const server ="
A tiny **web server** for the `compendium/` folder: the app fetches its data, and Web Workers made from blob addresses need a real web page, not a file opened from disk.

@@ "for (const [id, title] of list)"
For each example in `tries.json`, the page fetches its data and calls `runTry`, the same function the editor uses (in `compendium/try.js`, the app's own code, which this book doesn't cover; its opening comment describes it), once for each input. A playable example (one that offers moves with `tapGrid` or `buttons`) is also played up to three moves, taking a different one of the moves offered each time, and must answer every one without an error. For each picture the example drew, it counts the pixels that were drawn on. An error (with its line and the parts of the game that couldn't be loaded), a run that showed nothing, or an empty picture is a failure.

@@ "if (arg('shots'))"
**`--shots`**: a picture of each example as a reader sees it, after it has run.

@@ "if (arg('pages'))"
**`--pages`**: pictures of the compendium's own pages for the chapters that show how to use it: a file's three tabs, the hook chains, search, the Examples page, an example edited and compared with the game's (it changes Garrick's tunic to red and presses **Compare**), an example with a mistake in it, and an example on a phone. [[tools/compendium-shots.py]] then copies them in as `cc_*` screenshots.
