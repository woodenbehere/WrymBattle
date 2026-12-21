---
title: The web app manifest
summary: The manifest that lets the game be installed as an app: its names, description, start address, full-screen display, colours, and icons (including a maskable one for Android's shaped icons).
---
@@ ^
A **web app manifest** is a small JSON file the page links to. Browsers read it to offer **Install** (or **Add to Home Screen**) and to set up the installed app.

- **`name`** and **`short_name`**: the full name, and the short one used under the icon where space is tight.
- **`description`** and **`categories`**: for app stores and install dialogs.
- **`id`**, **`start_url`** and **`scope`**: the app's identity, where it opens, and which addresses belong to it. All `./`, relative to the manifest, so the game works wherever it's hosted (here, under the repository's GitHub Pages path).

@@ L8
- **`display`**: `fullscreen`, no browser bars and no status bar. **`display_override`** gives a fallback list, in order: full screen, then `standalone` (an app window with the system's status bar) on platforms that don't support full screen.
- **`orientation`**: any, so it turns with the device.
- **`background_color`** and **`theme_color`**: the near-black of the game, used for the splash screen while it loads and the window's title bar.

@@ L15
- **`icons`**: a 192 and a 512 pixel icon, and a **maskable** one. Android cuts icons into circles, squircles or rounded squares depending on the phone; a maskable icon keeps everything important inside a safe central circle and fills the rest with background, so whatever shape is cut out looks right.
