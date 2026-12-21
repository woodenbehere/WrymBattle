---
title: The linter settings
summary: Settings for ESLint, which checks the game's sources for mistakes such as undefined names and duplicate keys. Because every file shares one scope, every top-level name from any file counts as defined everywhere.
---
@@ ^
A **linter** reads code without running it and reports likely mistakes. It's run on every push (see [[.github/workflows/smoke.yml]]).

- **Globals**: the browser's own names (`window`, `document`, `localStorage`…, from `tools/browser-globals.json`) as read-only, and **every top-level name in the game** (`tools/globals.json`, written by [[tools/codemap.mjs]]) as writable. Without this, ESLint would see each file alone and report almost every name as undefined, since most are defined in other files.
- **Files**: `src/js/**/*.js`, as ordinary scripts (not modules), with the latest JavaScript.
- **Rules**, chosen to catch real bugs rather than style:
  - `no-undef`: a name used but defined nowhere (usually a typo).
  - `no-dupe-keys`, `no-dupe-else-if`, `no-duplicate-case`: the same key or condition twice, where the second silently wins or never runs.
  - `no-self-assign` (`x = x`), `no-unsafe-negation` (`!a in b`), `use-isnan` (comparing with `NaN`, which never equals anything), `valid-typeof` (a misspelt type name), `no-compare-neg-zero`.
  - `no-unreachable` and `no-cond-assign` (an `=` in a condition, unless in brackets) as warnings.
  - Sparse arrays and constant conditions are allowed: the game uses both on purpose (`while (true)` loops, `[, value]` to skip a match).
