---
title: Maps and the isometric view
summary: How places are drawn: tile maps painted once into a texture and copied through a camera; the world map's padded double texture; the isometric projection behind the dioramas of inns, castles, shops, dungeons and the airship; depth sorting with the painter's algorithm; and the side-on street scenes.
shots: overworld map_castle inn_village street_quay
---
Every place in the game is, underneath, a **grid of tiles**. What changed over the game's history is how that grid is **shown**. There are four ways, and all four are in use.

## 1. Flat tiles, painted once

A walk-in map is a grid of single characters (`CASTLE`, `CW` × `CH` tiles), each tile 16 pixels square (`CT`). `#` and `` ` `` are walls, `u` floor, `d` a door, `E` an exit, `H` a house wall, and many more, added over time, down to Greek and other unusual letters for newer furniture (`Ω` a shop counter, `⊚` a practice ward). `C_BLOCK` is the set of solid ones.

Drawing a 30 × 25 map tile by tile every frame would be slow. Instead, **`drawCastleTex`** ([[towns/0300-castle-valemont-interior.js]]) paints the whole map **once** into an off-screen canvas (`ctex`): floor tiles with their joints and the odd worn stone (chosen by a hash of the position, `(tx × 7 + ty × 3) % 5`, so the pattern looks random but never changes), walls, doors, furniture. Each frame, **`castleRender`** works out the **camera** (centred on the hero, clamped so it never shows past the map's edges), copies just the visible 256 × 144 window of that texture to the screen with one `drawImage`, then draws the people and effects on top.

Files that add furniture extend the per-tile drawing (`drawExtraTile`) or paint over the texture afterwards (`drawOverlays`), as the hat-shaped houses and the church do ([[towns/0750-descend-works-from-anywhere-near-the-ch.js]], [[towns/0770-the-chapel-of-the-tide-in-coralhaven.js]]). Anything that must appear **in front of** people, like a steeple rising above its roof, is drawn again afterwards ([[towns/0810-steeple-drawn-over-walkers-behind-it.js]]).

## 2. The world map

!shot closeup_world_tiles | World-map tiles, close up: grass, hills and the path up Ember Peak, all painted once into the map's texture

The overworld is 96 × 64 tiles and is painted once too, by `paintWorld` ([[world/0190-world-map.js]]), into a texture with a margin of sea round it (`PAD`, 160 pixels), so the camera can look past the edge without special cases. It's painted **twice**: `tex` is the whole world in one animation frame, and `tex2` a copy with only the animated tiles (water, ash, the peak, the mine, the swamp) repainted in the other. The two alternate 1.6 times a second, animating the whole map for the cost of one copy per frame. Features added later, like Gloamhollow's chasm or Coralhaven's boardwalk, are painted into both.

**Painted while you look at the title (v3.269).** Those two pictures are about five million pixels, a second or more of work on a phone. So `paintWorld` is a **generator**: a function that can stop part way (`yield`) and carry on later. The main loop gives it 8 milliseconds a frame while the title screen is up, and the map is usually ready before you tap **Continue**. If it isn't, `worldPicture()` finishes it on the spot.

**Going behind things.** The party is drawn on top of that flat picture, so on its own it would seem to walk along the battlements. After drawing each figure, the game copies the walls, mountains, trees and buildings that stand in front of it over the top again ([[world/1570-on-the-world-map-castle-walls-and-house.js]]).

!shot behind-wall | Riding just north of the castle wall: the wall's picture is copied back over the horse's legs

```try
id: behind-walls
title: Hidden by what's in front
kind: art
show: TALL, tallBelow
inputs: North of the wall = [5, 2.95] | South of it = [5, 4.3] | Beside its west end = [1.9, 4.9] | North of the trees = [9.5, 4.95]
time: 6
ideas: Make the wall flat: take `[T_WALL]: 'wall'` out of `TALL` | Always hide: make `tallBelow` return `!!k`, then stand beside the wall | Move the wall by editing the little map
---
const MAP = [
  '.............',
  '.............',
  '.............',
  '..#######....',
  '..#.....#....',
  '..#.....#FFF.',
  '..#######FFF.',
];
const KIND = { '.': T_GRASS, '#': T_WALL, F: T_FOREST };
const at = (x, y) => KIND[(MAP[y] || '')[x]] ?? T_GRASS;
// the flat picture of the land, painted once
const land = new OffscreenCanvas(208, 112), g = land.getContext('2d');
for (let y = 0; y < 7; y++) for (let x = 0; x < 13; x++) {
  const f = (col, a, b, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x * 16 + a, y * 16 + b, w, h); }, t = at(x, y);
  f('#48a838', 0, 0, 16, 16);
  if (t === T_WALL) { f('#7a7a8a', 0, 0, 16, 16); f('#55556a', 0, 7, 16, 1); f('#55556a', 0, 14, 16, 1); if (at(x, y - 1) !== T_WALL) for (let k = 0; k < 16; k += 4) f('#d0d0e0', k, 0, 2, 3); }
  if (t === T_FOREST) { f('#14421a', 0, 0, 16, 16); for (const k of [0, 8]) for (const m of [1, 8]) f('#2a7a2e', k + 1, m, 6, 5); }
}
const [px, py] = input, row = Math.floor(py), X = Math.round(px * 16), Y = Math.round(py * 16) + 7; // feet are drawn 7 pixels lower
const person = c => { c.fillStyle = '#3858c0'; c.fillRect(X - 5, Y - 11, 10, 8); c.fillStyle = '#f0c8a0'; c.fillRect(X - 4, Y - 18, 8, 7); c.fillStyle = '#3a2418'; c.fillRect(X - 4, Y - 3, 3, 3); c.fillRect(X + 1, Y - 3, 3, 3); };
const a = picture(208, 112, { zoom: 2, caption: 'Drawn on top' });
a.drawImage(land, 0, 0); person(a);
const b = picture(208, 112, { zoom: 2, caption: 'Then what stands in front, copied over' });
b.drawImage(land, 0, 0); person(b);
let n = 0;
for (let tx = Math.floor((X - 5) / 16); tx * 16 < X + 5; tx++)
  if (tallBelow(at, tx, row)) { b.drawImage(land, tx * 16, (row + 1) * 16, 16, 16, tx * 16, (row + 1) * 16, 16, 16); n++; }
