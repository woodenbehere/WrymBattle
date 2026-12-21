---
title: The rabbitry sign
summary: Version 3.144: walk up to the sign in the rabbitry to run it: how many breeders to keep, whether extras go to the larder, and buying a pair.
shots: map_rabbitry
---
@@ ^
**`rabSign()`**: a choice showing how many rabbits there are, the breeders kept, and (if sending is on) about how much Hare Haunch that makes a day. The options: keep 2 or 10 more or fewer breeders (between 2 and 66), switch sending on or off, buy a pair (or say why you can't), or Done.

Every choice except Done **calls `rabSign()` again** when it's finished, so the sign stays open with the updated numbers until you close it: a simple loop made from promises (each `askChoice` returns a promise, and `.then` decides what comes next). Buying records the expense in the homestead's books if they exist (`typeof finRec === 'function'`, [[homestead/1740-homestead-books.js]]) and refreshes the rabbits on screen.
