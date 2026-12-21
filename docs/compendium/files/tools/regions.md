---
title: The fold regions tool
summary: Adds VS Code fold regions to the game's files: every top-level comment that starts a line opens a region named after it, so each file folds into its sections in the editor (and in the compendium's code view).
---
@@ ^
For each file: removes the existing `// #region` and `// #endregion` lines (so running it again rebuilds them cleanly), then walks the lines. The file's opening comment is left alone. Every later comment at the **start of a line** (`/* the grinder */`) closes the region before it and opens a new one named after it (trimmed of decorations and cut to 80 characters at a word). The last region is closed before any blank lines at the end. The file is only written if it changed.

VS Code (and many other editors) treat `// #region` and `// #endregion` as **fold markers**, so each section gets a fold arrow. The compendium uses the same markers to show the code in sections.
