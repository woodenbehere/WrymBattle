---
title: The land through the seasons
summary: Version 3.247 recolours the world map, the minimap, the towns' ground and the archery range pixel by pixel for the season: autumn colour, bare trees, spring blossom, freezing shallows, and snow that builds up day by day through winter in drifts. Plus fixes for standing up, getting unstuck and the Mill Lane stream.
shots: overworld map_farm archery
---
The textures are painted once in summer colours. Rather than paint every tile four times, this file **recolours the finished pictures**: it reads every pixel, decides from its colour what it is (water, leaves, grass, rock), and shifts it towards the season. It's a good example of **image processing** in the browser, using `getImageData` and `putImageData`.

@@ seasonState
**`seasonState(day)`: how far into the season we are** (today, unless another day is given). Seasons are 45 days; `d` is the day of the season. It returns several numbers from 0 to 1 that **change gradually**, so the land doesn't flip overnight:

| Season | What changes |
|---|---|
| Fall | `fall` (autumn colour) rises over the first 22 days; trees go `bare` from day 28; in the last five days the first dusting of `snow`. |
| Winter | `snow` cover grows from 12% to almost complete over 26 days; its `depth` grows all season; the shallows `ice` over from day 8; everything is `bare`. |
| Spring | Snow **melts** over the first two weeks (a curve, `(1 − progress)^1.6`, so it goes quickly at first); ice melts in a week; leaves return over 10 days; `bloom` (blossom) rises and falls as a sine wave over 40 days. |
| Summer | Nothing to change. |

@@ "const SN = { grid: null, G: 0 };"
**`snNoise(W, H)`** and **`snAt(N, x, y)`: noise for drifts.** Snow shouldn't fall evenly: it lies in **drifts**. `snAt` gives a value for any pixel of a picture:

