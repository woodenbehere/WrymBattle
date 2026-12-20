---
title: Hooks
summary: How later files change a function an earlier file defined, with every change named and listed.
---
This file defines `hook()`, the way the rest of the game changes a function that already exists. The chapter [[hooks-and-layers|Hooks and layers]] explains the idea; this page walks through the code.

@@ ^
The comment at the top explains the pattern in the game author's own words. `HOOKS` records, for each function, the label of every change in the order it was added.

@@ HOOK_REF
**`HOOK_REF`: how to reach each function by name.** Every file shares one scope, so a function like `castleUpdate` is just a variable. `hook` is given the name as a string (`'castleUpdate'`), and JavaScript has no way to turn that string back into the variable. So this table lists, for each of the 182 functions that are hooked anywhere, two small arrow functions:

- `() => castleUpdate` reads the current version;
- `v => (castleUpdate = v)` replaces it.

The table is sorted A to Z. Adding a hook to a function that isn't listed here fails at once with a message saying to add it.

@@ hook
**`hook(name, label, make)`** looks up the name in `HOOK_REF` (or throws), reads the current function with `r[0]()`, passes it to `make`, and puts whatever `make` returns in its place with `r[1](…)`. Then it adds `label` to that function's list in `HOOKS`.

`make` is usually written `old => function (...) { … old.apply(this, arguments) … }`: a function that receives the old version and returns the new one. `old.apply(this, arguments)` calls the old version with exactly the arguments the new one got.

@@ hooks
**`hooks(name)`**, for debugging: with a name, it returns that function's change labels in the order they were added (`hooks('castleUpdate')`); with no name, it returns how many changes each function has. It's put on `window` so it can be typed into the browser's console.
