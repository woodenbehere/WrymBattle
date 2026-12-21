---
title: How the code is laid out
summary: One game, 316 small files, run in order inside one shared scope.
---
The game is a single web page, `index.html`, holding one large script. That script is written as **316 small files** under `src/js/`, one per feature or change, and the build glues them together in order.

## Files run in number order

Every file name starts with a four-digit number: `core/0030-hooks.js`, `minigames/poker/1960-poker-night-at-the-homestead.js`. The build sorts **all** files by that number, across every folder, and joins them into one script. The folders are only there to group things for reading. What matters at run time is the number:

- `0010` to `0110` set up the basics: the error log, the canvas, helpers and the renderer.
- Higher numbers come later and build on what's already there. The newest features have the highest numbers.
- Numbers go up in steps of 10, so a new file can slot in between two others without renaming anything.

Most files are named after the release note that introduced them. That's why some names read like sentences ("the-world-clock-also-stops-for-a-game-o"): the game grew one change at a time, and each change kept its own description.

## One shared scope

The joined script is wrapped in a single function that runs at once (`(() => { … })()`). Everything inside shares **one scope**:

- A `function` or `const` at the top of any file can be used by any other file. `drawSprite` in `art/0050` is used by hundreds of later files without being imported.
- **Function declarations are hoisted**: a `function` statement can be *called* before the line that defines it has run. That's why `core/0010` can mention `interact`, which isn't defined until `towns/0300`.
- `const` and `let` values are **not** hoisted: a file can only use them after the file that declares them has run (or inside a function that's called later).
- Nothing leaks onto the page's global `window`, apart from a few things deliberately put there for debugging, like `window.hooks`.

There are no modules, imports or bundler. This keeps the game a single file you can open offline, at the cost of every name living in one big namespace. The index of every function lists all of them.

## Later files change earlier ones

A feature added later often needs to change something that already exists. Rather than editing the original function, the later file *wraps* it with a **hook** (see [[hooks-and-layers|Hooks and layers]]):

```js
hook('bobbyAsleep', 'v3.169: Bobby stays up on poker night', ba => function () {
  return pokerNight() ? false : ba();
});
```

After this runs, calling `bobbyAsleep()` runs the new version first, which can call the previous one (`ba`). Some functions used to be changed this way a dozen times or more; since v3.262 those long chains are folded back into the functions themselves (see [[hooks-and-layers|Hooks and layers]]), and the **Connections** tab of each file and the **Every hook chain** appendix show the whole chain.

## The folders

| Folder | What it holds |
|---|---|
| `core/` | The error log, layers, hooks, timing and effects helpers, the renderer, saving and loading, the battle flow and mode switches, versions and updates. |
| `data/` | Plain data pulled out of the code: sprite maps, skills, monsters, fish, recipes, dialogue lines, palettes, the change log. Each data file is numbered just before the code that uses it. |
| `art/` | Drawing code: the pixel sprite engine, furniture, and the large hand-drawn heroes, monsters, summons, townsfolk and dragons. |
| `audio/` | The synthesiser, sequencer, every tune and sound effect, the inn's pianist and the songwriter. |
| `battle/` | Combat math, hero actions, dragon and monster AI, auto-battle, battle backgrounds, camping. |
| `party/` | The heroes, skills, items, levels, equipment and class advancement. |
| `world/` | The world map, sky, moon and weather, seasons, the mini-map. |
| `dungeons/` | Frostfang Peak, the Deepdelve mine, the Sky Tree, the Rabbit Hole, the Wolf Den, Croakmire Fen, and the isometric dungeon look. |
| `airship/` | The Aurora: walking its decks, its look in the world and on deck. |
| `towns/` | Towns, shops, inns, castles, chapels and the thieves' guild, with `streets/`, `people/` and `party/` subfolders. |
| `homestead/` | The farm and farmhouse, seasons, ledgers, with `animals/`, `bobby/`, `coffee/` and `sugar/`. |
| `diners/` | The hero's diners: running them, reports and charts. |
| `minigames/` | Chess, poker, fishing, archery, daggers, magic missile and the journal's games page. |
| `story/` | The opening and ending cut scenes. |
| `ui/` | Menus, the party screens, the touch interface, controller support, options, the title screen. |
| `misc/` | A batch of small fixes. |

Outside `src/js/` are `src/index.template.html` (the page) and `src/styles.css` (its stylesheet), the service worker `sw.js` that lets the game work offline, and the `tools/` folder. They're all in the **Start here › The project around the game** folder.
