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

## Battles

Where a fight happens shapes it:

- **The world map:** the ground under you picks the backdrop ([[battle/0180-a-battle-on-the-world-map-uses-the-grou.js]]).
- **Dungeons:** each has a painted battleground ([[battle/2500-every-dungeon-fights-on-its-own-ground.js]]).
- **Time and weather:** night, weather and the Blood Moon change who you meet.