print(n ? `${n} tile${n > 1 ? 's' : ''} in front, copied over the person.` : 'Nothing is in front here, so the person stays on top.');
```

```try
id: world-from-seed
title: A world from one number
kind: art
show: genLandNoise
inputs: The game's world = WSEED | Seed 7 = 7 | Seed 99 = 99 | Seed 2024 = 2024
time: 6
ideas: Make more sea: change `h < 0.3` to `h < 0.42` | Shrink the continent: change `d * 1.25` to `d * 1.8` | Grow more forest: lower `m > 0.58` to `m > 0.48`
---
const R = genLand(input, {});
// the mini-map's own colours (from drawWorldTexture)
const MC = { [T_DEEP]: '#1a3a9a', [T_SHAL]: '#3068d8', [T_SAND]: '#e8d090', [T_GRASS]: '#48a838', [T_FOREST]: '#1d5a24', [T_HILLS]: '#7ab04a', [T_MTN]: '#8a6a48', [T_DESERT]: '#e0bc68', [T_ASH]: '#5a4640', [T_PEAK]: '#ff7a2a', [T_TOWN]: '#ff6a4a', [T_CASTLE]: '#ffffff', [T_WALL]: '#d0d0d8', [T_ROAD]: '#c8a870', [T_HOUSE]: '#c84a2a', [T_CAVE]: '#e8f0ff', [T_DELVE]: '#ffd34a', [T_TOWER]: '#ffffff', [T_ARC]: '#b48cff', [T_PORT]: '#a07a48', [T_SWAMP]: '#5a7a3a', [T_LAWN]: '#5ab848' };
const c = picture(WT, HT, { zoom: 5 });
for (let y = 0; y < HT; y++) for (let x = 0; x < WT; x++) { c.fillStyle = MC[R.at(x, y)] || '#ff00ff'; c.fillRect(x, y, 1, 1); }
print(`${WT} × ${HT} tiles. Seed ${input}: the castle at (${R.castle.x}, ${R.castle.y}), the village at (${R.village.x}, ${R.village.y}).`);
```

```try
id: iso-room
title: The isometric projection and the painter's algorithm
kind: art
show: isoP
ideas: Change `ISO_B` from 5 to 7 for a steeper view | Change the room to 8 × 4 tiles | Turn off the depth sort (delete `.sort(…)`) and watch boxes draw over the wrong things
---
const v = { x0: 64, y0: 18, s: 1 }, W = 6, D = 5;
const c = picture(128, 88, { zoom: 4, bg: '#1c1a24' });
const quad = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
// the floor: one diamond per tile
for (let X = 0; X < W; X++) for (let Z = 0; Z < D; Z++) quad([isoP(v, X, 0, Z), isoP(v, X + 1, 0, Z), isoP(v, X + 1, 0, Z + 1), isoP(v, X, 0, Z + 1)], (X + Z) % 2 ? '#a07a50' : '#8a6642');
// the two back walls
quad([isoP(v, 0, 0, 0), isoP(v, W, 0, 0), isoP(v, W, 3, 0), isoP(v, 0, 3, 0)], '#6a5a7a');
quad([isoP(v, 0, 0, 0), isoP(v, 0, 0, D), isoP(v, 0, 3, D), isoP(v, 0, 3, 0)], '#57496a');
// boxes: only the three faces you can see, each in its own shade
const box = (X, Z, w, d, h, col) => {
  quad([isoP(v, X, h, Z), isoP(v, X + w, h, Z), isoP(v, X + w, h, Z + d), isoP(v, X, h, Z + d)], pShade(col, 0.25));
  quad([isoP(v, X, 0, Z + d), isoP(v, X + w, 0, Z + d), isoP(v, X + w, h, Z + d), isoP(v, X, h, Z + d)], col);
  quad([isoP(v, X + w, 0, Z), isoP(v, X + w, 0, Z + d), isoP(v, X + w, h, Z + d), isoP(v, X + w, h, Z)], pShade(col, -0.25));
};
const things = [[1, 1, 1, 1, 1.2, '#c84a3a'], [3, 2, 2, 1, 0.8, '#3a6ab0'], [2, 3, 1, 1, 1.8, '#5aa04a'], [4, 0.5, 1, 1, 0.6, '#c99a3c']];
things.sort((a, b) => a[0] + a[1] - (b[0] + b[1])) // depth = X + Z: draw the far ones first
  .forEach(t => box(...t));
