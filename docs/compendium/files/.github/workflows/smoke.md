---
title: The GitHub check
summary: The automatic check that runs on GitHub every time code is pushed to main: it confirms index.html was built from the sources, that the code compendium is complete and up to date, that the linter finds nothing, that a browser can visit every map, street, inn, shop, minigame and battle without an error, and that every live example in the compendium still runs. Screenshots are kept for two weeks.
---
@@ ^
This is a **GitHub Actions workflow**: GitHub reads files in `.github/workflows/` and runs them on its own machines.

- **`on`**: on every push to `main`, or by hand from GitHub (`workflow_dispatch`).
- **`runs-on: ubuntu-latest`**: a fresh Linux machine each time, with a 35-minute limit.

@@ "steps:"
**The steps**, each of which must succeed:

1. **Check out** the repository and set up **Node 22**.
2. **Install the tools** at fixed versions, without writing them into `package.json` (`--no-save`).
3. **`build.mjs --check`**: `index.html` matches the sources. This catches anyone editing `index.html` by hand or forgetting to rebuild.
4. **`compendium.mjs --check`**: every file has an explanation and no explanation is out of date with its code. This is what keeps this compendium honest: if code changes and its explanation doesn't, the check fails.
5. **ESLint**: no undefined names or duplicate keys.
6. **The smoke test**: a browser visits everything in the game, failing on any error.
7. **The live examples** ([[tools/try-check.js]]): every example in this compendium is run in the browser with each of its inputs, failing if one breaks.
8. **The save check** ([[tools/save-check.js]]): old and damaged saves, errors while playing, and offline and slow connections.
9. **The play check** ([[tools/play-check.js]]): the story, the crafts, the side quests and every minigame, played to the end.
10. **Keep the screenshots** (even if something failed, `if: always()`, since that's exactly when you want to see them) as a downloadable artifact for 14 days.
