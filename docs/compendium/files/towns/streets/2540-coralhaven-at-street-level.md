---
title: Coralhaven at street level
summary: Version 3.217 changed how towns look: instead of a map seen from above, Coralhaven became four hand-painted side-on street scenes, in the style of the old point-and-click adventure games. You walk along a cobbled street with perspective, past shop fronts and doors, to the edge of the scene and into the next. This file holds the scene layout, the painter, movement, and drawing with night lighting.
shots: street_quay street_chapel street_north street_south
---
@@ ^
### The scenes

The town's tile map still exists underneath (doors, people and their positions are all defined on it), but what you **see** and walk in is a painted street.

**`ST_FLOOR`** (98): the screen row where the street meets the buildings: the **horizon** of the walkable area. **`ST_BOT`** (141): the bottom of the screen.

**`ST_SCENES`**: Coralhaven's four streets, each with its name, what lies off its **left**, **right** and **bottom** edges, and its **doors**: each door's tile on the map (`k`, such as `'4,14'`) and where it is along the painted street (`x`, in screen pixels), with what kind of building it is (inn, guild, diner, chapel, shops, houses). The Quay leads off the bottom (out of town) and has the sea behind it.

@@ "const ST_OF_NPC = n =>"
**`ST_OF_NPC(n)`**: which street a townsperson belongs on, from their map position (north of row 8, south of row 17, west of x = 14 on the quay, otherwise by the chapel); remembered in `n._stS`.

**`ST`**: the street state: which scene, where you stand on it (`x`, `y` in screen pixels), and a cache of painted scenes. **`stActive()`**: are we in a town drawn at street level (listed in `STOWNS`, which [[towns/streets/2610-every-town-at-street-level.js]] fills) and not in a cutscene?

@@ stDoorPos
**`stDoorPos(k)`**: which scene contains the door on map tile `k`, so coming out of a building puts you in front of the right door.

@@ stPaint
### Painting a scene

**`stPaint(id)`** paints a whole scene once, at 3× resolution, into a canvas that's cached. It uses a **seeded random generator** (`dbgRng('st' + id)`), so every cobble and crack lands in the same place every time, and small helpers: `rect`, `ell`, `poly`, `line`. It also collects a list of **lights** (windows and lanterns, with positions and radii) for night-time.

**In parts (v3.262).** So that no function runs past 150 lines, `stPaint` is split into named parts, each a function of its own just below it: `stPaintCanvas`; `stPaintHelpers`; `stPaintWindows`; `stPaintRoofs`; `stPaintTimberHouses`; `stPaintQuay` (the open harbour behind, a pier and the lighthouse); `stPaintChapel` (the Hero's Diner and the Chapel of the Tide, with Joseph and Mary among the flowers); `stPaintOther` (north and south streets: four lots, shops and homes mixed); `stPaintPalmsSceneEdges` (palms at the scene edges). Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "/* sky */"
**The sky**: a vertical gradient, with soft clouds.

@@ "/* the sea glimpsed between buildings */"
**The sea**, visible in the gaps between buildings, with lighter wave lines.

@@ "/* the street: sandy cobbles with perspective */"
**The street, with perspective**: 14 rows of cobbles from the horizon down to the bottom. A row's position is `ST_FLOOR + height × t²` (with `t` from 0 to 1): squaring `t` bunches the far rows together near the horizon and spreads the near ones out, which is how perspective works. Each cobble's size grows with `t` too (from 2.4 to 7.4 pixels wide), alternate rows are offset by half a cobble, and four sandy shades are mixed. Pale grains of sand are sprinkled over it.

@@ "const coral = (x, y, w, h, c) =>"
**The building kit**:

- **`coral`**: a wall of whitewashed coral stone, with random flecks.
- **`win`**: a window with shutters, a sill and maybe a flower box.
- **`port`**: a round porthole window, for narrow buildings.
- **`door`**: an arched wooden door with planks, a handle and a step.
- **`sign`**: a hanging sign on an iron bracket, with an icon drawn on it.
- **`roofTile`**: a roof of curved terracotta tiles in rows (or a flat roof).
- **`chimney`**: a little chimney.

@@ "const ICON = {"
**`ICON`**: what's painted on each sign: crossed swords, a blue shield, a potion bottle, a star for magic, a tankard for the inn, crossed swords on a shield for the guild.

@@ "const shop = (x0, w, wall, roof, kind, o = {}) =>"
**`shop(x0, w, wall, roof, kind, o)`**: a whole building front: the coral wall, optionally a **timber gallery** (a balcony with railings) or an **overhanging upper floor** on brackets, the roof, a chimney, two windows (or a porthole if narrow), an **awning** in stripes, the door, and the sign.

@@ "/* ---------- per-scene layout ---------- */"
**Each scene's layout**:

- **The Quay**: the inn and the guild hall, with the open harbour behind: a pier with boats, the **lighthouse**, nets, crates and an anchor.
- **Chapel Square**: the Hero's Diner, and the **Chapel of the Tide** in full: white walls, a bell tower, stained glass, steps, and the two statues in their niches among the flower beds (later made into real gardens: [[towns/2960-st-joseph-s-lily-garden-and-our-lady-s.js]]).
- **North Street** and **South Street**: four lots each, shops and homes mixed, with different roofs, galleries and awnings.

@@ "/* palms at the scene edges */"
**Palms** at the scene edges (a curved trunk and fronds), and a soft shadow at the foot of the buildings, darkening the street just below the horizon.

@@ stPlace
### Moving around

**`stPlace(pos)`**: on entering the town, which scene to show and where to stand: coming out of a building, in front of its door (found with `stDoorPos`); otherwise the town's entry scene, at the bottom.

At night, Vesh coming up out of a thieves' guild stands by its **trapdoor**, not at the town gate (v3.272).

@@ stGo
**`stGo(to, side)`**: walking off a scene's edge: `leave` exits the town; `link:` goes through a map link (such as Gloamhollow's landing); otherwise the next scene, entering from the opposite edge, with its name shown.

