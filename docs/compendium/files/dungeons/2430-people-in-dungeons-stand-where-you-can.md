---
title: People in dungeons stand where you can see them
summary: Anyone who would be hidden behind a wall in the isometric view steps out to the nearest open floor.
---
In the isometric view, walls in front of a tile hide whatever stands on it. A villager placed against a wall in a dungeon (where the flat map had them) could vanish. Version 3.208.2 moves them.

@@ ^
After each dungeon build:

- **`floor`**: the map's commonest floor letter.
- **`open(x, y)`**: the tiles in front of a spot (the six tiles towards the viewer: right, below, diagonally and two further) are all free of walls, so nothing would cover someone standing there.
- **Moving people.** For each person (not monsters or bosses, and only once, `_seenSpot`) who isn't standing in the open, a **breadth-first search** over floor tiles finds the nearest plain, open tile that isn't the hero's and isn't taken by someone else, and they move there.
