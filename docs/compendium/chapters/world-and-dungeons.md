---
title: The world and its dungeons
summary: How the game's places are made and connected: a generated overworld, walk-in maps for everything else, dungeons generated from seeds, and how the party moves between them.
shots: overworld map_dd1 map_mt2
---
The game has two kinds of place:

- **The world map**: one big generated island, walked over in a top-down view (`S.scene === 'map'`).
- **Walk-in maps**: everything you enter, such as towns, buildings, dungeons and the airship (`S.scene === 'castle'`). The scene is called "castle" because Castle Valemont was the first walk-in map; the name stuck.

## The world map

The whole overworld comes from **one number**, the seed. [[world/0190-world-map.js]] builds it in stages:

1. **Height and moisture** from fractal value noise decide each tile: sea, beach, grass, forest, hills, mountains, desert.
2. **An island mask** pulls the edges into the sea.
3. **Flood fills** find what the player can reach.
4. **Places are put where they make sense:** towns at the right distances from the start, the mine on the northern cape, a valley walled in by mountains so only the airship can reach it.

Later files add to the finished world through the [[hooks-and-layers|hook]] on `genWorld`:

- the far isles and the whirlpool ([[world/0640-the-southwest-and-northeast-isles-and-ma.js]]);
- the Sky Tree, the Rabbit Hole and the Wolf Den;
- the fen, carved out of a bay ([[dungeons/1500-every-fight-in-the-fen-is-six-frogs.js]]).

Each one checks that it's the real seed before stamping itself in.

The world is then **painted once** into a big texture (two, for animated water) and the camera copies the visible part each frame. Weather, the moon, the Blood Moon and the seasons are drawn over it or recolour it:

- [[world/0440-sky-icon-moon-phases-weather-and-what-co.js]]
- [[world/0450-the-blood-moon.js]]
- [[world/3000-the-land-changes-with-the-seasons.js]]
- [[world/3190-the-homestead-on-the-world-map.js]]: your homestead as it stands today

## Getting around

| Way | What it does |
|---|---|
| Walking | 72 pixels a second; blocked by water and mountains; slides along coasts |
| The boat | sails on water, docks at piers, can land on the far isles' beaches |
| The airship, the Aurora | flies anywhere, lands on open ground ([[dungeons/0370-deepdelve-mine-ironhold-and-the-airship.js]]) |
| Warp | Morrow's spell to any town you've visited ([[world/1130-morrow-s-warp-back-to-any-town-the-party.js]]) |
| Exit | Ilse's spell out of any dungeon ([[castExit]]) |

Stepping onto an entrance tile calls `enterInterior(id)`, which switches to that walk-in map. Leaving puts you back where you came in.

## Walk-in maps

Every walk-in map is an object in `MAPS`:

- **Identity:** its size in tiles, palette, entry point and greeting.
- **`build()`**, which returns the layout as a **grid of letters** (one letter per tile: `#` wall, `.` floor, `D` door, `c` chest, `*` save circle…).
- **What's in it:** its `links` (stairs and doors to other maps), `chests`, `npcs` (people, each with a `talk` function), and, for dungeons, `enc`, the monsters met there.

The shared engine that walks, bumps, talks and opens chests is in the towns folder ([[towns/0320-towns-shared-interior-engine.js]]).

What attacks you on the world map is drawn from a **pool** of monster groups for the tile you're on (`encPool`, [[world/0440-sky-icon-moon-phases-weather-and-what-co.js]]). The pool is the tile's everyday groups, plus night creatures (twice over) after dark, rain and storm creatures in bad weather, and more of the night ones at full moon. Four later files add to the pool by wrapping `encPool`: the dead under a Blood Moon, the far isles, the new night creatures and Croakmire Fen.