While Vesh is out alone at night (`S.flags.solo`), the ways out of town are closed to him, links included, as they were on the old maps.

@@ stNPCs
**`stNPCs()`**: the townsfolk on this street (not guards). **`stNpcPos(n)`**: where they stand. Their real map position doesn't fit a side-on street, so it's turned into a believable spot using **hashes** of their tile (`(x × 53 + y × 29) % 216` across, and depth from another hash), moved aside if it's in front of a door. Statues (invisible `blank` people) go to their niches. The result is cached per scene, so they don't jump around.

@@ "const stScale = y =>"
**`stScale(y)`**: perspective scale. People at the horizon are drawn 1.35 times normal size, growing to 2.25 at the bottom of the screen: nearer means bigger.

@@ streetWalk
**Each frame** (`streetWalk`, which `castleUpdate` uses in place of the tile movement):

- **Walking**: arrow keys or the touch joystick, at a speed that scales with perspective (you cross the street faster up close), with vertical movement × 0.75 (depth is foreshortened). The walking pose faces back, front or sideways depending on the direction.
- **Edges**: off the left, right or bottom into the next scene (or a stop).
- **Doors**: you can't walk above the horizon; pushing up at it in front of a door (within 8 pixels) **enters** it, by doing exactly what walking into that door tile on the map would do (`interact`), so every door works without extra code. At most once every 1.4 seconds per door. A house's description shows by day.
- **People**: walking into someone talks to them, and pushes you back out to 9 pixels away (an ellipse, since depth is squashed by 1.6), so you can't walk through them.

@@ stFigCtx
**`stFigCtx()`**: a spare canvas the size of the screen, cleared each frame, for drawing the people separately at night (see below). It's created once and reused, and gets the same transform as the main canvas.

@@ "layer('castleRender', 'coralhaven@14451'"
### Drawing

A [[hooks-and-layers|layer]] on `castleRender` that replaces the tile view when a street is active:

1. **The scene**: the cached painting (a separate cache entry after the harbour is blasted, `S.flags.blasted`), drawn smoothly scaled from its 3× resolution.
2. **Animations** (`stAnims`: the fountain, smoke, flags) and **waves** sliding along the sea.
3. **Dusk and night**: a dark blue wash in proportion to how dark it is, then every window and lantern's **glow** added with `lighter` compositing; on the Quay, the **lighthouse beam** sweeps round: a long thin triangle from the lamp whose angle turns with time, squashed vertically (× 40 instead of × 180) so it looks like it's turning in a flat circle seen from the side.
4. **The people**, sorted by their `y` (further up the street = further away = drawn first): the extra street folk (`stFolk`, [[towns/streets/2580-living-coralhaven.js]]), the townsfolk, and your leading hero, each drawn with `isoPerson` at their perspective scale. The hero's screen position is saved for speech bubbles.
5. **People at night**: they were drawn on their own canvas. It's darkened with **`source-atop`** compositing, which paints only where there's already something (the people), so the darkness doesn't spread to empty space. Then a warm glow is added the same way near every lamp, so someone standing by a lit window catches its light. Then that canvas is laid over the street. Before this, lamplight seemed to shine *through* people.
6. **Arrows** bobbing at the edges that lead somewhere.

The camera offset is zero: the scene always fills the screen.
