---
title: Towns and interiors
summary: How a town works: the tile map underneath, doors and links between maps, people and their walking, talking and bumping into things, shops, inns and the guild, the day and night clock, and how later layers (isometric rooms, street scenes, personalities, the party in town) were stacked on without changing the foundations.
shots: map_village street_v_square inn_village map_shop_village_weapon
---
## One engine for every place you walk into

Towns, castles, shops, inns, houses, dungeons and the airship's decks are all **walk-in maps**, run by the same code ([[towns/0320-towns-shared-interior-engine.js]]). A map (`MAPS[id]`) is a plain object with:

- **`build()`**: returns the grid of tiles. Building it from a function, rather than storing a grid, lets later files wrap it to add things: a new street, a church, a chess table. Dozens of files do exactly that.
- **`npcs`**: the people. Each has a tile (`x`, `y`), a sprite, and optionally an area to **wander**, a `when()` that says when they're around, and `talk()`, which returns the lines they say (or opens something and returns nothing).
- **`doors`**: what each door tile leads to: a shop, the inn, a house's description, another map.
- **`links`**: tiles that take you straight to another map (stairs, ladders), with where you arrive.
- **`entry`**, **`parent`** and **`parentPos`**: where you start, and where leaving puts you.
- **`hello`**, **`rooms`** (named areas whose name shows as you walk in), **`chests`**, **`onEnter`**.

**`enterInterior(id, pos)`** loads a map; **`leaveCastle()`** goes back out. Maps that are generated, like houses and dungeon floors, are made on demand by **`ensureMap(id)`**.

```try
id: map-is-a-function
title: A walk-in map is a function
kind: logic
show: MAPS.greenhouse
stub: MAPS
cut: farmTick
inputs: As bought = false | With its well = true
ideas: Wrap `build` the way later files do: `const old = MAPS.greenhouse.build; MAPS.greenhouse.build = function () { const g = old.call(this); g[8][13] = 'T'; return g; };` | Make the greenhouse wider: `w: 34` | Change the floor letter `'1'` to `'s'`
---
S = { flags: { farm: { built: { gwell: input }, plots: {}, crates: {}, animals: {} } } };
const g = MAPS.greenhouse.build();
const col = { '^': '#6a8a9a', s: '#a08a60', 1: '#5a4028', E: '#ffd34a', 7: '#3a6ac8', T: '#e0683c' };
const c = picture(g[0].length, g.length, { zoom: 10 });
g.forEach((row, y) => row.forEach((t, x) => { c.fillStyle = col[t] || '#ff00ff'; c.fillRect(x, y, 1, 1); }));
print(g.map(r => r.join('')).join('\n'));
```

```try
id: wandering-folk
title: Where wandering townsfolk go
kind: logic
show: wanderTownsfolk
cut: NPCS
ideas: Let them walk faster: change the wait `rnd(1.2, 3.5)` to `rnd(0.2, 0.5)` | Remove `[0, 0]` from the list of steps so they never stand still | Widen a villager's `wander` box
---
seed(3);
// a room 28 × 18 tiles: walls (^) round a floor (s)
CASTLE = Array.from({ length: 18 }, (_, y) => Array.from({ length: 28 }, (_, x) => (x === 0 || y === 0 || x === 27 || y === 17 ? '^' : 's')));
S = { cpos: { x: -99, y: -99 }, dlg: null, flags: {} };
NPCS = [
  { x: 6, y: 5, wander: [3, 3, 10, 9] },
  { x: 18, y: 10, wander: [14, 6, 24, 12] },
  { x: 12, y: 14, wander: [4, 12, 22, 15] },
];
const heat = CASTLE.map(r => r.map(() => 0));
for (let t = 0; t < 600; t += 0.1) {
  wanderTownsfolk(0.1);
  for (const n of NPCS) heat[n.y][n.x]++;
}
const c = picture(28, 18, { zoom: 10, bg: '#2a2230' });
heat.forEach((row, y) => row.forEach((h, x) => { c.fillStyle = h ? `rgba(255,${200 - Math.min(160, h / 4)},60,${Math.min(1, 0.25 + h / 400)})` : CASTLE[y][x] === '^' ? '#6a8a9a' : '#3a3040'; c.fillRect(x, y, 1, 1); }));
print('Ten minutes of wandering: brighter means a tile was stood on longer. Each stays inside its own box.');
```

