---
title: Painted battlegrounds for every dungeon
summary: Version 3.213 paints a detailed battle backdrop for each dungeon and floor at three times the game's resolution, from a seeded random generator and a kit of painting helpers (floors in perspective, rock walls, stalactites, torches, crystals, clouds, mountains, bones), with live glows and drifting particles.
---
The largest file in the battle folder (over 1,700 lines) is one function, `paintDunBg`, that paints a battle backdrop for any dungeon. It replaced the simple cave backdrops with real scenes: a timbered mine gallery, crystal caverns, a mountain pass, a marble hall above the clouds, a drowned cathedral.

Three ideas make it work:

1. **Painted at 3× resolution** (768 × 432) with smoothing on, then drawn scaled down into the 256 × 144 battle, which keeps fine lines and soft gradients.
2. **Seeded randomness.** Every random choice comes from a generator seeded with the map's id, so each floor always looks the same, but different from every other floor.
3. **A kit of helpers.** A dozen small painting functions (a floor, a rock wall, stalactites, a torch, a crystal, mountains…) that each scene combines in its own way.

@@ dbgRng
**`dbgRng(seed)`: a seeded random number generator.** First the seed text is turned into a number (a simple **hash**: for each character, multiply by 31 and add its code, the same scheme Java uses for strings; `>>> 0` keeps it a positive 32-bit integer). Then each call runs **mulberry32**, a tiny, well-known generator: it adds a constant to the state, then scrambles it with multiplications (`Math.imul`, true 32-bit integer multiply) and shifts, and divides by 2³² to give a number from 0 to 1. Same seed, same sequence, every time.

@@ "const DBG_HOR = 52;"
**`DBG_HOR`**: the horizon line, 52 pixels down, where the back wall meets the floor in every scene.

@@ dbgKind
**`dbgKind(M)`**: which scene a map gets, from its id:

| Map id | Scene |
|---|---|
| `dd1`–`dd5` | each Deepdelve level |
| `mt1`–`mt3` | each Frostpeak floor |
| `tw…` | `tower` |
| `sk…` | `sky` |
| `rh…` | `warren` |
| `wd…` | `den` |
| `bw…` | `gloam` |

Otherwise its name decides: icy names get the icy ledges, towers the tower, anything else the mine.

@@ paintDunBg
**`paintDunBg(M, kinds)`** creates a 3× canvas and scales the drawing by 3 so the code can work in game coordinates. It has:

- `R`, the seeded generator, with `r(a, b)` (a random number between a and b) and `pk(list)` (a random item);
- `sh`, `pShade`, which lightens or darkens a colour;
- `P`, the map's own palette, so backdrops match the dungeon's colours;
- `hint`, the first monster's home ground, which can choose between variants;
- `glows` and `fx`, collected while painting, for the live effects.

The painting tools (below) come from `dbgTools`, and the painting itself from `DBG_PAINT`, a table with one painter per dungeon kind: `paintDunBg` hands the painter for this kind its tools and values (`k`). Until v3.261 all thirteen painters were cases of one 1,600-line `switch`; as a table each is its own named function, found by its dungeon.

**A vignette** finishes every picture: a radial gradient from clear in the middle to 45% black at the edges darkens the corners, framing the scene and drawing the eye to the fight.

@@ dbgTools
**`dbgTools`**: the painting tools, made for one picture (they share its canvas, its seeded generator and its list of glows):

- `lin(y0, y1, stops)` fills a band with a vertical gradient through any number of colours;
- `poly`, `line` (round-ended, round-jointed) and `ell` draw shapes;
- `glow(x, y, rad, col, a)` paints a soft radial glow, and records it so it also **flickers** live.

**In parts (v3.262).** So that no function runs past 150 lines, `dbgTools` is split into named parts, each a function of its own just below it: `dbgToolsGradients`; `dbgToolsFloors` (a stone or earth floor running back to the horizon); `dbgToolsStalagmites`; `dbgToolsMountains`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "const floor = (c0, c1, lines, lc, opt = {}) => {"
**`floor(c0, c1, lines, lc, opt)`: a floor in perspective.** A gradient from the horizon down, then horizontal lines placed at `(k / lines)^1.7` of the way down. The power makes them bunch up near the horizon and spread out nearer the viewer, as floor tiles do in perspective. With `radial`, lines also run from near the vanishing point `VP` (the centre of the horizon) out to the bottom edge, like the joints of flagstones converging into the distance. Everything is clipped to the floor area.

`pebbles(n, cols)` scatters stones over the floor.

@@ "const rockWall = (y0, y1, base, dark, lite, n = 60) => {"
**`rockWall(y0, y1, base, dark, lite, n)`**: a rough rock wall: horizontal **strata** (bands of slightly different shade), `n` irregular blocks with lit tops, and **cracks** that wander downwards.

