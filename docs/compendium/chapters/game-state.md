---
title: The game state, S
summary: One object holds everything about the game in progress. Saving writes part of it to the phone; loading puts it back.
---
Almost everything the game knows about the game in progress lives in one object, **`S`**, declared in [[party/0070-party-skills-items.js]]:

```js
/** @type {GameState} */
let S = null;
```

`newGame()` (in the same file) fills it in. Every other file reads and changes `S` directly: there are no setters or events, so to find out what changes a value, search for it with **In the code** search (for example `S.gil`).

## What's in S

| Field | What it holds |
|---|---|
| `S.scene` | Where the player is: `'battle'`, `'map'` (the world map), `'castle'` (any walk-in map: castles, towns' insides, dungeons, the homestead, the airship's decks), `'fish'` (fishing) or `'trans'` (a transition between two). The renderer and the update step both choose what to do from this. |
| `S.t` | Seconds since the page opened. Anything that bobs, flickers or animates uses it, like `Math.sin(S.t * 3)`. |
| `S.heroes` | The five heroes in party order: Garrick the fighter, Vesh the thief, Ilse the cleric, Morrow the sorcerer and Senna the summoner. Each hero object holds stats, level, equipment (`eq`), skills, HP and MP, status (`ko`, `poison`, `stone`, `confuse`), and battle bookkeeping like the gauge (`atb`) and screen position. |
| `S.items`, `S.bag` | Consumables by id (potions, ethers, tents…) and everything else carried: equipment, key items, ingredients. |
| `S.gil` | Gold. |
| `S.world` | Position on the world map (`x`, `y` in pixels), whether random encounters are on, which way the party faces, and walking counters. |
| `S.flags` | Everything a save remembers that isn't on a hero: story progress (`skyWyrm`, `ogre`…), the day and clock (`day`, `clock`), the homestead (`farm`), the ship and boat, chess and poker records, the diners, opened chests and much more. New features add their own keys here; the **game.d.ts** file lists them by how often they're used. |
| `S.quests`, `S.kills` | Guild quest progress, and how many of each monster have been defeated. |
| `S.foes`, `S.dragon` | In battle: the enemies, and the dragon when it's a dragon fight. |
| `S.menu`, `S.readyQ`, `S.actQ`, `S.busy` | In battle: the open command menu, heroes whose gauge is full and waiting for orders, actions waiting to play out, and whether one is playing now. |
| `S.mode`, `S.auto` | Wait or Active battle mode, and the auto-battle settings. |
| `S.fx`, `S.parts` | Effects and particles being drawn this frame (see [[main-loop|The main loop]]). |
| `S.paused`, `S.dlg`, `S.cut`, `S.lock` | Whether the game is paused, a dialogue box is open, a cut scene is playing, or Vesh is picking a lock. Each of these stops the world clock. |
| `S.pkOn` and friends | Short flags that mini-games set while they're running (`pkOn` for poker), so the rest of the game knows to stand still. |

Alongside `S`, a few other top-level values describe the current scene. The most important is **`IM`**, the walk-in map you're on (its tiles, people, doors and exits), set by `enterInterior()`. Mini-games keep their own state in their own object (`PK` for poker, `CH` for chess, `AG` for archery…), which is `null` when the game isn't running.

```try
id: one-clock
title: One number for the day, the season and the moon
kind: rules
show: SEASONS, seasonAt, moonIx
ideas: Make seasons 30 days long: change `45` | Make the moon's cycle 30 days | Start the year in Spring by reordering `SEASONS`
---
const rows = [];
for (const day of [1, 15, 45, 46, 90, 91, 135, 136, 180, 181]) {
  S = { flags: { day } };
  rows.push([day, seasonAt(day), ((day - 1) % 45) + 1, moonIx(), Math.floor((day - 1) / 180) + 1]);
}
table(rows, ['Day', 'Season', 'Day of season', 'Moon (0–14)', 'Year']);
print('Nothing stores the season or the moon: each is worked out from S.flags.day whenever it is needed.');
```

## Saving and loading

!shot journal | The journal: what it shows (quests, the day, the homestead, records) is read straight out of S

`saveGame()` in [[core/0280-saving.js]] picks out what needs remembering (heroes' levels, equipment and HP; items; gold; position; quests; kills; flags; options) and writes it to the browser's `localStorage` as JSON, under a key for the current save slot. It refuses to save mid-battle or mid-transition, so a save always restores to a calm moment.

`loadGame()` does the reverse. It starts a fresh game without the opening battle, copies the saved values back over it, recalculates each hero's stats from their level and equipment (so stats are never stored, only worked out), and puts the party back where it was: on the world map, or inside the map it was saved in. If the saved spot on the world map is no longer walkable (the map may have changed between versions), it searches outward in eight directions for the nearest spot that is.

**When a save can't be read.** Two older copies are kept beside each save: the one from up to ten minutes ago, and the last that loaded without a problem. **Continue** and **Load** try them in turn (`loadSave`), tell you if they had to go back, and put the unreadable save aside rather than deleting it. A game that only half loaded can never be saved. Every release is tested with saves made by versions back to v3.2.1 ([[tools/save-check.js]]).

Later files add save slots, backups and export ([[core/1180-save-backup-export-every-save-slot-and-s.js]]), and protection against phones wiping large saves ([[core/1930-mobile-browsers-can-silently-wipe-large.js]]).

```try
id: save-file
title: What goes into a save
kind: logic
show: saveGame
hooked: saveGame
ideas: Delete `wyrmDone: true` below and the save is refused (the first battle has to be won first) | Remove `flags: S.flags` from the save and see how much smaller it gets | Add `party: S.heroes.length` to what's saved
---
S = { wyrmDone: true, scene: 'map', heroes: [], items: { potion: 4, ether: 2 }, bag: {}, gil: 1250, world: { x: 812, y: 540, enc: true }, quests: {}, kills: { slime: 12, wolf: 7 }, flags: { day: 3, clock: 600, chests: {} }, auto: {}, mode: 'wait' };
for (const key of ORDER) {
  const h = { key, name: CL[key].name, hp: 0, mp: 0, limit: 0, row: 'front' };
  initHero(h);
  S.heroes.push(h);
}
saveGame();
const saved = localStorage.getItem(SAVE_KEY);
if (!saved) print('Nothing was saved.');
else {
  const d = JSON.parse(saved);
  print(`Saved ${saved.length.toLocaleString()} characters under "${SAVE_KEY}".`);
  table(d.heroes.map(h => [h.key, h.lv, h.hp, h.mp, Object.values(h.eq).filter(Boolean).length + ' items']), ['Hero', 'Level', 'HP', 'MP', 'Equipped']);
  print('Not saved: maxhp, str, mag… They are worked out again from level and gear when the game loads (recalc).');
}
```

## Why one big object?

It's the simplest thing that works for a game this size, and it makes saving easy: most of what needs saving is already in one place. The cost is that any file can change anything, so understanding where a value changes means searching for it. The **Connections** tab of each file and **In the code** search are the tools for that.
