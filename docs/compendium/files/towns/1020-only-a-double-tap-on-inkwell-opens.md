---
title: Inkwell's double tap, and heroes' chosen names everywhere
summary: Two things. A double tap on Inkwell, the name-keeper, opens the book of names (a single tap just talks). And the trick that lets you rename the heroes: the story was written with their original names, so every piece of text is rewritten with the chosen names as it appears on screen, by watching the page with a MutationObserver.
---
@@ ^
### Double-tapping Inkwell

A `pointerdown` listener on the whole page, registered for the **capture** phase (the `true` at the end), so it sees taps before the game's own handlers. It acts only on a walk-in map with Inkwell present ([[towns/1010-inkwell-the-name-keeper-in-every-town.js]]), and only on taps inside the game canvas and not on a button or menu.

The tap's page position is converted to a map position: the fraction across the canvas × the canvas's pixel width, ÷ the zoom, + the camera offset. If it's within Inkwell's sprite (12 pixels either side, 20 above, 12 below), the tap is **taken** (`preventDefault` and `stopImmediatePropagation`, so you don't also walk there), and two taps within half a second open the book of names (`openNames`).

@@ "const nameDone = new WeakMap();"
### Heroes' chosen names everywhere

The story's text, written in hundreds of places across the code, uses the heroes' **original** names. Rather than change every line, the names are swapped as text reaches the screen.

**`nameSetup()`**: builds `nameMap` (original name → chosen name, only for renamed heroes) and one **regular expression** matching any of the originals as whole words (`\b(Vesh|Ilse)\b`; the `\b` word boundaries stop it changing parts of longer words). With no renames, `nameRe` is null and nothing runs.

@@ fixNode
**`fixNode(t)`**: rewrites one **text node** (the browser's object holding a run of text). It skips text inside anything marked `data-keepname` (such as the box where you type the new name), scripts and inputs. **`nameDone`** is a `WeakMap` from node to the text it last produced, so a node already fixed isn't processed again; being *weak*, it doesn't keep removed nodes alive in memory.

@@ fixTree
**`fixTree(n)`**: fixes every text node under an element, using a `TreeWalker` that visits only text nodes.

@@ "new MutationObserver(ms => {"
**The observer**: a `MutationObserver` on the whole page reports every change: new elements (`childList`) and changed text (`characterData`). Each one is fixed as it happens, before the browser paints, so the original names never flash on screen. (Text drawn on the canvas comes from `h.name`, which is already the chosen name.)

@@ refreshNames
**`refreshNames()`**: rebuild the names and fix the whole page. Called after names are changed (`applyNames`) and when a new game starts.
