---
title: The top deck, redrawn (v3.171)
summary: A longer, stepped deck in the style of the 16-bit-era airships, its tiles, propellers and camera. The layout is still used; the drawing was replaced by the isometric deck in v3.190 and no longer shows.
---
Version 3.171 rebuilt the top deck in the style of classic 16-bit airships. **Since v3.190 the deck is drawn in isometric** ([[airship/2220-the-aurora-s-top-deck-in-isometric-view.js]]), whose drawing layer runs first and doesn't pass the call on. So of this file, only the **layout** and `enterShip` still matter; the tile art, propellers and camera below never reach the screen (see Optimizations & corrections).

@@ ^
**The layout** (still used for walking and collisions): a 46 × 22 map with the deck spanning rows 8 to 15, widest in the middle (`SPAN` gives each row's start and end), so the deck is long and stepped like a ship seen from the side. Below it, hull tiles and the keel; the engine house, the funnel, vents, the hatch and the helm, and the crew.

@@ "const L = MAPS.ship_below.links;"
The ladder from below now arrives at the new hatch.

@@ "enterShip = function () {"
`enterShip` puts you at the new entry point.

@@ "'drawExtraTile',"
**Tile art** for the flat deck: slate-blue planks, a brass balustrade, the hull with portholes, the engine house and so on. It still runs when the map's texture is painted, but that texture isn't shown on this deck any more.

@@ "// #region propellers turning under the keel"
**Propellers** (not drawn now): each one's three blades turn round an ellipse (cosine for x, a squashed sine for y), the blades on the near side (`sin > 0`) drawn lighter.

@@ "// #region aim the camera a little low"
**Camera** (not used now): aimed 40 pixels low, so the hull shows below the rail.
