---
title: Battle backgrounds by land
summary: The colour sets for battles on each kind of land (plains, forest, desert, hills, ash fields and the vault).
---
**`BGS`** holds a colour set for each kind of battleground, used by `makeFieldBg` ([[battle/0180-a-battle-on-the-world-map-uses-the-grou.js]]) to paint the backdrop:

- `sky`: the top and bottom colours of the sky's gradient;
- `far`: the distant hills;
- `g`: the ground's gradient, near the horizon and at the bottom;
- `spk`: the colours of the speckles scattered on the ground (grass, sand, stones).

A set can also say `cave: true` (added later for dungeons), which swaps clouds for stalactites.

@@ ^
The original four: plains, forest, desert and hills.

@@ "Object.assign(BGS, {"
Added later: the **ash** fields around the volcano (red sky, grey ground with ember-orange specks) and the **vault**.

Each monster in `MON` names its home ground in `bg`.
