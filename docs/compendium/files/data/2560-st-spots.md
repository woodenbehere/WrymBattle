---
title: ST_SPOTS: where people stand in the streets
summary: For each street scene, the spots where townsfolk stand and what they do there.
---
A data file: plain values only, moved out of the code that uses it so that code reads on its own. The **Connections** tab lists every file that uses it.

@@ ^
**`ST_SPOTS`** gives each street-level scene its spots for townsfolk: a position (`x`, `y` in the scene), an activity (`act`: fishing off the quay, reaching for something, sitting, sweeping…) and which way they face. The living streets ([[towns/streets/2580-living-coralhaven.js]]) send people to these spots.
