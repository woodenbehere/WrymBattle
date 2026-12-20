---
title: Towns: street scenes
summary: Since version 3.217 every town is drawn as side-on painted street scenes in the style of the old point-and-click adventure games: perspective cobbles, shop fronts and doors, townsfolk going about their day, night lighting, and moving parts.
shots: street_quay street_v_square street_i_west street_g_dock
---
The tile map of each town still exists; the street scenes are a **view** of it. Each scene knows which doors (map tiles) it shows and where along the street they are, so walking up into a doorway does exactly what walking into that door tile would ([[towns/streets/2540-coralhaven-at-street-level.js]]).

**In order of how they build up:**

1. **Coralhaven** first: the scene data, the painter (sky, sea, perspective cobbles, buildings), movement with perspective scaling, and night lighting where people are lit separately from the street: [[towns/streets/2540-coralhaven-at-street-level.js]]. Its third street came just before: [[towns/streets/2530-coralhaven-grows-a-third-street.js]].
2. **Vesh's night** at street level: watchmen whose lanterns show how far they can see: [[towns/streets/2550-vesh-s-night-in-coralhaven-at-street-lev.js]].
3. **Townsfolk**: walking between spots and doing things there, the statues of Joseph and Mary, gulls and smoke: [[towns/streets/2580-living-coralhaven.js]].
4. **Every other town**, one painter driven by data and themes: [[towns/streets/2610-every-town-at-street-level.js]]; dressed with set pieces in [[towns/streets/2620-richer-towns.js]]; animated by [[towns/streets/2630-street-animations-fountain-spray-smoke.js]].
5. **Who lives where**: Highmere's wizards and Gloamhollow's black mages ([[towns/streets/2740-highmere-is-a-city-of-wizards.js]], [[towns/streets/2750-gloamhollow-the-city-underground-is-all.js]]).
6. **Tidying up**: props you can't stand in, route planning around them, going home at dusk ([[towns/streets/3010-tidy-streets.js]]); sweepers holding their brooms ([[towns/streets/3020-street-sweepers-hold-their-brooms.js]]).

[[towns/streets/0490-at-dusk-villagers-in-view-walk-off.js]] is older than the streets (the folder name comes from what it touches): townsfolk walking off screen at dusk on the tile maps, and a few other pieces.

Everything is painted once per scene into a cached canvas at 3× and drawn scaled each frame, with only the moving parts and people drawn fresh: see the chapter on hand-drawn art for why.