@@ "const stalactites = (n, col, lite, maxH = 22) => {"
**`stalactites`** hang from the top; **`stalagmites`** rise from the floor. Each is a tapering polygon with a lighter edge on one side.

@@ "const torch = (x, y, col = '255,170,70') => {"
**`torch(x, y)`**: a bracket, a flame and a warm glow (recorded to flicker).

@@ "const crystal = (x, y, h, c1, c2, lean = 0) => {"
**`crystal(x, y, h, c1, c2, lean)`**: a faceted crystal: a light face and a dark face (two polygons meeting at a ridge), leaning by `lean`, with a glow whose colour is worked out from the crystal's colour (`parseInt(v, 16)` reads each pair of hex digits).

@@ "const cloudBank = (y, col, n = 8, sc = 1) => {"
**`cloudBank(y, col, n, sc)`**: a bank of overlapping ellipses. **`mountains(yb, hmax, col, snow)`**: a range of peaks, each a triangle of random width and height, with a lit side, a shaded side and a snow cap.

@@ "const bones = (x, y, s = 1) => {"
**`bones`** (a skull and crossed bones) and **`ribcage`** (a row of curved ribs), for the Wolf Den.

@@ "dd1(k) {"
### The scenes

**Deepdelve Mine**: a rock wall with a dark **tunnel mouth** going back into the dark (nested ellipses getting darker). A series of **timber frames** recedes into it, each smaller, like a corridor in perspective. **Rails** run into the tunnel, with mine **carts**, torches and drifting dust.

@@ "dd2(k) {"
**Crystal Galleries**: rock, stalactites and **clusters of glowing crystal** at the back and in front, with sparkles.

@@ "dd3(k) {"
**Old Sky Road**: an ancient paved road (with radial joints) under **arches** whose sky-glass glows blue.

@@ "dd4(k) {"
**Fungal Hollow**: giant glowing **mushrooms** in a damp green dark, with drifting **spores**.

@@ "dd5(k) {"
**Magma Depths**: a burning cavern with a **river of lava**, glowing stalactites, and **embers** rising.

@@ "mt1(k) {"
**Frostfang Trail**: a mountain pass under a cold afternoon sky: two ranges of **mountains** (far and near) and clouds.

@@ "mt2(k) {"
**Icy Ledges**: wind-scoured ice above a **sea of cloud**, with ice crystals.

@@ "mt3(k) {"
**Frozen Summit**: a night sky full of stars and an **aurora**: three wide wavy bands of green, cyan and violet, semi-transparent, each a sine wave. A great peak rises at the centre.

@@ "tower(k) {"
**Tower of Aether**: a marble hall with four tall **arched windows**. Through them, the **sky changes with height**: blue for floors 1–25, sunset for 26–50, dusk for 51–75, night for 76–100. Climbing the tower, you watch the day pass. Runes drift up.

@@ "sky(k) {"
**The Sky Tree**: standing on a great **bough** in open air, the trunk behind with bark ridges and moss, mountains and clouds below; or, at the tree's crown (when the monster is from the cloud tops), standing on the clouds. **Leaves** drift by.

@@ "warren(k) {"
**The Rabbit Hole**: a round **earthen burrow**: nested ellipses for the curved walls, a dark hole at the back, 40 stones set in the walls around it, and **roots** hanging down. A variant is lit by moonlight.

@@ "den(k) {"
**The Wolf Den**: a cave with **moonlight** falling through a crack overhead, and **bones** and a **ribcage** on the floor.

@@ "gloam(k) {"
**Gloamhollow Depths**: a drowned **cathedral**: a round **rose window** of violet glass (circles with eight spokes, glowing), Gothic arches, candles and floating **pages**.

@@ dungeonBattleField
**When it's used** (`dungeonBattleField`, a step after every battle starts). For a battle in a dungeon (not one returning to the world map, not a practice simulation), except against a dragon (each has its own lair), the backdrop is painted and kept in `S.dunBg`. The mine's own glows are switched off (this replaces them), and snow falls in the mountain scenes.

@@ "'battleBackdrop',"
**Drawing it.** The battle draws its backdrop with `battleBackdrop()` ([[core/0110-render.js]]); this hooks it to draw the painted canvas, scaled to 256 × 144, while a dungeon battle is on. The glows are drawn after the battle, in the `battleRender` hook.

**Live effects on top:**

- **Glows** flicker using the `'lighter'` mode. Each glow's strength is the product of two sine waves at different speeds, which gives an irregular, candle-like flicker rather than a steady pulse.
- **Particles**, depending on the scene: embers rising, spores floating, sparkles, leaves blowing, dust falling, pages drifting down, runes rising. Each is created with a probability of `dt × rate` per frame, so about `rate` a second whatever the frame rate.
