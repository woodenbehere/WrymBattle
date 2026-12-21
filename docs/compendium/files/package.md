---
title: package.json
summary: The project's npm settings: its name, the shortcut scripts for building, checking, linting, formatting, the smoke test and the benchmark, and the development tools it uses.
---
@@ ^
The game itself needs nothing installed: it's one HTML file. This file is only for **developing** it.

- **`private: true`**: never to be published to the npm registry.
- **`scripts`**: shortcuts run with `npm run <name>`: `build` and `build:dev` ([[tools/build.mjs]]), `check` (the build check and the linter, as on GitHub), `map` (the code map), `lint`, `format` (Prettier, which lays out the code consistently), `smoke` (the smoke test) and `perf` (the benchmark).
- **`devDependencies`**: the tools, with exact versions where it matters (a different esbuild could minify differently and make the build check fail): **esbuild** (minifying), **eslint** (checking), **prettier** (formatting), **playwright-core** (driving a browser for the smoke test and benchmark) and **acorn** (parsing JavaScript for the code map and compendium).
