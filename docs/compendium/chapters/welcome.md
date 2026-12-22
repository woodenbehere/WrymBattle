---
title: Welcome to the compendium
summary: What this book is, how it's organised, and the quickest ways to find your way around.
shots: map_farm
---
This compendium is a companion to **Drakes of Dusk and Dawn**. It holds every line of the game's code and explains what that code does, from the five heroes' first battle against the Ember Dragon to Bobby's poker nights at the homestead.

It's built from the game's own source files every time the game is released, so the code you read here is always the code that's running. When a file changes, any explanation written for the old version is flagged **needs review** until it has been re-read and updated.

## How the book is organised

The book follows the game, not the folders on disk, though the two mostly line up:

| Part | What's in it |
|---|---|
| 📖 **Start here** | What the game is, how the code is laid out, how it's built, and a short primer on the JavaScript the game uses. |
| 🧱 **Foundations** | The shared game state `S`, the main loop, drawing to the screen, saving, and the *hook* system later features use to change earlier ones. |
| 🎨 **Graphics** | Every picture in the game is drawn by code: palettes, pixel sprites, the hand-drawn heroes and monsters, maps, the isometric rooms, light, weather and seasons. |
| 🎵 **Music & sound** | A home-made 16-bit sound chip: instruments, a sequencer, every tune and sound effect, the inn's pianist and the songwriter's piano. |
| 🎯 **Mini-games** | Chess, poker, fishing, archery, daggers, magic missile, and the journal's games page. |
| ⚔️ **Battle & party** | The active-time battle system, combat math, spells, monster and dragon AI, auto-battle, camping and levelling. |
| 🗺️ **World & travel** | The world map, day and night, the moon and weather, dungeons and the Aurora airship. |
| 🏘️ **Towns & people** | Towns, shops, inns, castles, chapels, streets, the villagers and what they say. |
| 🏡 **The homestead** | The farm, its animals, Bobby, coffee and sugar, ledgers and the diners. |
| 📜 **Story, menus & the rest** | The opening and ending, menus, touch and controller input, options. |

Each part opens with **concept chapters** that explain how that area works overall, followed by its **folders**. Each folder lists its files in the order they run, and every file has its own page.


## Live examples

Many chapters have **live examples**: a piece of the game's real code in an editor, with what it does drawn underneath. Change a number, a colour or a step, and the result updates as you type.

- **The top part** is the game's own code, copied from its file on every release (the names link to it). **Below `Try it`** is a little code that uses it and shows the result: a picture, a chart, a table, a piano roll you can **Play**, or text. You can change either part.
- **Your edits are kept** on this device, example by example, even after you close the app. **Reset** (tap it twice) puts the game's version back. The **Examples** page in the appendices lists every example and marks the ones you've changed.
- **Compare with the game's** runs your version and the game's side by side.
- **Mistakes are safe.** Each run happens in a sealed-off worker that can't touch the game, the page or your saves, and is stopped after a few seconds, so a loop that never ends just stops. A mistake shows its message and the line it's on; tap the line number to jump there.
- Some examples are **playable**: you can play chess against Bobby, or poker with him and his four friends, and they answer with the code above the board, including any changes you've made. After a move, **Compare** shows how the game's own code would have answered it. **Take back** and **Start over** are beside Run, and the game in progress is kept with your edits.
- On a phone, a row of keys for brackets and symbols appears above the keyboard while you type.
- **Things to try** under each example suggests edits worth making.

!shot cc_example_compare | An edited example (Garrick's tunic made red) beside the game's own version
!shot cc_example_error | A mistake: the message and the line it's on

!shot cc_example_phone | On a phone: the tune's piano roll and its Play button, under the code

```try
id: first-edit
title: Your first edit
kind: logic
show: fmtG
ideas: Change `' G'` to `' gold'` and the results update as you type | Show two decimal places: `Number(n).toFixed(2)` | Break something on purpose (delete a bracket) to see how errors point to the line
---
// This box runs the game's real code. Change anything above or below, and the result updates as you type.
// Your changes are kept on this device; Reset puts the game's version back.
for (const n of [300, 5000, 1234567]) print(`fmtG(${n}) → ${fmtG(n)}`);
```

## A file's page

!shot cc_file_explained | A file's Explained tab: the code, block by block, each followed by what it does

Every file page has three tabs:

- **Explained** walks through the file from top to bottom. Each piece of code is followed by an explanation of what it does and why. Parts not explained yet are marked as such.
- **Code** shows the whole file the way Visual Studio Code shows it: the same colours (Dark+ or Light+), line numbers and coloured brackets. **Tap any name** the game defines to jump to where it's defined, see which later files change it, or find everywhere it's used.
- **Connections** lists what the file uses from other files, which files use what it defines, and the *hook chains* it's part of.

The **☰ Outline** button lists every section, function and hook in the file, so you can jump straight to one.

## Finding things

!shot cc_search | Search: chapters, files, functions and explanations at once

- **Search** (⌕, top right) looks through chapter text, file names, every function, every hook and every explanation. Choose **In the code** to search every line of every file, like VS Code's *Find in Files*.
- **Index of every function** lists every top-level name the game defines, A to Z.
- **Every hook chain** shows, for each function that later files change, the full list of changes in order.
- **Optimizations & corrections** collects everything found while reading the code that could be faster, clearer or more correct.

## Reading offline

The compendium is a web app you can install to your home screen. Pages you open are saved for offline reading; opening **In the code** search once saves every file.
