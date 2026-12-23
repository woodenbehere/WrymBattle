---
title: The Aurora's top deck in isometric
summary: Version 3.190 draws the top deck as a 3D model high above the real world: a hull built from its outline, planks, hatch, railings, a golden dragon figurehead, lift propellers, exhausts and a balloon whose outline is a convex hull of its cross-sections; the ground below made by un-projecting the minimap; and climbing through the hatch.
shots: map_ship_top
---
This file draws the top deck (laid out in [[airship/1990-the-aurora-s-top-deck-redrawn-in-the-sty.js]]) in an **isometric** view, using the same projection as the rest of the game ([[maps-and-isometric|Maps and the isometric view]]): tile `(X, Z)` at height `Y` goes to `((X − Z) × 10, (X + Z) × 5 − Y × 9)`. It's one of the most elaborate pieces of drawing code in the game.

@@ ^
**Constants.** `SH_A`, `SH_B`, `SH_C` are the projection's numbers. `SH_X0`, `SH_Z0` are the deck map's offset. `SH_WX0` … `SH_WH` give the painted picture's bounds in projected space. `shP` projects a point; `shDeck(gx, gy)` tests whether a map tile is deck (not sky).

@@ shipPaint
**`shipPaint()`** paints the whole ship **once**, in pieces, at high resolution. Each piece is a separate canvas with a depth, so the crew can be sorted in front of or behind it. The painting kit:

- `box` draws three faces of a cuboid (right side darker, top lighter);
- `q` draws a projected polygon;
- helpers place round things (portholes, hubs) on faces of constant Z or X.

**In parts (v3.262).** So that no function runs past 150 lines, `shipPaint` is split into named parts, each a function of its own just below it: `shipPaintSetup`; `shipPaintDecks`; `shipPaintEdges`; `shipPaintKeel` (keel); `shipPaintHatch` (the hatch: a raised coaming round a dark hole (the ladder is drawn live, so it can vanish into the dark)); `shipPaintBowScrollwork`; `shipPaintSkull`; `shipPaintStern`; `shipPaintPropellers` (four lift propellers on outriggers: an arm runs straight out from each side of the hull, then straight down to the rotor hub); `shipPaintEngineHouse`; `shipPaintRails`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "/* the deck's outline: each row's ends joined by diagonals, so the bow and stern taper smoothly instead of stepping */"
**The hull from the outline.** The deck's shape comes from the map: for each row, where the deck starts and ends. Joining each row's ends to the next with **diagonals** makes the bow and stern taper smoothly instead of in steps. From that outline:

- **the keel** underneath;
- **hull sides** on every edge facing the viewer, planked, with a gilt rail and round brass portholes;
- **deck planks** running fore and aft, clipped to the outline.

@@ "/* vents */"
**On deck**: vents, and **the hatch**, a raised coaming round a dark well, with its two far walls showing and frame boards around the rim. The ladder is drawn live, so the hero can sink into it.

@@ "/* the far railings follow the outline's far edges */"
**The far railings** follow the outline's far edges (the near ones are drawn last, posts only, so they never hide anyone).

@@ "/* the dragon figurehead, cut out so it sits in front of the bow rail */"
**The figurehead**: a brass **dragon** on a riveted collar, a fluted spike thrust forward like a tongue of flame, gilt scrollwork, a scaled neck rising from the collar with a crest of fins, a horned head with an open jaw, teeth and a ruby eye (matching the dragon at the dock).

@@ "/* the stern drive: a long shaft out of the hull on a bracket (the big propeller turns live behind it) */"
**Machinery**:

- the stern drive's shaft;
- **four lift propellers** on outriggers (arms straight out from each side, then down to the rotor hubs);
- **twin exhaust pipes** from the engine house to the stern, turning down through a 90° elbow;
- the engine house, crates and the **helm** (a wheel of eight spokes), each a separate piece so the crew can walk in front of or behind them.

@@ "/* the balloon overhead: one smooth envelope (its outline is the hull of every cross-section), lit from above, with gore seams */"
**The balloon.** The envelope is a solid of revolution: along its length `x`, the radius follows `rAt(x)`, a half-ellipse (`√(1 − u²)`), so it's round in the middle and pointed at the ends. To draw its outline in 3D:

1. **Rings:** for every quarter tile along it, a ring of 32 points around the circle is projected.
2. **The outline:** `hull(pts)` finds the **convex hull** of all those points. It uses Andrew's **monotone chain** algorithm: sort the points, then build the lower and upper boundaries, dropping any point that would make a clockwise turn (tested with the cross product `cr`). The hull of all the cross-sections is exactly the silhouette of the smooth envelope, from any angle.
3. **Shading:** hulls of only the upper parts of each ring (`sin θ > −0.35`, `> 0.25`, `> 0.62`) give nested, lighter regions, so the balloon looks lit from above.
4. **Details:** **gore seams** (lines round the body every 2.7 tiles), three lengthwise seams, and four fittings underneath for the rigging.

@@ "/* rigging: from each rail post to a fitting on the envelope's belly */"
**Rigging**: ropes from each rail post up to the fittings.

@@ shipGround
### The ground far below

**`shipGround()`** paints what you see over the side. It first makes sure the world map's picture is finished (`worldPicture()`), because that's where the ground's colours come from. For every pixel of a large canvas, it works the isometric projection **backwards** (from screen position back to a point on the ground, `Xg = (uu + vv)/2`, `Zg = (vv − uu)/2`), scales by how high the ship is (`cs`), and reads the colour of the **minimap** at that world tile (the minimap is one pixel per tile). Each colour is blended 36% towards pale blue for haze. The result: the real world, seen from above at an angle, under the ship. It's repainted when the ship has moved more than 6 tiles.

@@ shipRender
**`shipRender()`**, every frame:

- **The camera** follows the hero, or the hatch while climbing, clamped to the picture.
- **The ground** slides at half the camera's speed (parallax), darker at night, with clouds drifting past.
- **Propellers:** the stern propeller turns behind its shaft, the exhausts breathe puffs, and the lift propellers spin.
- **The hatch ladder:** two rails standing out of the hole.
- **The crew and the hero** are sorted by depth with the engine house, crates and helm. While **climbing through the hatch**, the hero sinks into the hole (clipped at the rim) or rises out of it and steps off.
- **The front layers:** the near railings, the near-side rigging, then the balloon over the rope ends.

**In parts (v3.262).** So that no function runs past 150 lines, `shipRender` is split into named parts, each a function of its own just below it: `shipRenderSetup`; `shipRenderCameraClouds`; `shipRenderPropellers`; `shipRenderPeople`; `shipRenderBalloonRopes`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "MAPS.ship_top.isoShip = true;"
**Taking over.** The deck always uses high-resolution drawing and doesn't zoom. Its drawing layer runs **first** and doesn't pass the call on, which is why the older flat deck code no longer runs.

@@ shipHatchClimb
**The hatch** (`shipHatchClimb`, which `castleUpdate` checks before a step on the deck). While climbing, movement pauses for 0.9 seconds, then (going down) the lower deck is entered.

@@ "// #region climbing down: sink into the hatch first, then go below; coming up: rise out…"
**Climbing.** Taking the ladder down first starts the sinking animation, and only then changes map. Coming up starts the rising animation. Leaving the ship frees the painted pictures (`SHIPART`, `SHIPGROUND`), which are large. While moving, `IM.iso = 'ship'` makes the movement code use isometric directions.
