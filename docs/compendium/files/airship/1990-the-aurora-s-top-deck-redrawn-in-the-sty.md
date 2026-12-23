---
title: The top deck, redrawn (v3.171)
summary: The top deck's layout: a long stepped deck, its crew, the hatch and enterShip. The isometric deck draws it.
---
Version 3.171 rebuilt the top deck in the style of classic 16-bit airships. **Since v3.190 the deck is drawn in isometric** ([[airship/2220-the-aurora-s-top-deck-in-isometric-view.js]]), which reads this file's layout. The flat deck's own drawing (tile art, propellers, the balloon, the ram, the exhausts, the ground seen through the deck and the zoom settings, in this file and 2000 to 2110) never reached the screen after that, and was removed in v3.257.

@@ ^
**The layout** (still used for walking and collisions): a 46 × 22 map with the deck spanning rows 8 to 15, widest in the middle (`SPAN` gives each row's start and end), so the deck is long and stepped like a ship seen from the side. Below it, hull tiles and the keel; the engine house, the funnel, vents, the hatch and the helm, and the crew.

@@ "const L = MAPS.ship_below.links;"
The ladder from below now arrives at the new hatch.

@@ enterShip
**`enterShip()`** (from the map command "Deck") puts you on the top deck, at the entry point. The rail, the funnel and the deck under the exhaust pipes (`ɸ ʉ ʈ ʎ`) are solid; `SHIP_T` marks the ship's own tiles.
