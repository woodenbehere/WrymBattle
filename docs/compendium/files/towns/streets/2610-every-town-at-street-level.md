---
title: Every town at street level
summary: Version 3.220 painted every other town as side-on street scenes too: Valemont, Thornwick, Ironhold, Highmere, Stormhaven and Gloamhollow, each in the style of its land. One painter, driven by data (each town's scenes and doors, and a theme's colours and materials), draws farmland under a windmill, a dwarven cavern of forges, a city of spires, a storm-lashed port and a city underground, plus the airship moored at the dock.
shots: street_v_square street_t_main street_i_plaza street_h_main street_s_square street_g_dock
---
@@ ^
### The towns and their scenes

**`STOWNS`** ([[data/2600-stowns.js]]): for each town, its entry scene, its **theme**, whether it's outdoors, where its thieves' trapdoor is, and its **scenes**. Each scene has a name, the rectangle of the tile map it represents (`rect`), what's off its left and right edges, its doors (map tile and position along the street, as in Coralhaven, [[towns/streets/2540-coralhaven-at-street-level.js]]), and extras (the Sky Road, the airship, lava), plus the kinds of townsfolk and their lines.

**Registering the scenes**: every town's scenes are added to `ST_SCENES` alongside Coralhaven's, marked with their town. Each also gets **spots** where people stop, generated rather than hand-placed: one in front of each door (14 pixels towards the middle), a bench to sit on, a pair to chat, somewhere to sweep, somewhere to reach, and one more; and two **ambient** townsfolk chosen from the town's pool by the scene name's length (a cheap way to vary them between scenes).

@@ "const stTown = () =>"
**`stTown()`**: the street-level town you're in. **`stSceneOf(t, n)`**: which scene a townsperson belongs in: Coralhaven's rule, or for other towns the scene whose map rectangle contains them (or the entry scene).

@@ "let stPaintT = function (id) {"
### The painter

**`stPaintT(id)`** paints any town's scene once at 3×. Its look comes from the theme (`STH`, [[data/2590-sth.js]]): sky colours, ground colours, cobble shades, wall and roof colours, a wall **material** (timber, stone, slate, marble, dark) and a **roof style** (tile, thatch, slate, slab, spire, gothic). Seeded randomness (`dbgRng('stT' + id)`) keeps every scene the same each visit; `pk` picks from a list. `glowAt` records lamps and windows for night-time.

**The backdrop**, by theme:

- **Village and farm**: a blue sky with fluffy clouds, three bands of rolling green hills, a **windmill** whose four sails start at an angle taken from the scene's name, and hedges and fields.

@@ "/* the cavern vault: rock, stalactites, a far glow of forges, hanging chains */"
- **Dwarf** (Ironhold): no sky but a **cavern vault**: 120 rock patches, stalactites hanging down, the distant red glow of forges, and chains.
- **Arcane** (Highmere): a pale violet sky with high clouds, four slender **towers** of different heights in the distance, each with a pointed roof and a glowing orb, and floating diamond-shaped **crystals** that glow at night.
- **Storm** (Stormhaven): nine heavy grey clouds and a dark sea flecked with whitecaps. (The sea is drawn when `sc.sea || R() < 2`; since `R()` is always below 1, that's every scene: a harmless leftover.)
- **Gloam** (Gloamhollow): the cavern of violet lanterns, pointed hat-roofs beyond, and, at the dock, **the Aurora** as seen from her own deck (version 3.226.4): the beige envelope with its seams and rigging, the dark hull with brass portholes, the iron engine house, a gold rail with a gate for the gangway, crates and the wheel, outrigger arms with propellers, mooring lines to the dock posts, and the golden dragon figurehead at the bow.

@@ "/* ---- the ground ---- */"
**The ground**: the same perspective rows as Coralhaven (row position `t²`), but cobbles become **flagstones** (rectangles) in the stone cities, and farmland gets a dirt track, Stormhaven puddles, Gloamhollow glowing cracks, and lava scenes a molten channel.

@@ "/* ---- buildings ---- */"
**The building kit**:

- **`wallTex`**: a wall in the theme's material: **timber framing** (dark beams with diagonal braces over plaster), **stone** courses with staggered joints (with a violet glint for Gloamhollow's dark stone), or polished **marble** with fine veins.

