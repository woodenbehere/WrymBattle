---
title: Welcome to the compendium
summary: What this book is, how it's organised, and the quickest ways to find your way around.
shots: overworld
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

## A file's page

Every file page has three tabs:

- **Explained** walks through the file from top to bottom. Each piece of code is followed by an explanation of what it does and why. Parts not explained yet are marked as such.
- **Code** shows the whole file the way Visual Studio Code shows it: the same colours (Dark+ or Light+), line numbers and coloured brackets. **Tap any name** the game defines to jump to where it's defined, see which later files change it, or find everywhere it's used.
- **Connections** lists what the file uses from other files, which files use what it defines, and the *hook chains* it's part of.

The **☰ Outline** button lists every section, function and hook in the file, so you can jump straight to one.

## Finding things

- **Search** (⌕, top right) looks through chapter text, file names, every function, every hook and every explanation. Choose **In the code** to search every line of every file, like VS Code's *Find in Files*.
- **Index of every function** lists every top-level name the game defines, A to Z.
- **Every hook chain** shows, for each function that later files change, the full list of changes in order.
- **Optimizations & corrections** collects everything found while reading the code that could be faster, clearer or more correct.

## Reading offline

The compendium is a web app you can install to your home screen. Pages you open are saved for offline reading; opening **In the code** search once saves every file.
