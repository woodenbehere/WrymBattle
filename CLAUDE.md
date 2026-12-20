# Drakes of Dusk and Dawn — working notes

The game's source is `src/` (see CODEMAP.md). `index.html` is built from it; never edit it by hand.

## Releasing a change

1. Bump `ember-wyrm-vX` in `sw.js` and the `>vX</button>` in `src/index.template.html`.
2. Add a section to `CHANGELOG.md`; run `python3 tools/changelog.py vX "summary"` (rebuilds index.html).
3. `node tools/codemap.mjs`, `npx eslint src/js`, `node tools/build.mjs --check`.
4. **Update the Code Compendium** (`compendium/`, explanations in `docs/compendium/`). It must match every change:
   - `node tools/compendium.mjs --status` lists files with no explanation and explanations whose code changed.
   - Rewrite the affected blocks in `docs/compendium/files/<path>.md`, then `node tools/compendium.mjs --accept=<path>`.
   - New files get a new explanation file; new optimizations or bugs found go in `docs/compendium/issues.md`.
   - `node tools/compendium.mjs` to rebuild; `--check` must pass (CI runs it).
   - New screenshots: `node tools/smoke.js --out=/tmp/smk` then `python3 tools/compendium-shots.py /tmp/smk`.
5. `node tools/smoke.js --out=/tmp/smk` (all checks must pass).
6. Commit and push; CI runs the build check, the compendium check, lint and the smoke test.