```

## 3. The isometric dioramas

From version 3.187, rooms began to be drawn as little **3D models** seen from above at an angle, with the front walls cut away, like a dollhouse. The first were the inns ([[towns/2180-isometric-inns.js]]); then the farmhouse, the guild halls, diners, castles, the chapel, every shop, dungeons ([[dungeons/2300-every-dungeon-in-isometric.js]]) and the airship's decks ([[airship/2220-the-aurora-s-top-deck-in-isometric-view.js]]).

**The projection.** A room is measured in tiles: X along the left wall, Z along the right wall, Y up. A 3D point becomes a screen point with `isoP`:

- screen x = x0 + (X − Z) × 10
- screen y = y0 + (X + Z) × 5 − Y × 9

One tile along X moves 10 pixels right and 5 down; along Z, 10 left and 5 down; one unit up, 9 pixels up. That 2:1 slope is the classic look of isometric pixel art. Because it's just arithmetic, it can be **run backwards**: when you press up on the screen, the movement code works out which mix of X and Z that is, so "up" always means up the screen ([[towns/2180-isometric-inns.js]]).

**Fitting a room on screen.** A room `W` × `D` tiles is `(W + D) × 10` pixels wide on screen and `(W + D) × 5` deep, plus the walls' height. `homeView` ([[homestead/2200-the-isometric-farmhouse.js]]) picks a scale `s` (never above 1) so the whole room fits inside 236 × 138 pixels, and an origin that centres it.

**Drawing 3D shapes with 2D tools.** The painter's kit (`isoKit`) turns 3D shapes into polygons: a **box** is drawn as only the three faces you can see (top, front, right side), each in a different shade, which is all it takes to read as solid; a **cylinder** is an ellipse, a rectangle and another ellipse; a circle on the floor is an ellipse (squashed by the 2:1 view). Everything is painted at 3× resolution with smooth shapes and then shown at game size.

**Two ways to build a room.**

- **Hand-made**: the inns paint their whole hall and guest room with custom code.
- **Tile by tile**: most rooms use the farmhouse's renderer, which walks the room's tiles and calls a small painter for each character (`HOME_TILE`): a table, a bed, a pillar, a shop counter. Painters can look at their neighbours (`nb`), so two table tiles side by side become one long table and three pew tiles become one pew. Doorways and archways are read from the walls automatically ([[towns/2270-the-castles-go-isometric.js]]); wall fixtures (banners, windows, notice boards) and flat floor decorations (carpets, rune circles) have their own lists ([[towns/2260-more-isometric-rooms.js]]).

**What's painted once and what's drawn every frame.** The room's **shell** (floor, walls, everything flat) is one cached picture. Furniture you can walk in front of or behind is cut into separate **pieces**, each cropped to its pixels and given a **depth**.

**Depth sorting.** Each frame, every piece of furniture and every person goes into one list with its depth, **X + Z** (how far back and left it is), the list is sorted, and they're drawn from back to front. This is the **painter's algorithm**: like a painter, draw the distant things first and let nearer ones cover them. People get a tiny extra (+0.05) so someone standing level with a table is drawn in front of it.

**Light.** Lamps, candles, fires and windows add glows with `lighter` compositing, where colours add like real light, stronger at night.

**Repainting.** Because rooms are cached, anything that changes them (a chest opened, a door unlocked) must throw the cache away; the castles compare a signature of the map and the opened chests to know when ([[towns/2270-the-castles-go-isometric.js]]).

## 4. Street scenes

!shot closeup_inn_iso | The village inn, close up: tables and chairs are boxes and cylinders, drawn as their visible faces in three shades and sorted back to front with the people

!shot closeup_farmhouse_iso | The farmhouse, built tile by tile: two sofa tiles side by side became one long sofa, because each painter looks at its neighbours

From version 3.217, towns themselves are shown as **side-on streets**, painted like the backgrounds of old point-and-click adventure games ([[towns/streets/2540-coralhaven-at-street-level.js]], [[towns/streets/2610-every-town-at-street-level.js]]). Each town is a few scenes joined left to right; each scene lists the doors it shows and where they are along the street.

- **Perspective** comes from two formulas. The street's cobble rows are placed at `t²` down the screen, which bunches far rows together near the horizon; and people are scaled by `stScale(y)`, from 1.35 at the horizon to 2.25 at the bottom of the screen.
- **Sorting** is simpler than in the dioramas: people are sorted by `y`, since further up the street is further away.
- **Doors** are entered by walking up into them; the code then does exactly what walking into that door tile on the tile map would, so every door works without being rewritten.
- **The background is painted once per scene** with seeded randomness, so every crack and cobble is the same on every visit; moving parts (smoke, fountains, propellers) are listed separately and drawn each frame ([[towns/streets/2630-street-animations-fountain-spray-smoke.js]]).
- **Props painted into the background** can't be known to the movement code, so they're listed as obstacles by hand ([[towns/streets/3010-tidy-streets.js]]).

```try
id: street-perspective
title: Street perspective: rows at t² and people by stScale
kind: rules
show: stScale
ideas: Make far people smaller: change `1.35` to `1` | Use `t * t * t` for the cobble rows and see them crowd even more towards the horizon
---
const ys = [], sizes = [];
for (let y = ST_FLOOR; y <= H; y += 4) { ys.push(y); sizes.push(stScale(y)); }
chart({ labels: ys, series: [{ name: 'stScale(y): how big a person is drawn', values: sizes }], x: 'y on screen (the horizon is ST_FLOOR = ' + ST_FLOOR + ')', y: 'scale' });
const c = picture(W, H - ST_FLOOR + 1, { zoom: 3, bg: '#8a7a6a' });
for (let k = 0; k <= 12; k++) { const t = k / 12, y = Math.round(t * t * (H - ST_FLOOR)); c.fillStyle = '#5a4a3a'; c.fillRect(0, y, W, 1); }
// three people at three depths: the same figure, drawn at stScale(y) of its size
[[60, ST_FLOOR + 8, '#a83a3a'], [128, ST_FLOOR + 24, '#3a6ab0'], [196, H - 4, '#5a8a3a']].forEach(([x, y, col]) => {
  const s = stScale(y), top = y - ST_FLOOR;
  c.fillStyle = '#3a3a58'; c.fillRect(x - 2 * s, top - 6 * s, 4 * s, 6 * s);   // legs
  c.fillStyle = col; c.fillRect(x - 2.5 * s, top - 13 * s, 5 * s, 7 * s);     // tunic
  c.fillStyle = '#eabf98'; c.beginPath(); c.arc(x, top - 15.5 * s, 2.5 * s, 0, 7); c.fill(); // head
});
```

## Which view is used when

!shot closeup_street_people | A street scene, close up: people further up the street are drawn smaller (stScale) and behind those nearer

- **`S.scene === 'map'`**: the world map.
- **`S.scene === 'castle'`**: a walk-in map. Rendering layers decide, newest first:
  - a street scene if the town has one (`stActive`);
  - an isometric room if the map has dioramas (`isoHome`, `iso`, dungeons, the airship);
  - otherwise the flat tiles.
- During **cutscenes** (`S.cut`) the isometric view steps aside, and the flat tile view shows the scripted action.
