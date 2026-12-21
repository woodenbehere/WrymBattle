---
title: The farm buildings seen from outside
summary: Version 3.125 gave the coop, barn, rabbitry, aviary and greenhouse their own look on the homestead map: each painted pixel by pixel with a roof that narrows row by row, walls, doors and details.
shots: map_farm
---
@@ ^
**`drawFarmBuilding(c, b)`**: paints one building onto the farm's map texture. A few darker flecks of dirt are scattered over its footprint first (placed with the `(k × 37) % width` trick). Then, by kind:

- **The coop**: a reddish-brown **roof** drawn row by row, each row indented a little more than the one below (`ins`, 1.1 pixels per row), so it slopes up from both sides; darker every fourth row for the shingle courses. Plank walls, a door, a **sign** with a hen and an egg on it, a little window, and the **pop hole** with a hen peeking out and a ramp down to the ground.
- **The barn**: a classic **gambrel roof** in grey slate. Its upper part is shallow (the indent shrinks half a pixel per row) and its lower part steep (11 pixels over 16 rows), which gives the barn's two-slope shape. Red board-and-batten walls, a white X on the hayloft door, big double doors with white cross braces, and windows.
- **The rabbitry**: a green roof, wooden walls and two rows of hutch windows.
- **The aviary**: a grey roof and iron-barred windows.
- **The greenhouse**: green plants seen inside first, then the **glass**: a pale roof with white edges, glazing bars running up to the ridge (each bar's top worked out from how close it is to an edge, so the bars follow the roof's slope), and the plants seen through translucent panes (`globalAlpha` 0.4).

@@ drawFarmBuilding
**`drawFarmBuilding`**, in parts (v3.262). So that no function runs past 150 lines, `drawFarmBuilding` is split into named parts, each a function of its own just below it: `drawFarmBuildingWalls`; `drawFarmBuildingRoof`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.