```try
id: encounter-pool
title: What you meet, by time and weather
kind: rules
show: encPool
hooked: encPool
inputs: Grass by day = [T_GRASS, 12, 'clear'] | Grass at night = [T_GRASS, 23, 'clear'] | Grass in a storm = [T_GRASS, 12, 'storm'] | Forest in the rain = [T_FOREST, 12, 'rain']
ideas: Make night creatures rarer: `add(ENC_NIGHT, 1)` | Let thornhares stay out at night (remove the filter) | Add a new monster to `ENC_RAIN`
---
const [tile, hour, weather] = input;
S = { flags: { clock: hour * 60, day: 3, weather: { type: weather, left: 100 } } };
const pool = encPool(tile), count = {};
for (const group of pool) for (const m of group) count[m] = (count[m] || 0) + 1 / pool.length;
const rows = Object.entries(count).sort((a, b) => b[1] - a[1]);
chart({ type: 'bar', labels: rows.map(r => MON[r[0]] ? MON[r[0]].name : r[0]), series: [{ name: 'per encounter', values: rows.map(r => Math.round(r[1] * 100) / 100) }], y: 'average number' });
print(`${pool.length} possible groups. Encounters come ${encRateMul().toFixed(2)}× as often as by a clear day.`);
```

## Dungeons

Dungeons come in two kinds:

- **Hand-made**: Frostfang Peak's three levels are drawn as text in the code ([[dungeons/0340-frostfang-peak-mountain-dungeon.js]]).
- **Generated**: everything else comes from `caveGen` ([[dungeons/0350-deepdelve-seeded-cave-generator.js]]):
  - it carves chambers and tunnels from rock;
  - a breadth-first search measures every tile's distance from the start;
  - it puts the stairs at the far end, treasure in dead ends and save circles along the route.

  The same seed gives the same level, so levels are **made on demand** (`ensureMap`) and never saved; only what you've changed (chests opened, the fog cleared) is.

Inside dungeons:

- **Encounters.** A danger counter runs down as you walk.
- **Fog of war.** The minimap reveals only what you've seen ([[dungeons/0710-fog-of-war-on-dungeon-minimaps-and-a-clo.js]]).
- **The isometric view.** Everything is drawn as a lit 3D diorama; see [[maps-and-isometric|Maps and the isometric view]].

```try
id: cave-from-seed
title: Carving a cave from a seed
kind: art
show: caveGenCarve
inputs: Deepdelve 1 = DD_SPEC[0] | Deepdelve 2 = DD_SPEC[1] | Deepdelve 3 = DD_SPEC[2] | A new one = { seed: 12345, w: 34, h: 24, o: { rooms: 9, chests: 3 } }
ideas: Make bigger chambers: change the radii `rx`, `ry` where `room(…)` is called | Make tunnels straighter: lower the wander chance `0.22` to `0.05` | Change `o.rooms` in the last input to 3
---
const sp = input;
const r = caveGen(sp.seed, sp.w, sp.h, sp.o);
const col = { R: '#2a2230', m: '#8a7a6a', N: '#ffd34a', U: '#7fc58f', E: '#7fc58f', c: '#e0683c', '*': '#8cc4ff', G: '#b48cff', M: '#c8c0b0' };
const c = picture(sp.w, sp.h, { zoom: 8 });
r.grid.forEach((row, y) => row.forEach((t, x) => { c.fillStyle = col[t] || '#8a7a6a'; c.fillRect(x, y, 1, 1); }));
print(`Seed ${sp.seed}: start (green) at the bottom, stairs down (gold) ${r.depth} steps away, ${r.chests.length} chests (orange), ${r.saves.length} save circles (blue).`);
```

## Battles

!shot closeup_mine_iso | Deepdelve Mine in isometric: the cave carved by caveGen, given walls and floors at an angle, with a lamp's glow

Where a fight happens shapes it:

- **The world map:** the ground under you picks the backdrop ([[battle/0180-a-battle-on-the-world-map-uses-the-grou.js]]).
- **Dungeons:** each has a painted battleground ([[battle/2500-every-dungeon-fights-on-its-own-ground.js]]).
- **Time and weather:** night, weather and the Blood Moon change who you meet.
