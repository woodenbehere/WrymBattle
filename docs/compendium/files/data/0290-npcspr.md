---
title: NPCSPR: villager sprites
summary: Letter-map sprites for named people (Inkwell, guards, shopkeepers…) and the shared villager bodies.
---
A data file: plain values only, moved out of the code that uses it so that code reads on its own. The **Connections** tab lists every file that uses it.

@@ ^
**`NPCSPR`** holds the sprites for people in towns: special characters like Inkwell the name-keeper, and kinds of villager. Many entries use a shared body (`VMAP.man`, `woman`, `kid`) with a palette made by `VPAL({ h: hair, t: tunic, p: trousers, s: skin })`, so a crowd needs few maps. Later files add more (`Object.assign(NPCSPR, …)`, for example poker night's four friends). The hand-drawn townsfolk ([[art/2170-hand-drawn-townsfolk.js]]) read these palettes and recognise each kind by its key.
