---
title: The stylesheet
summary: The game's whole stylesheet: a full-screen console frame that scales with the screen, colour variables that the menu themes change, pixel fonts, the battle view's overlays, the command and party windows, every menu sheet, portrait and landscape layouts, the title and opening screens, reduced-motion support, and the touch interface.
---
@@ ^
### The base

- **`box-sizing: border-box`** on everything, so an element's width includes its padding and border (the sensible way to size things, which CSS doesn't do by default).
- **Safe areas**: `env(safe-area-inset-top)` and friends are the parts of a phone's screen covered by the notch, rounded corners or the home bar; padding by them keeps everything visible.
- **`-webkit-tap-highlight-color: transparent`** removes the grey flash phones show on tapped elements, and **`touch-action: manipulation`** on buttons removes the delay browsers add to wait for a double-tap zoom.
- **`[hidden] { display: none !important }`**: the `hidden` attribute always wins, so a sheet's own `display: grid` can't make a hidden sheet show. It's written twice in the file; the second is redundant.

@@ "/* Layout: a full-screen console frame;"
### The colours and fonts

**`:root`** defines the **custom properties** everything else uses: background, panels, lines, text, muted and dim text, gold, the HP warning and critical colours, MP, healing, the limit gauge, and the two font stacks. The menu themes ([[ui/2910-the-look-of-the-menus.js]]) change these, and the whole interface follows. **`color-scheme: dark`** tells the browser to draw its own controls dark too. The page never scrolls (`overflow: hidden`): it's a game screen, not a document.

@@ "/* one full-screen frame:"
### The frame

**`.game`** is a **grid** of four rows: the title bar, the battle view (taking the rest, `minmax(0, 1fr)`), the command and party windows (**38% of the height**), and the credits.

It's also a **size container** (`container-type: size`), which lets everything inside be sized in **container units**: `cqh` is 1% of the frame's height, `cqw` 1% of its width. So fonts and gaps use `clamp(13px, 2.6cqh, 24px)` (2.6% of the height, but never smaller than 13 pixels or bigger than 24): the whole interface **scales with the screen**, like a console's picture, without any script.

- **The header**: the gold title with a hard pixel shadow, and the tool buttons in the display font, with the pressed state (`aria-pressed="true"`) styled from the same attribute screen readers use.
- **The stage**: the canvas drawn **crisply** (`image-rendering: pixelated`, so the browser scales the 256 × 144 picture up with hard pixel edges instead of blurring it), the screen-shake animation, the banner and status note (sized by the text-size settings, `--t-info` and `--t-msg`), the boss bars, the **mini map** (crisp too, bigger when enlarged), its buttons, and the classic **dialogue box**: a blue gradient with a white border and a blinking ▼ (an animation with `steps(2)`, which jumps between two states instead of fading, like old games).

@@ "/* info text sits on the side"
**Floating numbers**: damage, healing and other pop-ups, with a `popup` animation that springs up, overshoots slightly and fades. Info text is placed on the side of the screen away from the hero.

@@ "/* command + party windows:"
### The windows

**`.hud`**: two windows side by side, all their sizes in `em` of `--fs`, which is `min(3.15cqh, 2.2cqw)` (so it fits whichever way the screen is tighter) times the command text size. Each **panel** has the classic layered frame: a coloured border, then a dark inner line and a lighter one inside it, drawn with stacked `inset` box shadows (no extra elements needed).

- **Commands** (`.opt`): a pointer arrow before the focused one, the limit's Fury command glowing pink (`glowL`), disabled ones dimmed.
- **Party rows**: name, level, the HP (yellow at half, red at a quarter), MP, the **ATB gauge** (glowing gold when ready, `glow`) and the limit gauge, the status tags in their colours, a KO row dimmed.

@@ "/* portrait: battle full width on top"
### Other screen shapes

- **Portrait** (taller than wide): the battle view on top at full width, then the command window **over** the party window.
- **Portrait but roomy** (unfolded phones, tablets, at least 700 pixels wide): the windows side by side again.
- **Narrow** (under 480 pixels): the title hidden and the tool buttons smaller.
- **`prefers-reduced-motion: reduce`**: for players who've asked their device for less motion, the blinking, shaking, glowing and pop-up animations are switched off.

@@ "/* ---------- title screen ---------- */"
### Menus and full-screen screens

The **title screen** (the two dragons' canvas, the title in large gold letters with a layered shadow, the buttons), the **opening** (the book-like frame, the text lines fading in and out with their `in` and `out` classes, portrait and short-landscape layouts), and every **sheet**: the card in the middle of a dimmed screen, shop rows, chips, the classic party menu and hero screens (`.ffm`, `.ffs`, `.ffj`) with their grids folding to one column on narrow screens, the options rows, the journal, the diners' reports and charts.

The battle's **Manual/Auto and Wait/Active** pair (`#tbtl`) sits in a row at the top right, 50 pixels in from the edge so the pause button (`#tpause`, [[core/2240-a-pause-button-beside-the-magnifier.js]]) stays visible beside it (v3.262; before that the pair covered it).

**Bobby's Chess School** (`#tChess`, v3.286) sits under Continue. On a phone held sideways it runs the full width below the other two and drops its second line, so everything still fits.

@@ "/* v3.144.2: homestead buttons stack"
On narrow screens the homestead's buttons stack in a column.

@@ "/* ---------- touch-optimized interface ---------- */"
### The touch view

**`body.touchui`**: the header, credits and windows are hidden, and the stage is **fixed** to the whole screen (its size and place set by the script through `--sl`, `--st` and `--sw`). A black layer behind it fills the edges. With `tsub` (a sub-menu open) the command window comes back as a panel over the left side. Then the **joystick** (a ring and a knob), the **action ring** (each choice a pill-shaped button popping out with `tpop`, the hub in the middle, system choices in a different colour, the limit choice glowing), the hint text, the result card over the whole screen, and the magnifier and quest tracker positions.

The chess pages and the board are styled here too: `#chOv.home` is the board on the title screen, `.chcrown` the promotion question, `.chday`, `.chtros` and `.chlooks` the practice, the trophies and the boards to choose from, and `#chCard` the card that says you've won one.
