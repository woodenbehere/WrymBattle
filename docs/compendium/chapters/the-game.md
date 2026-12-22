---
title: The game in one page
summary: What Drakes of Dusk and Dawn is, so the code has something to hang on.
shots: battle_wyrm overworld map_farm poker
---
**Drakes of Dusk and Dawn** is a 16-bit style role-playing game in a single web page. It runs in any modern browser, installs to a phone's home screen and plays offline.

## The party

!shot closeup_hero_garrick | Garrick, close up: one of the five heroes as the battle screen draws him, 36 pixels wide, every pixel placed on purpose

Five heroes travel together. Their keys in the code are on the left:

| Key | Hero | Class | In short |
|---|---|---|---|
| `fighter` | **Garrick** | Fighter, later Paladin | The front line. Arts such as Rage and Guard. |
| `thief` | **Vesh** | Thief | Fast. Steals and mugs in battle; picks locks and dodges guards at night. |
| `white` | **Ilse** | Cleric | Healing and protection: Cure, Protect, Revive. |
| `black` | **Morrow** | Sorcerer | Attack magic. Plays chess, and casts Torch over his head in dark streets. |
| `summoner` | **Senna** | Summoner | Calls summons with long, hand-drawn entrances. |

Each also has a **Fury** (limit break) that fills as they take damage, and a personality that shapes what they say and where they go in town.

```try
id: hero-growth
title: Five heroes, level by level
kind: rules
show: recalc
hooked: recalc
inputs: HP = 'maxhp' | MP = 'maxmp' | Strength = 'str' | Magic = 'mag' | Speed = 'spd'
ideas: Make everyone tougher: change `g.hp * L` to `g.hp * L * 1.5` | Give Vesh the Ninja bonus by setting `S.flags.ninja = true` below | Start the chart at level 1 by changing `lv = 10`
---
S = { flags: {}, heroes: [] };
const levels = [], series = [];
for (const key of ORDER) {
  const h = { key, name: CL[key].name, hp: 0, mp: 0 };
  initHero(h); // level 10 and starting gear, then recalc
  const values = [];
  for (let lv = 10; lv <= 60; lv += 5) {
    h.lv = lv;
    recalc(h);
    values.push(h[input]);
  }
  series.push({ name: CL[key].name, values });
}
for (let lv = 10; lv <= 60; lv += 5) levels.push(lv);
chart({ labels: levels, series, x: 'Level', y: input });
```

## The shape of the game

1. **The Ember Dragon.** A new game opens straight into a two-phase battle with the Ember Dragon, which turns into the Molten Dragon halfway through.
2. **The world.** Winning opens the world map: walk, camp, fight random battles, and visit towns, castles and caves. Days pass in about six minutes, with a moon on a 15-day cycle, weather and four seasons.
3. **Four more dragons**, each guarding part of the story: Frostfang the Rime Dragon on Frostfang Peak, Gravemaw the Earth Dragon below the Deepdelve mine, Maelstrom the Water Dragon at sea, and Zephyrion the Sky Dragon above the Tower of Aether.
4. **Travel** by foot, boat, the airship *Aurora* (which has walkable decks, a battle simulator and a stable) and, later, on horseback.
5. **Towns** such as Valemont, Thornwick, Coralhaven, Stormhaven, Highmere, Ironhold and Gloamhollow, with shops, inns, chapels, guilds and people who all have something to say.
6. **The homestead**, a farm run with Bobby: crops, animals, an orchard, bees, brewing, coffee and sugar, a farmhouse to furnish, and diners to run.
7. **Mini-games** everywhere: chess with Bobby, the diner regulars and Morrow; poker night every tenth day; fishing; archery; dagger throwing; magic missile practice; volleyball; and the coffee and sugar mini-games.

```try
id: monster-table
title: The overworld's regulars, by the numbers
kind: rules
inputs: HP = 'hp' | Experience = 'exp' | Gold = 'gil' | Experience per 1,000 HP = 'ratio'
ideas: Add `MON.ogre` and `MON.wyvern` to the list | Sort the table by speed (`spd`) | Show the weaknesses column: `m.weak ? m.weak.join(', ') : ''`
---
const keys = ['thornhare', 'slime', 'goblin', 'wolf', 'bat', 'imp', 'scorpion', 'mandrake', 'salamander', 'harpy', 'golem', 'yeti'];
const rows = keys.filter(k => MON[k]).map(k => { const m = MON[k]; return { name: m.name, hp: m.hp, exp: m.exp, gil: m.gil, spd: m.spd, ratio: Math.round((m.exp / m.hp) * 1000) }; });
rows.sort((a, b) => b[input] - a[input]);
chart({ type: 'bar', labels: rows.map(r => r.name), series: [{ name: input, values: rows.map(r => r[input]) }] });
table(rows, ['name', 'hp', 'exp', 'gil', 'spd', 'ratio']);
```

## How that maps onto the code

| You see | The code |
|---|---|
| A battle | `S.scene === 'battle'`: [[battle-system|the battle system]], the `battle/` and `party/` folders. |
| The world map | `S.scene === 'map'`: the `world/` folder, mainly [[world/0190-world-map.js]]. |
| Anywhere you walk around inside | `S.scene === 'castle'` and the current map in `IM`: [[towns/0320-towns-shared-interior-engine.js]] is the engine every walk-in map shares, from castles to dungeons to the farmhouse. |
| A mini-game | Its own overlay and state object, while the clock stands still. |
| Every picture | Drawn by code: the Graphics part. |
| Every note of music | Synthesised live: the Music & sound part. |

Nothing in the game is an image or audio file except the app icons: every sprite, background, portrait and tune is generated by code when the game runs.
