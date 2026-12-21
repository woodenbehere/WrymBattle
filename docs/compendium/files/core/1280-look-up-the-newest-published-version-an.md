---
title: Check for the newest version
summary: Options › About can look up the newest published version and what changed, without installing it.
---
Version 3.72 added a Check button in Options › About: it fetches the published game and compares versions, so you can see what an update would bring before tapping the version button to install it.

@@ ^
**Comparing versions.** `vNum('v3.254.2')` gives `[3, 254, 2]`. `vNewer(a, b)` compares the first three numbers in turn, so 3.255 is newer than 3.254.2 (missing numbers count as 0).

@@ latestTxt
**`latestTxt()`**: the About row's text: an error if the server couldn't be reached; the installed version and a prompt to check; "You're up to date"; or the latest version with the number of updates waiting and up to six of their descriptions, and how to install.

@@ checkLatest
**`checkLatest()`** fetches `index.html` fresh (a timestamp in the address and `cache: 'no-store'` get past every cache), and reads:

- the **latest version**, from the version button in the HTML;
- **what changed**, by finding the change log between its `/*CHANGELOG*/` markers, parsing it and keeping the entries newer than what's installed.

Since v3.254 the built script is minified, which strips those markers, so the build ([[tools/build.mjs]]) also writes the change log into the page as plain JSON, in `<script type="application/json" id="changelog">`. `checkLatest` reads that block (falling back to the old markers for pages built before it), so the list of what's new comes through again.

@@ redrawAbout
`redrawAbout()` updates the About row while Options is open (the text, and the button showing "Checking…"). A click on the Check button starts a check, unless one is already running.
