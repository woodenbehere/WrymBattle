---
title: Type declarations for the editor
summary: TypeScript declarations describing the shapes of the game's shared state (a hero, the flags a save remembers, the running game S), used only so code editors can offer autocomplete. The build ignores them.
---
@@ ^
The game is plain JavaScript, but editors like VS Code read **TypeScript declaration files** (`.d.ts`) to know what properties an object has, and then suggest them as you type. Nothing here runs or is built into the game.

The types were **generated from how the code uses** each object (every `S.something` and `S.flags.something` found), and are **loose on purpose**: every property is optional and of type `any`, and each interface ends with `[key: string]: any` (any other property is allowed too). They're there to help you find names, not to check the code.

@@ "interface Hero {"
**`Hero`**: one party member: their key and name, class, level and experience, HP and MP and their maximums, knocked out or stoned, row, skills, equipment, stats, the limit gauge, the turn gauge and status.

@@ "interface GameFlags {"
**`GameFlags`** (`S.flags`): everything a save remembers that isn't on a hero, **most used first**, each with a comment saying how many times the code uses it: the day, solo scenes, the farm, the airship and the boat, the clock, chests opened, the grove, and well over a hundred more.

@@ "interface GameState {"
**`GameState`** (`S`): the running game: the heroes and flags, then the rest, most used first: gold, the world map state, the position indoors, the open menu, the bag, the foes, the camera, items, auto battle, the dragon's pose, cutscenes, dialogue, the lockpick and so on.

Because they were found by searching the text, a few entries near the end are false: names like `add` and `wall2` come from **other** variables also called `S` inside some functions (a `Set` called `S`, a room style called `S`), not the game state. See Optimizations & corrections.