## Walking, talking and bumping

Movement is smooth (pixel positions, `S.cpos`), but the world is tiles. Walking **into** something solid calls **`interact(tx, ty)`**, which is a [[hooks-and-layers|layer]]: dozens of files each handle what they know about (a shop counter, a chess board, a practice ward, a thieves' trapdoor) and pass everything else on with `next()`. This is how a new kind of furniture becomes usable without touching the movement code.

Townsfolk **wander** inside their area a step at a time, sliding smoothly between tiles (`ox`, `oy` are the sliding offsets). At dusk they walk off screen and go home ([[towns/streets/0490-at-dusk-villagers-in-view-walk-off.js]]), at night guards patrol, and at dawn everyone is back.

## Shops, the inn, the guild

- **Shops** are data: a name, a greeting and a stock list (`SHOPS`, [[towns/0240-towns-and-shops.js]]), shown by the shop screen ([[towns/0250-shop-screen.js]]). Since version 3.215 every shop also has a room to walk into, generated from the towns' shop doors ([[towns/2520-walk-into-every-shop.js]]).
- **Inns** restore the party for a price, sell drinks that help in the next few battles, and have a bar, a stage, a piano and a guest room ([[towns/2150-walk-in-inns.js]], [[towns/2180-isometric-inns.js]]).
- **The Adventurers' Guild** posts bounties with ranks and rewards ([[towns/0330-adventurers-guild-quests.js]]), with a second, tougher board in Ironhold.

## Day and night

A clock runs at four game minutes per real second ([[towns/0430-day-and-night-vesh-s-night-work-the-thie.js]]). It darkens the screen through dusk, sends people home, opens night shops, and makes Vesh's night work possible: slipping out of the inn alone, picking locks with a timing game, robbing sleeping houses, avoiding guards whose lanterns show how far they can see, and climbing the ranks of four thieves' guilds.

```try
id: shop-hours
title: Shops keep daylight hours
kind: rules
show: shopsShut, NIGHT_SHOPS
ideas: Keep shops open until 21:00 | Add the inn to `NIGHT_SHOPS` | Open earlier, at 5:00
---
const hours = [], open = [];
for (let m = 0; m < 24 * 60; m += 30) {
  S = { flags: { clock: m } };
  hours.push(m % 120 ? '' : String(m / 60).padStart(2, '0') + ':00');
  open.push(shopsShut() ? 0 : 1);
}
chart({ type: 'bar', labels: hours, series: [{ name: 'open (1) or shut (0)', values: open }], x: 'time of day', min: 0, max: 1 });
print('Open all night: ' + [...NIGHT_SHOPS].join(', '));
```

## Layers added on top

!shot street_v_square | Valemont's square at street level: the same map and the same people, drawn side-on

The foundations above have barely changed since early versions. Everything since was **added around** them:

1. **Isometric rooms**: the same maps, drawn as dioramas. See [[maps-and-isometric|Maps and the isometric view]].
2. **Street scenes**: towns drawn side-on, with the tile map still deciding where doors and people are ([[towns/streets]]).
3. **Living townsfolk**: hand-drawn figures walking between spots and doing things, with planned routes and room between them.
4. **Personalities**: every villager gets a lasting type, name and lines, and opinions about the heroes ([[towns/people/3150-everyone-has-something-to-say.js]]).
5. **The party in town**: the heroes who aren't leading go where they like and can be talked to, joined or given the lead ([[towns/party/3070-the-party-spreads-out.js]]).

Each layer reaches in through hooks, layers, wrapped `build` functions, or, in one case, by redefining a map's `npcs` as a getter so the party appears in any list of people without other code knowing. The cost was that some older code went unused as newer versions replaced it; that code was removed in v3.257.
