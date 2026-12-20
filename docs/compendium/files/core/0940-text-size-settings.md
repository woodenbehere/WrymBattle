---
title: Text size settings
summary: Five separate text sizes (menus, battle info, speech, messages, menu screens), each Small to Extra Large, applied through CSS variables and remembered.
---
Version 3.36 let players size the game's text in five groups independently, which matters on a small phone.

@@ ^
**`TXT_KEYS`** are the five groups and **`TXT_SIZES`** the sizes (85%, 100%, 125%, 150%, shown as S, M, L, XL). **`TXT_INFO`** names and describes each group for the Options screen: battle and command menus; battle info; speech; messages; menu screens.

`TXT` holds the chosen size for each, loaded from `localStorage` (`ew-text`).

@@ applyText
**`applyText()`**: any size that isn't one of the allowed values (say, from an old save) is reset to 100%. Each size is set as a CSS variable on the page (`--t-cmd`, `--t-dlg`…); the stylesheet multiplies font sizes by these variables, so changing one number resizes a whole group of text at once. The sizes are saved, and the touch interface's action ring is resynced if it's showing a hero's commands (its buttons are sized from the text).
