---
title: CHANGELOG: the in-game change log
summary: Every release, newest first, with its version, time and a one-line description, shown in the game.
---
A data file: plain values only, moved out of the code that uses it so that code reads on its own. The **Connections** tab lists every file that uses it.

@@ ^
**`CHANGELOG`** is the list of releases the game shows when you tap its version button: each entry has a version (`v`), a timestamp (`t`) and a description (`d`), newest first. `tools/changelog.py` adds an entry; the `/*CHANGELOG*/` markers around the list let it find the spot, and `// prettier-ignore` keeps the formatter from reflowing it to one field per line.
