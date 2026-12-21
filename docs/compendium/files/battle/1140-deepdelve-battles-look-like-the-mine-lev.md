---
title: Mine battles look like the mine
summary: Battles in each Deepdelve level are decorated to match it: timber supports and a lantern, glowing crystals, carved Sky Folk walls, giant mushrooms or lava, with mine rails and carts, and soft glows that pulse during the fight.
---
A battle's backdrop is normally painted from its colour set ([[battle/0180-a-battle-on-the-world-map-uses-the-grou.js]]). Version 3.60 adds a second layer for the Deepdelve mine: details painted on top of the cave backdrop to match the level you're on, plus **glows** drawn live every frame.

@@ ^
**`MINE_BASE`**: which cave backdrop each level starts from (the deep cave, the crystal cave or the magma cave).

@@ mCrystal
**`mCrystal(b, x, y, h, col, lite)`**: a crystal cluster. First a soft radial glow in the crystal's colour (the colour `rgb(…)` is turned into `rgba(…, .35)` by editing the text). Then three shards: a tall central one and two shorter ones leaning out (polygons), and a light streak down the middle shard for a reflection.

@@ mRails
**`mRails(b, y, broken)`**: mine rails: wooden sleepers every 9 pixels, two steel rails (one pixel at a time, so gaps can be left) and a lighter highlight every 4 pixels. `broken(x)` returns true where the track is broken or buried, so each level's rails can have their own gaps.

@@ mCart
**`mCart(b, x, y, tip, load)`**: a mine cart, drawn around its own centre after moving the canvas to `(x, y)` and **rotating** by `tip`, so a cart can sit tilted, half off the rails. A wooden body with a lighter rim and a band, iron corners, an optional load of ore lumps in the given colours, and two wheels with hubs. `save`/`restore` put the canvas back afterwards.

@@ mBeam
**`mBeam(b, x)`**: a timber support post, with a dark edge for shading.

@@ decorateMine
**`decorateMine(id)`** paints on top of the backdrop and collects a list of **glows** (`S.mineGlow`) to animate. The helper `add` paints a crystal and adds its glow, with its tip for a sparkle. The four crystal colours are cyan, violet, orange and green.

- **Level 1, the old mine**: two timber supports with a crossbeam, a **lantern** hanging from it (with a warm glow), broken rails, an empty cart tipped over and a cart full of ore, and a few cyan crystals.

@@ "} else if (id === 'dd2') {"
- **Level 2, the crystal caves**: eight crystals along the floor in cyan and violet, and three hanging from the ceiling. These reuse `mCrystal` with the canvas **flipped upside down** (`scale(1, -1)`), so no extra drawing code is needed. A cart of crystals sits tilted on broken rails.
- **Level 3, the Sky Folk road**: carved stone panels (outlined rectangles) whose **windows** glow blue. Each pane is lit or dark depending on `cRand`, so the pattern is fixed but irregular.
- **Level 4, the fungal cave**: four giant mushrooms (pale stalks, half-ellipse caps in teal, violet or pink, each glowing).
- **Level 5, the magma cave**: seven glowing **lava cracks** (random wandering lines), a pool of lava along the back (an orange-to-red gradient) with two big orange glows, and orange crystals.

@@ mineBattleField
**When it applies** (`mineBattleField`, a step after every battle starts). Only for battles inside Deepdelve (not ones that return to the world map), not in a practice simulation, and not against Gravemaw, the earth dragon (its lair has its own look). The cave backdrop is repainted and decorated.

@@ "'battleRender',"
**Glows, live.** The decorations are painted once, but the glows are drawn every frame on top, using the `'lighter'` compositing mode, which **adds** colours together (like light, so glows brighten what's under them rather than covering it). Each glow is a radial gradient whose strength pulses with its own sine wave, and at the brightest moment of the pulse a white pixel **sparkles** at the crystal's tip.
