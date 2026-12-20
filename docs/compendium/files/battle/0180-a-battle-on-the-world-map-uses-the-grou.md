---
title: Painting a field battle's backdrop
summary: Fight on the ground you were standing on, and makeFieldBg, which paints any battleground from its colour set, with special touches for forests, caves, deserts and hills.
shots: battle_goblin_slime_wolf battle_ray_thornhare_scorpion
---
Every battle except the Ember Wyrm's is painted by `makeFieldBg(theme)`, from a colour set in `BGS` ([[battle/0170-battle-backgrounds.js]]). Like the dragon's battleground ([[battle/0090-background.js]]), it's painted once per battle onto the `bg` canvas, with random details so no two fights look identical.

@@ ^
**A beach** set is added: blue sky, sandy ground.

@@ landBg
**Fight where you stand.** Each monster has a home ground (`MON[kind].bg`), but meeting a forest monster on a beach should show the beach. `landBg(b)` looks up the world-map tile under the party (`WORLD.at`, in tiles of `TS` pixels) and returns the matching ground: grass → plains, forest, desert, sand → beach, hills, ash.

It only does this for **land** backgrounds, for battles started on the world map, and not on a ship or boat. A monster whose home is a dungeon, a cave or the sea keeps its own backdrop.

@@ makeFieldBg
**`makeFieldBg(theme)`** paints, back to front:

1. **Sky**: a vertical gradient of the two sky colours.
2. **Clouds** (outdoors): five, each two thin white bars, the shorter on top and offset, which at this size reads as a puffy cloud.
3. **Far hills**: like the dragon's ridges, `|sin|` humps with a faster small sine on top, in the `far` colour.
4. **Forest**: a row of dark triangles along the horizon, every 9 pixels with random heights: a treeline.
5. **Caves**: stalactites instead of sky, downward triangles of random width and length every 5–12 pixels along the top, and 14 glinting specks.
6. **Ground**: a gradient, then 380 speckles in the theme's colours, wider further down (closer to the viewer).
7. **Desert**: six wavy lines across the sand, ripples left by wind.
8. **Hills**: ten rocks, each a dark rectangle with a lighter top edge, so it looks lit from above.
