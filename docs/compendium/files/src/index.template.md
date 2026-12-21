---
title: The page template
summary: The HTML page the game is built into: its head (viewport, app and icon settings, the manifest, the pixel fonts), the game screen (header buttons, the canvas, overlays and the command and party panels, the footer), every built-in menu sheet (help, shop, party, choices, fish book, guild, renaming, options, auto battle), the two places the build inserts the stylesheet and script, and the service worker's registration.
---
@@ ^
### The head

- **`<meta charset>`** and **`viewport`**: the page is laid out at the device's width, not zoomed out; `viewport-fit=cover` lets it fill the screen around a phone's notch (the stylesheet then keeps controls inside the safe area).
- **Title and description**, and **`theme-color`**, the colour browsers tint their bars with.
- **Apple and mobile app tags**: on iPhones, these make the game open full screen when added to the home screen, with a see-through status bar and its own name.
- **The manifest** ([[manifest.webmanifest]]) and the **icons**.
- **The fonts**: **`preconnect`** to Google's font servers starts the connection early, before the font stylesheet is even read, saving a round trip; then the two pixel fonts, **Silkscreen** (titles) and **VT323** (text). `display=swap` shows text in a fallback font at once and swaps when the font arrives, instead of showing nothing.

@@ "/*@@CSS@@*/"
**`/*@@CSS@@*/`**: the build tool ([[tools/build.mjs]]) puts the whole stylesheet ([[src/styles.css]]) here, inside the `<style>` element.

@@ "<main class="
### The game screen

- **The header**: the game's name and the classic-view tools: switch to the touch view, help, auto battle, full screen, and the Wait / Active switch (a `group` of two buttons with `aria-pressed`).
- **The stage**: the game's **canvas** (with a text description for screen readers, `role="img"`), the boss's health bars, a banner and a **status note** (`role="status"` makes screen readers read out its changes), the floating damage numbers, the **mini map** canvas, the **dialogue box** with its ▼ arrow, and the battle-result card.
- **The HUD**: the command panel (`aria-live="polite"`, so new commands are announced without interrupting) and the party panel.
- **The footer**: the version button (tap twice to update), an email link and the Venmo donate link, each an icon drawn in SVG.

@@ "helpOv"
### The menu sheets

Each is a **dialog** (`role="dialog"`, `aria-modal="true"` and a label, so assistive technology treats it as a window that has to be dealt with), hidden until opened:

- **How to play**: the rules and controls in paragraphs (including the **Use** and **Jump** buttons that replaced walking into people), with a button to start a new game.
- **Shop**: title, gold, tabs, the list, a message, Leave.
- **Party**: tabs per hero, field actions, stats and equipment side by side, the gear choice, Optimize ([[ui/0260-party-screen.js]]).
- **Choice**: a question and buttons, used by `askChoice` all through the game.
- **Fish Book**, the **Adventurers' Guild** (quests), the **Inkwell** (renaming heroes), **Options** ([[ui/0960-the-options-menu.js]]) and **Auto battle** (strategy, who's on auto and their habits, and spreading attack spells).

The many other sheets (the journal, diners, saves, the party menu…) are made by the script itself, since they were added later.

@@ "/*@@JS@@*/"
### The script

**`/*@@JS@@*/`**: the build puts the joined game script here, inside `(() => { … })()`. Running the whole game inside one **immediately invoked function** keeps its thousands of names private to it, rather than on the page's global object.

**The change log as data**: `<script type="application/json" id="changelog">` holds the change log as plain JSON (filled in by the build's `logJson`, [[tools/build.mjs]]). A script of that type isn't run; it's just text the page can read. Minifying the game script strips comments, so this is how the version check ([[core/1280-look-up-the-newest-published-version-an.js]]) reads what's new from the published page.

@@ "if('serviceWorker' in navigator)"
**Registering the service worker** ([[sw.js]]): only if the browser supports them, and only after the page has finished loading (`load`), so installing it doesn't compete with the game starting. Errors are ignored: the game works without it, just not offline.
