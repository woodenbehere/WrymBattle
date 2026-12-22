---
title: Screenshots into the compendium
summary: Copies the smoke test's screenshots into the compendium as small WebP pictures, keeps their captions, and cuts the close-ups listed in shots.json out of them.
---
@@ ^
**Usage**: `node tools/smoke.js --out=/tmp/smk`, `node tools/try-check.js --pages=/tmp/smk`, then `python3 tools/compendium-shots.py /tmp/smk`. Every release refreshes the pictures this way, so they always show the current game.

@@ "for f in sorted(os.listdir(src)):"
Each PNG becomes a WebP of at most 960 pixels wide (enlarged or shrunk with hard pixel edges), named after the stop (`+` becomes `_`). A new picture gets a caption made from its name; existing captions and file links are kept.

@@ "for name, m in meta.items():"
**Close-ups.** An entry with `crop` names the screenshot it's cut from and a box in that screenshot's 960 × 640 pixels; the box is cut out and enlarged `zoom` times with hard edges, so a sprite, a tile or a piece of furniture can be seen pixel by pixel. If its screenshot isn't in the folder, the old close-up is kept.
