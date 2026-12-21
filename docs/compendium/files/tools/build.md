---
title: The build tool
summary: Builds the game's single index.html from its sources: the page template, the stylesheet, and the 331 script files in number order. It can also write an unminified version for debugging, or check that index.html is up to date (which the GitHub check does on every push).
---
@@ ^
**How the game is put together.** The game is written as hundreds of small files, one per feature or change, but it runs as **one page**: `index.html`, with the stylesheet and the whole script inside it. That makes it a single file to download and cache (see [[sw.js]]). This tool does the joining.

- **Usage**: `node tools/build.mjs` writes `index.html`; `--dev` writes it without minifying; `--check` only checks it; `--out=FILE` writes somewhere else.

@@ "export function jsFiles()"
**`jsFiles()`**: every file under `src/js` named `NNNN-something.js`, from every folder, **sorted by its number** (`parseInt` of the file name reads the leading digits and stops at the dash). The folders only organise the files for people; the order comes entirely from the numbers, which is why each feature folder's files interleave. Two files with the **same number** would make the order ambiguous, so that's an error.

@@ "export function sources()"
**`logJson()`** finds the change-log data file (`data/…-changelog.js`), takes the list between its `/*CHANGELOG*/` markers and returns it as compact JSON, with `<` escaped as `\u003c` so no text in it can close the `<script>` tag it goes into.

**`sources()`**: the template (with the change log put in place of `/*@@LOG@@*/`), the stylesheet, and all the script files **joined end to end** into one script. Because the joined script runs as one (inside one function, below), every file shares one scope: a `const` in file 0100 is visible in file 3000. That's what lets later files wrap earlier functions with `hook`.

@@ "async function minify(js)"
**`minify(js)`**: uses **esbuild** (found in any of three places, or skipped with a warning). It wraps the script in `(() => { … })()` (an **immediately invoked function**, which gives the whole game one private scope instead of putting everything on the page's global object), and minifies **whitespace and syntax only**: names are kept, so the browser's console and the smoke test can still reach the game's functions by name. Then the wrapper is taken back off, since the template adds its own.

@@ "async function main()"
**`main()`**: puts the CSS and the script into the template at its two markers (`/*@@CSS@@*/` and `/*@@JS@@*/`). The replacements are given as **functions** (`() => S.css`), because a replacement string would treat `$&` and similar sequences in the code as special patterns, and the code contains plenty of `$`.

- **`--check`**: builds in memory and compares with the `index.html` on disk, accepting either the minified or the unminified form. If it differs, someone edited the sources without rebuilding (or edited `index.html` by hand, which the project rules forbid), and the check fails.

@@ "if(process.argv[1]&&"
**Run only when called directly**: the file also **exports** `jsFiles` and `sources` for the other tools (the code map, the compendium) to import, so `main()` only runs when this is the script being run, not when it's imported.
