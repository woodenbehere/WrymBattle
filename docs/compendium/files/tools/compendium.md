---
title: The compendium builder
summary: The tool that builds this compendium: it reads every file of the game and project, works out what each file defines, hooks and uses, joins in the hand-written explanations, chapters, folder introductions and screenshots, finds automatic optimization suggestions, builds the search index, and writes the data the companion app shows. It also keeps every explanation honest by fingerprinting the code it was written against.
---
@@ ^
**What it reads and writes** is described in its opening comment: the game's code, the other project files, and the hand-written parts in `docs/compendium/` (the book's structure, chapters, folder introductions, an explanation per file, the hand-found issues, the screenshot list and the review fingerprints); and it writes `compendium/data/`, everything the app shows. Its output contains **no timestamps**, so it only changes when the sources do, which is what lets `--check` compare it.

**Explanation files** (like this one) start with a title, summary and screenshots, then blocks, each starting with an **anchor**: `^` (the top), a function's name, `name / text` (the first line after that function's start containing the text), `"text"` (the first line in the file containing it), or `L123`. Anchors **follow the code** when lines move, since they're found again every build.

Any chapter or explanation can also hold a **live example** (a fenced `try` block, built by [[tools/tries.mjs]]) and a **screenshot in the text**, a line of its own reading `!shot name | caption`.

@@ "const need = name =>"
**`need(name)`**: loads a package from the project or a shared tools folder, with a clear message if it's missing. It needs **acorn** (to parse the code) and **marked** (to turn the explanations' Markdown into HTML).

@@ "const sha = s =>"
**`sha(s)`**: a short **fingerprint** of some text (the first 10 hex digits of its SHA-1 hash). Any change to the text, even one character, gives a completely different fingerprint. **`lineOf`** turns a position in the text into a line number. **`fileId`**: a file's id in the app (its path, without `src/js/` and its extension).

@@ "/* ---------- 1. the game's files ---------- */"
### 1. The files

The version (read from the service worker), every game file in build order, and the **project files** with a title each (the page, stylesheet, service worker, manifest, type declarations, tools, linter settings, package and GitHub check).

**Orphans**: an explanation whose code file has been renamed or removed would otherwise silently disappear, so any explanation without a matching file is reported as a problem.

@@ "/* ---------- 2. what each file defines, hooks and uses ---------- */"
### 2. What each file defines, hooks and uses

Every JavaScript file is parsed into a syntax tree, and the tree walked (as in [[tools/codemap.mjs]]):

- **Definitions** (`DEFS`): every top-level function and variable, and what kind of value each is (`valueKind`: function, object, array, number…), with where it starts and ends. In the shared scope the **first** definition wins, so the first one found is kept. Functions and `var`s inside top-level blocks count too.
- **Hooks** (`HOOKS`) and **layers** (`LAYERS`): every `hook(...)` and `layer(...)` call, in load order, and the older `{ const keep = fn; fn = function () { … } }` pattern.
- **Regions**: the `// #region` lines, for showing the code in sections.
- **Uses** (`USEDBY`): every name a file reads that **another** file defines, so each file's page can show what it depends on and what depends on it.

@@ "/* ---------- 3. the hand-written explanations ---------- */"
### 3. The explanations

