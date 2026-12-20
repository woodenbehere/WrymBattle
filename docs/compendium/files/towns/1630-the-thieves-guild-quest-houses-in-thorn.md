---
title: New cottages for the thieves' quest items
summary: When two houses that held thieves'-guild quest items became Hero's Diners, Thornwick and Highmere each gained a new cottage, and the quest items moved into them.
shots: map_town map_highmere
---
@@ ^
**`addCottage(id, b, text)`** adds a building to a town:

- **The map**: its `build` is wrapped to mark the building's tiles as solid, put a door on its bottom row, and add it to the buildings list (once).
- **The door**: by day it shows `text` (what you see looking in); at night Vesh picks its lock, since every house door is a house he can break into ([[towns/0430-day-and-night-vesh-s-night-work-the-thie.js]]).
- **`M.grid = null`** forgets any cached grid so the map is rebuilt.
- **Anyone standing where the cottage now is**, by day or night, is moved two tiles to the side of the door and above it.

@@ "addCottage('town',"
**The two cottages**: a farmer's cottage in Thornwick and a magus's in Highmere.

@@ "delete QUEST_SPOT['h_town_5_13'];"
**The quest items move**: a house's id comes from its door tile (`h_town_19_15`: Thornwick, door at 19, 15), so the Mayor's Ledger and the Moonlit Scroll are now found in the new cottages.