- **Smooth blobs:** value noise on a grid with cells 14 pixels apart, with smoothstep blending (like the world generator's [[genWorld]]). The grid's random values come from a **linear congruential generator** (`a × 1103515245 + 12345`, the classic C library formula), seeded with a fixed number so it's the same every time.
- **Grain:** 90% blob plus 10% per-pixel hash noise.

Snow then covers a pixel when its noise is **below** the cover amount, so as `snow` rises, patches appear in the low spots first and spread until they join up. Only the coarse grid is kept for each picture size (`SN[key]`, about 13,000 numbers for the world map), and each pixel's value is worked out from it when the picture is recoloured. Keeping a value for every pixel of the world would take about 10 MB for the whole session, exactly the kind of memory that gets canvases thrown away on phones; working the values out again costs a few milliseconds once a day of game time.

@@ seasonPaint
**`seasonPaint(src, dst, st, skip, bias)`** recolours a canvas. The work is in **`seasonRows`**, a **generator** (`function*`): it stops at every `yield`, after each 8 rows, and carries on from there when asked for the `next()`. `seasonPaint` keeps asking until it's done; the world map, which is big, asks a little each frame. For every pixel that isn't transparent or skipped:

- **Brightness** `lum` is worked out.
- **What it is:**
  - `water` is clearly bluer than it is red or green;
  - `veg` (vegetation) is clearly green.

  No map of tiles is needed: the colour says enough.

@@ "if (water) {"
- **Water freezes from the edges.** Only **light** water (the shallows, `lum > 0.3`) freezes, and more of the lighter shallows than the darker. Frozen pixels become pale blue-white, with a few darker specks in a fixed pattern.

@@ "if (veg) {"
- **Vegetation:**
  - **Canopy:** darker greens (`lum < 0.36`) are tree canopy.
  - **Clumps:** a coarser noise value (sampled every 4 pixels) groups pixels into clumps, so each tree changes colour together.
  - **Autumn:** each clump is pulled towards one of five autumn colours (orange, red, gold, brown, rust), chosen by its noise value, keeping its shading (`s` scales by brightness). Grass turns straw-coloured more gently.
  - **Bare:** leaves give way to grey-brown branches and dun grass, **except evergreens** (a third of the canopy clumps), which keep their green through winter.
  - **Spring:** everything is nudged towards fresh green, and while `bloom` lasts, a few canopy pixels (chosen by hash) become **blossom**, pink or white.
  - **Summer:** slightly richer.

The colour shifts all use the same form, `r += (target − r) × amount`: **linear interpolation** part of the way from the current colour to the target.

@@ "/* snow: settles first on open ground and high places, drifts deepen as winter goes on; outlines, ridges and evergreens keep showing through */"
- **Snow.** It doesn't settle on **lava** (hot reds) or on the Frostfang trail's colours (`SEA_NOSNOW`, trodden paths). How much covers a pixel is the season's snow amount, adjusted:
  - bright places (high ground, `lum > 0.55`) get a little more;
  - tree canopy gets a little less;
  - `bias` can add or remove snow for a whole area.

  The pixel is snow if its noise is below that. Snow keeps a hint of the shape underneath (brighter where the ground was brighter), so hills still read through it. Just beyond the edge of a drift, pixels are **partly** whitened, softening the edge. **Very dark pixels** (outlines, ridges) keep showing through, just frosted, so the map stays legible; as `depth` grows, fewer do.

@@ volcHeat
**`volcHeat(px, off)`: Ember Peak is too hot for snow.** It returns a `skip` (no snow at all on the volcano's ash and peak, or within 5.5 tiles of it) and a `bias` that **thins** the snow over 14 tiles as you approach (a negative cover amount that fades with distance). Most of the map is nowhere near the peak, so a tile more than 14 away in either direction skips the exact distance (`Math.hypot`), which is slow when done two and a half million times. `px` and `off` let it work on both the world texture (16 pixels a tile, with padding) and the minimap (one pixel a tile).

@@ WSEA
**The world map.** Recolouring the whole world texture (1,856 × 1,344 pixels, two animation frames) takes a second or more on a phone, so it's done **once per day** of the season. `seasonKey` ("Winter:12") identifies the state, and the result is kept in `WSEA` until the key, or the textures themselves, change.

**`seasonSome(ms, st, land)`** does it for up to `ms` milliseconds, on two new canvases, and remembers where it got to (`WSEA.job`). The copies being shown change only when both are finished.

@@ "'mapRender',"
**At dawn** (v3.269) yesterday's colours stay up while today's are prepared, 3 ms a frame. Before, the whole job was done in the first frame of the new day, and walking the map stuttered each morning. At any other time, such as after resting for days, it's finished before the map is shown.

While the map is drawn, `tex` and `tex2` are **temporarily swapped** for the seasonal copies (and put back afterwards, even if drawing fails), so the map's own drawing code needs no changes.

@@ "const SEA_KEEP = new Set(['1']),"
**Outdoor places** (the Homestead, the towns) get the same treatment on their ground texture, right after it's drawn. Tile `1` is left alone (fields, which have their own crops), and **paths** (`SEA_PATH`) get **less** snow (a bias of −0.32), so they stay trampled clear longer than the ground around them.

@@ "layer('tickClock', 'season-repaint'"
**A new day outdoors** repaints the ground if the season's key changed, so you can watch the snow deepen if you stay out.

@@ "SEASON_TINT.Winter"
**Lighter tints.** Before this, seasons were shown only by a flat colour wash over the screen (`SEASON_TINT`). Now that the land itself changes, the wash is made much fainter.

@@ snowWord
**`snowWord(st)`** describes the snow for the calendar line ([[world/1750-the-day-and-season-on-one-line-just-abo.js]]): nothing when there's none, "snow melting" in spring, then "a dusting of snow", "snow on the ground", "deep snow" and "deep drifts" as the cover and its depth grow.

@@ "const MSEA = { key: '', c: null };"
**The minimap** is recoloured too (with no depth, so drifts don't swamp its single pixels), in the same way: cached per day and swapped in while drawing.

@@ arSea
### The archery range through the year

The range ([[minigames/archery|Archery]]) is drawn from code, not textures, so here the drawing functions are hooked. `arSea()` is the season, worked out once per round.

@@ "'arTreeline',"
**The treeline**: distant hills turn bluish-white in winter, and the trees' leaves thin so trunks and branches show through.

@@ "'arGround',"
**The ground**:

- **Grass** in the season's colours, in bands that get wider towards the viewer (perspective again: `(k/7)^1.6`).
- **The shooting lane**, a trapezoid narrowing into the distance.
- **Snow:** patches that join up as the days go by, with the lane trodden clear down the middle.
- **Small details:** tufts, flowers in spring, fallen leaves in autumn.
- **Fences**, with snow along their rails.
- **Hay bales**, capped with snow in winter.

@@ "'arButt',"
**The targets** get a cap of snow: an arc band along the top of the straw butt (two arcs, one drawn backwards, make a crescent-shaped fill) and a drift at its foot, deeper as winter goes on.

@@ "'arFlag',"
**Drifting in front** of everything but the bow: snowflakes (more in a snowstorm) in winter, tumbling leaves (each rotated, `rotate(t × 0.05 + k)`) in autumn, petals in spring. Each moves by `(start + t × speed) % width` and wraps round.

`arStart` works out the season at the start of each round.

@@ "// #region v3.247.4: getting up is foolproof"
### Fixes that came with it

**Standing up is foolproof.** Finishing a chess game always leaves you standing. While seated, any push of a direction key or the stick stands you up, and the **Jump** button becomes **Stand** (its label, screen-reader label and icon, turned upside down, follow `S.sitting`, checked every frame by a frame job, `onFrame`).

@@ unstick
**Never wedged in furniture.** `unstick()`: if you're standing somewhere you can't walk (a save made mid-sit, a moved table), it searches **rings** of tiles at distance 1, 2, 3… up to 7, and in the first ring with a free tile moves you to the nearest one. It runs four times a second indoors (`unstickCheck`, which `castleUpdate` calls first).

@@ "'saveGame',"
**Saving while seated** stores the spot you'll stand up to, not the chair, so you never load inside furniture.

@@ "const ST_WATER = {"
**The Mill Lane stream** (street scene `v_east`) is water: `stWet` tests whether a point is in it (between its banks, and not on the bridge). If your move would put you in the water, the move is undone on one axis at a time (so you slide along the bank), or as a last resort you're put on the nearest bank (`stBank`). Townsfolk, and their starting spots, are kept out the same way.