- **`SYMLINK`** and **`md`**: Markdown to HTML, with double-bracketed names turned into links: to a chapter, a folder, a file, or a function (to its definition). Links that lead nowhere are reported.
- Before the Markdown is converted, `md` takes out each **live example**: `indexGame` (run once, over the whole game) and `buildTry` from [[tools/tries.mjs]] turn the block into the editor's code and the game code that runs beside it, kept in `TRIES` by id; the page gets a placeholder (`<div class="try" data-try="…">`) that the app fills in. A repeated id or anything `buildTry` reports is a problem. Each example is **fingerprinted** like an explanation block: the fingerprint of the game code it shows (without the `// From file, line N` headings) is kept in `review.json` (as `try::id`), and when that code changes the example is listed as stale until its text and ideas have been re-read and it's accepted (`--accept=try:<id>`, or the chapter's name). Fingerprints of examples that no longer exist are forgotten after the chapters are built. Then each `!shot` line becomes a figure, its caption taken from the line or from `shots.json` (`SHOT_META`); a screenshot that doesn't exist is a problem.
- **`frontmatter`**: reads the title, summary and screenshots at the top.

@@ "for (const F of FILES) {"
For each file with an explanation, the blocks are split out at the `@@` lines and each anchor found (an anchor that can't be found is a **problem**). Sorted by line, each block covers its code **up to the next block**. Then the key idea:

**Fingerprints.** Each block's code (trailing spaces trimmed) is fingerprinted and compared with the fingerprint saved in `review.json` when the explanation was last written or **accepted**. If the code has changed since, the block is **stale**: marked "needs review" in the app, listed by `--status`, and failing `--check`, so the GitHub check won't pass until someone re-reads the explanation, fixes it, and accepts it with `--accept=<file>`. A new block is accepted against today's code automatically. This is how the compendium is kept matching every change to the game.

The coverage (how much of the file the blocks cover) is worked out too.

@@ "const liveKeys = new Set();"
Fingerprints of blocks that no longer exist are forgotten.

@@ "/* ---------- 4. chapters, folders, issues, screenshots ---------- */"
### 4. Chapters, folders, issues, screenshots

The concept chapters, the folder introductions and the screenshots (`shotsFor` finds the pictures for a file, from its own list and the screenshot list).

@@ "const AUTO = [];"
**Automatic suggestions**, found by looking at the code itself:

- **Very long functions** (150 lines or more), longest first.
- **Functions changed by six or more later files**, whose real behaviour is spread over many places.
- **Background timers**: every `setInterval`.
- **Functions nothing calls**: defined, but never used by another file, never hooked, and whose name appears only once in its own file.

@@ "const issuesSrc ="
**Hand-found issues** come from `issues.md`, one per `## [priority] [category] Title` heading, with the files they mention as references.

@@ "/* ---------- 5. write the data ---------- */"
### 5. The data

- **`book.json`**: the parts of the book, with each folder's and chapter's title, summary and counts, and the totals (files, lines, how much is explained).
- **One JSON file per code file**: its title, summary, explanation blocks, symbols, hooks, regions, uses and screenshots, and **its code as plain text** (`code/…txt`), which the app shows with line numbers like an editor.
- **`symbols.json`** (where every name is defined and how often it's hooked), **`hooks.json`** (every chain and layer), **`issues.json`**, **`status.json`** and **`shots.json`**.
- **`try/<id>.json`** for each live example, with the page it's on (`tryRoute`) and a fingerprint of its code (`hash`), which the app compares with a reader's saved edit to say when the game's code has changed under it; and **`tries.json`**, the list for the Examples page.

@@ "const strip = h =>"
**The search index**: chapters, folders, files, **every explanation block** (so you can search the explanations' words, not just names), hooks, layers, every defined name, and every issue, each with a short text to search and the address to go to. The HTML is stripped to plain words first.

@@ "if (STATUS) {"
**`--status`**: how much is explained, files with no explanation, and stale blocks. Problems and unknown links are always printed.

@@ "if (CHECK) {"
**`--check`**: compares every file it would write with what's in `compendium/data/` (anything different is out of date, anything extra left over), and fails if anything is out of date, stale or a problem.

@@ "fs.rmSync(OUT,"
**Otherwise it writes**: the data folder fresh, the updated fingerprints, and the companion app's service worker's **cache name** (`BUILD`), made from the game's version and a fingerprint of all the data and of the app's own page, code and stylesheet (so a change to the app alone also reaches installed copies). Exactly as with the game's own service worker, changing that name is what makes the installed app fetch the new data.
