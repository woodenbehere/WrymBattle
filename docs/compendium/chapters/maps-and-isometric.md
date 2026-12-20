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

The overworld is 96 × 64 tiles and is painted once too, by `buildWorld` ([[world/0190-world-map.js]]), into a texture with a margin of sea round it (`PAD`, 160 pixels), so the camera can look past the edge without special cases. It's painted **twice**: `tex` is the whole world in one animation frame, and `tex2` a copy with only the animated tiles (water, ash, the peak, the mine, the swamp) repainted in the other. The two alternate 1.6 times a second, animating the whole map for the cost of one copy per frame. Features added later, like Gloamhollow's chasm or Coralhaven's boardwalk, are painted into both.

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

From version 3.217, towns themselves are shown as **side-on streets**, painted like the backgrounds of old point-and-click adventure games ([[towns/streets/2540-coralhaven-at-street-level.js]], [[towns/streets/2610-every-town-at-street-level.js]]). Each town is a few scenes joined left to right; each scene lists the doors it shows and where they are along the street.

- **Perspective** comes from two formulas. The street's cobble rows are placed at `t²` down the screen, which bunches far rows together near the horizon; and people are scaled by `stScale(y)`, from 1.35 at the horizon to 2.25 at the bottom of the screen.
- **Sorting** is simpler than in the dioramas: people are sorted by `y`, since further up the street is further away.
- **Doors** are entered by walking up into them; the code then does exactly what walking into that door tile on the tile map would, so every door works without being rewritten.
- **The background is painted once per scene** with seeded randomness, so every crack and cobble is the same on every visit; moving parts (smoke, fountains, propellers) are listed separately and drawn each frame ([[towns/streets/2630-street-animations-fountain-spray-smoke.js]]).
- **Props painted into the background** can't be known to the movement code, so they're listed as obstacles by hand ([[towns/streets/3010-tidy-streets.js]]).

## Which view is used when

- **`S.scene === 'map'`**: the world map.
- **`S.scene === 'castle'`**: a walk-in map. Rendering layers decide, newest first:
  - a street scene if the town has one (`stActive`);
  - an isometric room if the map has dioramas (`isoHome`, `iso`, dungeons, the airship);
  - otherwise the flat tiles.
- During **cutscenes** (`S.cut`) the isometric view steps aside, and the flat tile view shows the scripted action.
