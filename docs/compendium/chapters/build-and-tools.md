---
title: Building, checking and releasing
summary: The tools that turn src/ into index.html, map the code, test every scene and keep this compendium current.
---
You never edit `index.html` directly. It's built from `src/` by a small Node script, and every release goes through the same few checks.

## The tools

| Command | What it does |
|---|---|
| `node tools/build.mjs` | Joins every `src/js` file in number order, minifies the whitespace (names are kept, so the browser console can still reach every function) and writes `index.html`. `--dev` writes it unminified; `--check` fails if `index.html` doesn't match `src/`. |
| `node tools/codemap.mjs` | Writes `CODEMAP.md` (every file, every hook chain, every layer) and `tools/globals.json`, the list of every top-level name, which the linter needs because files share one scope. |
| `npx eslint src/js` | The linter. It catches names used but never defined, duplicate keys and similar slips. |
| `node tools/save-check.js` | Checks that progress can't be lost: saves made by old versions, damaged saves, errors while playing, and offline and slow connections. |
| `node tools/play-check.js` | Plays the game: the story from the title to the last dragon, the crafts, the side quests, every recipe, shop and minigame. It walks, talks and presses Use like a player, with the clock sped up, and fails if anything can't be reached, finished or paid out. |
| `node tools/smoke.js` | The smoke test. It opens the built game in a real Chrome, visits every map, street, inn, shop, mini-game and a battle against every kind of monster, and reports page errors, console errors and blank screens. It takes a screenshot at every stop; those screenshots are the pictures in this compendium. |
| `node tools/perf.js` | Measures how long frames take to draw in different scenes. |
| `python3 tools/changelog.py vX "summary"` | Adds a release to the change log shown in the game, then rebuilds. |
| `node tools/compendium.mjs` | Rebuilds this compendium from `src/` and `docs/compendium/`. `--check` fails if it's out of date or if any explanation's code has changed since it was written. |
| `node tools/try-check.js` | Runs every **live example** in this compendium in a real Chrome, with each of its inputs, and fails if one throws an error, shows nothing, runs out of time or draws an empty picture. `--pages=DIR` also photographs the compendium's own pages for the chapters that show how to use it. |
| `python3 tools/compendium-shots.py DIR` | Copies the smoke test's screenshots (and the compendium page photographs) into the compendium, and cuts the **close-ups** listed in `shots.json` out of them, enlarged with hard pixel edges. |

## Releasing a version

1. Raise the version in `sw.js` (`ember-wyrm-vX`) and on the version button in `src/index.template.html`.
2. Add a section to `CHANGELOG.md`, and run `tools/changelog.py`, which also rebuilds `index.html`.
3. Run `codemap.mjs`, the linter and `build.mjs --check`.
4. **Update the compendium**: run `node tools/compendium.mjs --status` to see which explanations need review, update them in `docs/compendium/files/`, mark them reviewed with `--accept=<file>`, write explanations for any new file, and rebuild with `node tools/compendium.mjs`.
5. Run the smoke test, then `node tools/try-check.js --pages=` into the same folder, and `tools/compendium-shots.py` on it, so every screenshot and close-up is of this version; rebuild the compendium.
6. Commit and push. GitHub runs the same checks again (`.github/workflows/smoke.yml`): the build check, the compendium check, the linter, the full smoke test, every live example, the save check and the play check.

## How the game updates on players' phones

`sw.js` is a **service worker**: a small script the browser keeps running in the background. It saves the game's files the first time you play, so the game works offline. Its cache is named after the version (`ember-wyrm-v3.255`), so a new version gets a fresh cache and the old one is deleted (the fonts have a cache of their own that stays). If the connection stalls, the saved copy opens after three seconds. The version button at the bottom of the game checks for a newer release, and tapping it twice forces the update.

## Where this compendium's text lives

!shot cc_examples | The Examples page. Every example on it is run by tools/try-check.js before each release, with each of its inputs, and the release stops if one breaks

- `docs/compendium/book.json`: the parts of the book and the folders in each.
- `docs/compendium/chapters/*.md`: the concept chapters, like this one.
- `docs/compendium/folders/*.md`: the introduction to each folder.
- `docs/compendium/files/<path>.md`: the explanation of one file, in blocks that each start with an *anchor* such as `@@ pkEval5` (from where `pkEval5` is defined) or `@@ "BUMP_EXTRA.add"` (from the first line containing that text). Anchors follow the code when lines move, and each block remembers a fingerprint of the code it explains, which is how a change is spotted.
- `docs/compendium/issues.md`: the optimizations and corrections found while reading.
- `docs/compendium/shots.json`: every screenshot's caption, the files it belongs with, and for a close-up, which screenshot it's cut from. A chapter places a screenshot in its text with a line `!shot name | caption`.

### Live examples

A chapter holds a live example as a fenced block marked `try`:

```
id: exp-curve
title: How much experience each level needs
kind: rules
show: EXP_NEXT_PTS, EXP_TOTAL, EXP_MUL, expAt
ideas: Make the game easier: set `EXP_MUL` to `2`
---
chart(…)
```

- **`show`** names the game's own declarations to put in the editor. Their text is copied from `src/js` on every build, so an example can never drift from the game; `SND.build` means `build` inside the `SND` module, `MON_ART.slime` one design in a table, and `openParty@0670` the replacement written in file 0670.
- Everything else the example needs is found by [[tools/tries.mjs]]: starting from the names the shown code and the try-it code use, it follows each name to its declaration and on to the names *that* uses, and brings along the short statements that fill in the tables it loads (like the grey palettes added to every sprite). Values are loaded one by one inside `try`, so one that needs the real page is skipped instead of stopping the example. `cut:`, `bare:` and `stub:` trim what's loaded when a name would drag in half the game.
- **`inputs`** become buttons; the chosen one is the variable `input`. **`ideas`** are the *Things to try*.
- **`play: yes`** makes an example playable. Its code calls `tapGrid({ x0, y0, cell, cols, rows }, moves)` after drawing a picture, listing each move as `[from cell, to cell, the move]`; tapping a from cell and then a to cell adds the move to `state.moves` and runs the example again with it. `buttons([[label, move], …])` offers moves as buttons instead. The example keeps its game in `state` (saved with the reader's edits), and sets `state.back` to how many entries **Take back** removes.
- A shown function that later files wrap must be marked `hooked: name`, and the text around the example must say what the wrappers add, so no one mistakes the part for the whole.

The build fails if a shown name no longer exists or an example would need too much of the game, and [[tools/try-check.js]] runs every example before each release, so the examples are checked as strictly as the explanations.
