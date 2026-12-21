---
title: Menu themes and fonts
summary: Version 3.239's Options › Display › Menu theme: pick a colour theme (or your own colours for the accent, panels, text and borders) and the fonts for titles and text. It's saved on the device, and works by changing a handful of CSS variables that the whole interface is styled with.
---
@@ ^
The themes themselves are in the data folder ([[data/2900-themes.js]]). **`THEME_FONTS`**: six font choices, each a title font (`d`, display) and a text font (`b`, body), given as **font stacks**: a list of fonts in order of preference, ending in a generic family (`monospace`, `serif`, `cursive`), so every device shows something close even without the first choice. Pixel uses the two web fonts the game ships (Silkscreen and VT323); the rest use fonts devices already have.

@@ themeGet
**`themeGet()`** and **`themeSave(T)`**: the chosen look, in `localStorage`, applied at once when saved.

@@ themeApply
**`themeApply()`**: the whole interface is coloured through **CSS custom properties** (variables such as `--panel`, `--text`, `--gold`, defined on the root element and used throughout the stylesheet). So a theme is just a set of values for those eight variables, written onto `document.documentElement.style`:

- The theme's colours, then any of your own on top. From **one** colour, its companions are **derived** with `pShade`: from your panel colour, a slightly different second panel colour and a much darker background; from your text colour, a muted one; from your border colour, a brighter highlight. Light themes shade the other way.
- **`color-scheme`**: light or dark, which also tells the browser how to draw its own form controls and scroll bars.
- The two fonts, as the variables `--f-display` and `--f-body`. With a non-pixel text font the base size is reduced a little, since pixel fonts need to be big to be readable and ordinary fonts don't.

It's applied as soon as the script loads, before anything is shown.

@@ lookOptions
**The Display tab** gets (`lookOptions`, which `drawOptions` calls): a grid of **swatches**, one per theme, each drawn in that theme's own colours; four **colour pickers** (`<input type="color">`, the browser's own picker) starting at the theme's values; the two font rows, each choice written in its own font; and Reset.

@@ "optOv.addEventListener("
**Choosing**: a theme clears your own colours (they were tweaks to the old theme); a font sets that font; Reset clears everything. The options are redrawn keeping the scroll position.

@@ "optOv.addEventListener('input', e => {"
**Colour pickers** apply **as you drag** (the `input` event fires continuously, unlike `change`).

The styles for the swatches, pickers and font buttons are added once.
