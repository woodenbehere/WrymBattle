---
title: Living Coralhaven
summary: Version 3.219 filled the streets with life: townsfolk who walk between spots and do things there (fish, sweep, chat, kneel, reach into window boxes), richer scenery (wear on the cobbles, rope and anchors, wells, laundry lines), gulls and chimney smoke, and two painted statues: St. Joseph with the Child, and Our Lady of Grace on the globe. Several pieces were redone in later point releases in the same file.
shots: street_quay street_chapel street_north street_south
---
@@ ^
### Who lives here, and where they stop

This file begins with pointers to its data: what each kind of townsperson looks like and the spots where they stop live in data files (below).

@@ "const ST_AMBIENT = {"
**`FOLK_SP`** (what each kind of townsperson looks like) and **`ST_SPOTS`** (places in each scene where people stop and do something: a spot's position, the way to face, and the activity) are data files: [[data/2570-folk-sp.js]] and [[data/2560-st-spots.js]].

**`ST_AMBIENT`**: extra people for each street beyond the town's own: a fisher and a sailor on the quay, Brother Tomas, Old Ada and a little girl by the chapel, a fishwife and a farmer on North Street, and their lines.

@@ stFolk
**`stFolk()`**: the people on the current street, built once per scene and cached:

- **The town's own people** whose map position puts them on this street (`stSceneOf`). In Coralhaven each gets a look from `FOLK_SP` by their sprite; in other towns they keep their own sprite (`npc:` ids), and those who don't wander on the map stand still on the street (`static`).
- **The ambient people** for this street.

Each walker starts near a spot (with a seeded random offset, `dbgRng`) and is given a target spot. Standing people are placed along the street in proportion to their map position (if the scene says which part of the map it covers, `rect`), at a depth from a hash, moved aside from doors, and then **spread out** so no two stand within 15 pixels of each other (moving right 17 pixels at a time, wrapping round, at most 12 tries).

**When someone moves in.** `stTownsfolk(town, sc)` picks who belongs here. As the list is kept, a hook on `enterInterior` compares it with who belongs *now* each time you come into a town, and forgets the street if they differ, so King Nocturne appears as soon as the Dawn Lantern begins (v3.273).

@@ "let stFolkTick = function (dt) {"
**`stFolkTick(dt)`**: walkers go to their target spot at 13 pixels a second (depth at 70%), then **do** their activity there for 4 to 11 seconds, then pick a new spot that nobody else is heading for (trying the next one if it's taken, at most 10 times). Someone you've just spoken to holds still (`hold`) for 5 seconds.

@@ stFolkPose
**`stFolkPose(f)`**: what someone is doing and which animation frame: walking (4 frames at 7 a second), or the spot's activity (sweeping at 3 frames a second, chatting at 1.6, others at 1.2). Standing people face front.

@@ "'stNPCs',"
**The folk replace the old sprites**: the street's original townsfolk list (`stNPCs`) now returns nobody.

@@ streetFolkStep
**Bumping into folk** (`streetFolkStep`, called by `castleUpdate` after each step): they're solid (you're pushed back to 9 pixels, depth stretched × 1.6), and walking into someone makes them stop, face you and talk.

@@ stJoseph
### The statues

**`stJoseph(g, x, yb)`**: St. Joseph in white stone, painted with polygons, ellipses and lines: a pedestal, his staff with lilies in his right hand, a robe and mantle with folds, the **Child Jesus** on his left arm in a little white robe with his arms open and a small halo, Joseph's arm cradling him, his hair, beard, gentle face and halo, and a soft shine on the stone.

**In parts (v3.262).** So that no function runs past 150 lines, `stJoseph` is split into named parts, each a function of its own just below it: `stJosephHelpers`; `stJosephBody`; `stJosephArms`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "'stPaint',"
### Richer scenery

`stPaint` is extended for every street, with its own seeded randomness:

- **Everywhere**: wear on the cobbles (highlights), a gutter, and sand drifting against the walls; helpers for potted plants, benches, crates and stray cats, placed street by street.
- **The Quay**: coiled rope and an anchor, and crates.
- **Chapel Square**: a whitewashed **niche** behind each statue (an arched shape built from straight sides and two quadratic curves meeting at the top), its inside coloured (blue for Mary, brown for Joseph) with a soft glow and a gold edge; the statues themselves, enlarged 1.3 times; candles and flowers left at their feet.
- **North and South Streets**: a stone well with a bucket, and **laundry** hung on lines between the houses.

@@ "layer('castleRender', 'coralhaven@14653'"
**Gulls and smoke** (Coralhaven only, fading out as night falls): three **gulls** flying across, each a pair of quadratic curves (a shallow "m") whose wingtips flap with a sine; and puffs of **chimney smoke** rising, drifting sideways and growing as they go (`u` runs from 0 to 1 over each puff's life).

@@ "let stMary = function (g, x, yb) {"
### Our Lady of Grace (3.219.1)

**`stMary`** redone as a painted statue, arms open: a dark wooden plinth, a band of sea waves, the **globe of the world**, the **serpent** coiled around it with an apple in its jaws; the blue mantle falling from her shoulders to her ankles with its gold lining showing; a cream gown gathered with a gold sash, folds falling to her bare feet; arms open and lowered, palms forward, the sleeves draping; a white veil under the blue, a gentle face; soft highlights; and a rose and candles at her feet. `Q` draws smooth shapes from a list of points, using every other point as a curve's control point.

@@ "ST.cache = {};"
The painted-scene cache is cleared so the new statue appears.

@@ "const FOLK_TF = {"
### Townsfolk in the heroes' style (3.219.1)

**`FOLK_TF`**: each kind of townsperson is now built from the **same figure kit as the heroes** ([[art/heroes/2070-high-detail-battle-sprites.js]]): a base (`man`, `woman` or `kid`), a palette, and options (a coat, a hat, a hood, a beard, an apron, a robe, a straw hat, bald).

@@ folkSpr
**`folkSpr(id)`**: makes (once) a sprite for a townsperson kind by copying the base villager and recolouring it, and registers its kit options (`TF_SPEC`), so the 3× detailed version is built like the heroes'. Ids starting `npc:` are a town's own sprite.

@@ "let stDrawFolk = function (c, f) {"
**`stDrawFolk(c, f)`**: draws a townsperson in the heroes' own style (the first, hand-painted townsfolk and the first statue of Our Lady were removed in v3.257, since these versions replaced them): the figure, with the pose suggested by **transforming** it: tilting a little each step while walking, swaying while sweeping, leaning when reaching, bobbing while chatting, squashed (`scale(1, 0.8)`) when kneeling or sitting, and gently breathing (a 1.5% stretch) when standing. Then **what they're doing with their hands**: a broom sweeping (kicking up the odd speck of dust), a fishing rod with its line and float, a watering can with falling drops for Old Ada at the window boxes, a basket for anyone else reaching (fish, or the farmer's coconuts), now and then a "…" while chatting, and a soft candle-glow for someone kneeling.

@@ folkPose
### Walking like the heroes (3.219.2)

**`folkPose(id, view, step)`**: a townsperson's detailed sprite in a walking pose, cached:

- **A step**: one leg's lower rows are shifted up 3 pixels, lifting that foot, exactly as the heroes' walk does.
- **From behind** (`b`): every pixel in the head area that's close to skin colour (or the eye's dark and white pixels) becomes hair, with a tiny checker of shades for texture. Colour closeness is the sum of the red, green and blue differences (under 90). For bald folk, the eyes become skin instead.

@@ folkDrawPose
**`folkDrawPose(c, id, x, y, s, view, step, flip)`**: draws that pose with a shadow, at the same height rule as `isoPerson` (every figure 15 pixels tall before perspective), rising a pixel on stepping frames.

@@ "'stFolkTick',"
**Which way they're heading**: after each tick, each walker's movement sets their view: mostly up the street means seen from **behind**, mostly down means from the **front**, otherwise from the **side** (depth counts × 1.4, as it's foreshortened).

@@ "'stDrawFolk',"
Walkers are drawn with `folkDrawPose` in that view, stepping left, standing, right, standing; everyone else as before.

@@ stMary
**`stMary`**, in parts (v3.262). So that no function runs past 150 lines, `stMary` is split into named parts, each a function of its own just below it: `stMaryHelpers`; `stMaryBase` (the base: a dark wooden plinth, a band of sea waves, and the globe of the world); `stMaryRobe`; `stMaryArmsOpenLowered` (arms open and lowered, palms forward, the mantle sleeves draping from them); `stMaryRedRoseCandles`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.