@@ "const roof = (x0, x1, yb, h, c) =>"
- **`roof`**: in the theme's style: a flat **slab**, a pointed **spire**, a steep **gothic** roof with finials, **thatch** (layered straw strokes), or tiles and slates in rows.

@@ "const win = (x, y, w, h) =>"
- **`win`**: a window with its frame, glass, a cross bar and a sill; recorded as a light for the night.
- **`door`**: a door in the theme's wood (violet in Highmere and Gloamhollow); big for a castle or a hall.

@@ "const ICON = {"
- **`ICON`** and **`sign`**: hanging signs for every kind of building: weapons, armour, items, magic, the inn, the guild, the diner, the chapel, the castle, the stable, and so on.

@@ "const n = sc.doors.length,"
**The buildings themselves**: one per door, centred on it. Their width depends on how many share the street (a scene with four doors gets 56-pixel lots; one door, 150), and **big** buildings (castles, halls) are wider and taller. Houses and barns sit lower. Each building's wall and roof colour is picked from the theme's lists by its position, so neighbours differ. **Barns** are red planks with a white cross-braced door. Then the door and sign.

Last come the things that aren't houses: `paintStreetMurals` and `paintStreetLift` ([[towns/streets/3160-things-in-the-street-you-can-use.js]]).

@@ "/* ---- fixtures ---- */"
**Fixtures**: the rubble blocking the **Sky Road** in Ironhold (until it's blasted), with glowing crystals in it.

@@ "/* ---- props on the street ---- */"
**Props**, by theme: benches, barrels and street **lamps** (glowing at night); hay bales, a cart and fences in the farmland; an anvil, a mine cart and glowing crystals in Ironhold; posts topped with glowing violet orbs and a faint rune circle on the ground in Highmere; two **lightning rods**, a barrel and a stack of planks in Stormhaven; tall violet lantern posts and floating motes of light in Gloamhollow. Finally a soft shadow at the foot of the buildings, and a dim wash for underground towns (not `outdoor`).

@@ "'stPaint',"
`stPaint` hands every scene that isn't Coralhaven's to `stPaintT`. (The `|` split strips any suffix the cache key added.)

@@ "layer('castleRender', 'coralhaven@14915'"
### Town-wide animation

Drawn over every street except Coralhaven's (which has its own):

- **Stormhaven**: 60 slanting **rain** streaks, and a **lightning** flash twice in quick succession every 6/0.7 ≈ 8.6 seconds (two short windows in the cycle).
- **Ironhold**: **embers** rising from the forges, fading as they climb, each a slightly different orange.
- **Gloamhollow** and **Highmere**: slow motes of light drifting up, fading in and out (`sin(u × π)`), violet or white.
- **Elsewhere** by day: three **birds** (dark "m" shapes with flapping wingtips).

@@ streetFixtures
**Walking up to things** (`streetFixtures`, called by `castleUpdate` after each step): pushing up at the middle of a scene with the Sky Road rubble or the airship (and not at a door) does what walking into it on the map would: the rubble is examined (by interacting with its map tile, 16, 7), and the airship's landing talks to you.

@@ stPaintT
**`stPaintT`**, in parts (v3.262). So that no function runs past 150 lines, `stPaintT` is split into named parts, each a function of its own just below it: `stPaintTScenery`; `stPaintTRoof`; `stPaintTSetup`; `stPaintTHelpers`; `stPaintTVillageFarm`; `stPaintTDwarf` (the cavern vault: rock, stalactites, a far glow of forges, hanging chains); `stPaintTArcane`; `stPaintTStorm`; `stPaintTAurora` (the Aurora as she looks from her own deck — beige envelope, dark hull with brass portholes, gold rails, the iron cabin, a golden dragon at the bow, and her propellers); `stPaintTShipRail`; `stPaintTShipRigging`; `stPaintTShipLights`; `stPaintTGround` (---- the ground ----); `stPaintTSpire`; `stPaintTGothic`; `stPaintTOther`; `stPaintTWindows`; `stPaintTShopIcons`; `stPaintTSigns`; `stPaintTFixtures` (---- fixtures ----); `stPaintTVillageProps`; `stPaintTGloamProps`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.
