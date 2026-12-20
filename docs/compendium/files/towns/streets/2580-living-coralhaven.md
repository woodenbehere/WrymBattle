---
title: Living Coralhaven
summary: Version 3.219 filled the streets with life: townsfolk who walk between spots and do things there (fish, sweep, chat, kneel, reach into window boxes), richer scenery (wear on the cobbles, rope and anchors, wells, laundry lines), gulls and chimney smoke, and two painted statues: St. Joseph with the Child, and Our Lady of Grace on the globe. Several pieces were redone in later point releases in the same file.
shots: street_quay street_chapel street_north street_south
---
@@ ^
### The first townsfolk painter (replaced)

**`folkCanvas(sp, pose, fr)`** and **`folkDraw`**: the first version of the street townsfolk, each a small figure painted by hand at 3× in a given pose and frame: legs as bent lines with boots, a dress or tunic with an apron or sash, arms placed by pose (sweeping, fishing, reaching, praying), and a head with a face, hair, beard and hat. Cached per figure, pose and frame.

Within this same file, version 3.219.1 replaced how townsfolk are drawn (below), and this painter is no longer called. See Optimizations & corrections.

@@ "const ST_AMBIENT = {"
### Who lives here

**`FOLK_SP`** (what each kind of townsperson looks like) and **`ST_SPOTS`** (places in each scene where people stop and do something: a spot's position, the way to face, and the activity) are data files: [[data/2570-folk-sp.js]] and [[data/2560-st-spots.js]].

**`ST_AMBIENT`**: extra people for each street beyond the town's own: a fisher and a sailor on the quay, Brother Tomas, Old Ada and a little girl by the chapel, a fishwife and a farmer on North Street, and their lines.

@@ stFolk
**`stFolk()`**: the people on the current street, built once per scene and cached:

- **The town's own people** whose map position puts them on this street (`stSceneOf`). In Coralhaven each gets a look from `FOLK_SP` by their sprite; in other towns they keep their own sprite (`npc:` ids), and those who don't wander on the map stand still on the street (`static`).
- **The ambient people** for this street.

Each walker starts near a spot (with a seeded random offset, `dbgRng`) and is given a target spot. Standing people are placed along the street in proportion to their map position (if the scene says which part of the map it covers, `rect`), at a depth from a hash, moved aside from doors, and then **spread out** so no two stand within 15 pixels of each other (moving right 17 pixels at a time, wrapping round, at most 12 tries).

@@ "let stFolkTick = function (dt) {"
**`stFolkTick(dt)`**: walkers go to their target spot at 13 pixels a second (depth at 70%), then **do** their activity there for 4 to 11 seconds, then pick a new spot that nobody else is heading for (trying the next one if it's taken, at most 10 times). Someone you've just spoken to holds still (`hold`) for 5 seconds.

@@ stFolkPose
**`stFolkPose(f)`**: what someone is doing and which animation frame: walking (4 frames at 7 a second), or the spot's activity (sweeping at 3 frames a second, chatting at 1.6, others at 1.2). Standing people face front.

@@ "'stNPCs',"
**The folk replace the old sprites**: the street's original townsfolk list (`stNPCs`) now returns nobody.

@@ "'castleUpdate',"
**Bumping into folk**: they're solid (you're pushed back to 9 pixels, depth stretched × 1.6), and walking into someone makes them stop, face you and talk.

@@ "let stDrawFolk = function (c, f) {"
**`stDrawFolk(c, f)`** (first version): a shadow, then the figure's painting at perspective scale, flipped to face the right way, bobbing when walking; a fisher also gets a **fishing line** curving down to a red float that bobs on the water. Replaced in 3.219.1 below.

@@ stJoseph
### The statues

**`stJoseph(g, x, yb)`**: St. Joseph in white stone, painted with polygons, ellipses and lines: a pedestal, his staff with lilies in his right hand, a robe and mantle with folds, the **Child Jesus** on his left arm in a little white robe with his arms open and a small halo, Joseph's arm cradling him, his hair, beard, gentle face and halo, and a soft shine on the stone.

@@ "let stMary = function (g, x, yb) {"
**`stMary`** (first version): Our Lady in white and sea blue, on a pedestal carved with a crescent moon and a serpent, hands folded in prayer, a crown of twelve stars, and a red rose at her feet. Replaced in 3.219.1 below.

@@ "'stPaint',"
### Richer scenery

`stPaint` is extended for every street, with its own seeded randomness:

- **Everywhere**: wear on the cobbles (highlights), a gutter, and sand drifting against the walls; helpers for potted plants, benches, crates and stray cats, placed street by street.
- **The Quay**: coiled rope and an anchor, and crates.
- **Chapel Square**: a whitewashed **niche** behind each statue (an arched shape built from straight sides and two quadratic curves meeting at the top), its inside coloured (blue for Mary, brown for Joseph) with a soft glow and a gold edge; the statues themselves, enlarged 1.3 times; candles and flowers left at their feet.
- **North and South Streets**: a stone well with a bucket, and **laundry** hung on lines between the houses.

@@ "layer('castleRender', 'coralhaven@14653'"
**Gulls and smoke** (Coralhaven only, fading out as night falls): three **gulls** flying across, each a pair of quadratic curves (a shallow "m") whose wingtips flap with a sine; and puffs of **chimney smoke** rising, drifting sideways and growing as they go (`u` runs from 0 to 1 over each puff's life).

@@ "stMary = function (g, x, yb) {"
### Our Lady of Grace (3.219.1)

**`stMary`** redone as a painted statue, arms open: a dark wooden plinth, a band of sea waves, the **globe of the world**, the **serpent** coiled around it with an apple in its jaws; the blue mantle falling from her shoulders to her ankles with its gold lining showing; a cream gown gathered with a gold sash, folds falling to her bare feet; arms open and lowered, palms forward, the sleeves draping; a white veil under the blue, a gentle face; soft highlights; and a rose and candles at her feet. `Q` draws smooth shapes from a list of points, using every other point as a curve's control point.

@@ "ST.cache = {};"
The painted-scene cache is cleared so the new statue appears.

@@ "const FOLK_TF = {"
### Townsfolk in the heroes' style (3.219.1)

**`FOLK_TF`**: each kind of townsperson is now built from the **same figure kit as the heroes** ([[art/heroes/2070-high-detail-battle-sprites.js]]): a base (`man`, `woman` or `kid`), a palette, and options (a coat, a hat, a hood, a beard, an apron, a robe, a straw hat, bald).

@@ folkSpr
**`folkSpr(id)`**: makes (once) a sprite for a townsperson kind by copying the base villager and recolouring it, and registers its kit options (`TF_SPEC`), so the 3× detailed version is built like the heroes'. Ids starting `npc:` are a town's own sprite.

@@ "stDrawFolk = function (c, f) {"
**`stDrawFolk`** (new): the figure, with the pose suggested by **transforming** it: tilting a little each step while walking, swaying while sweeping, leaning when reaching, bobbing while chatting, squashed (`scale(1, 0.8)`) when kneeling or sitting, and gently breathing (a 1.5% stretch) when standing. Then **what they're doing with their hands**: a broom sweeping (kicking up the odd speck of dust), a fishing rod with its line and float, a watering can with falling drops for Old Ada at the window boxes, a basket for anyone else reaching (fish, or the farmer's coconuts), now and then a "…" while chatting, and a soft candle-glow for someone kneeling.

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
