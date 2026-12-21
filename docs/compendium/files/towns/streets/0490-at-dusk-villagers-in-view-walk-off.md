---
title: Townsfolk walk home at dusk, and other pieces
summary: At dusk, townsfolk you can see walk off the screen before vanishing (found with a breadth-first search for the nearest way out of view), and at dawn they're back. Also the thieves' guild doorman and his secret sign, the boat moored beside the pier, fishing that's better in rain and under a full moon (with its weather drawing), and the canvas zoom.
shots: map_village map_town
---
@@ ^
### Walking home at dusk

When evening comes (`homeTime`), townsfolk used to simply disappear. Now those **on screen** walk off it first; those off screen just go.

**`exitPath(n, cx, cy, doors)`**: the shortest walk for person `n` to any tile that's **out of view** (more than 12 pixels past the screen's edge) or at the map's edge. It's a **breadth-first search**: from the person's tile, visit neighbours in order of distance (a queue), skipping walls, doorways, the hero's tile and other people, and remembering for each tile which tile it was reached from (`prev`). The first tile that's out of view is the nearest; following `prev` backwards from it gives the path, reversed with `unshift`.

If there's no way out of view (in a small room the whole map fits on screen), the function calls itself again looking instead for a tile **next to a door** or exit, so the person heads for a door. (The fifth argument, read through `arguments[4]`, marks that first, internal attempt.) The search gives up after 4,000 tiles.

@@ "wn2 =>"
**Each frame** (`wanderNPCs`):

- **Dusk falls** (home time has just begun): each townsperson on screen is marked `_leaving`, stops wandering, and gets a path out of view, starting after a random delay of up to 0.6 seconds, so they don't all set off at once. Each also has a fallback direction: towards the nearest screen edge. Those off screen are marked `_gone`.
- **Dawn**: everyone who left is put back on their starting tile (`_sx`, `_sy`) with their wandering restored.
- **Walking off**: a step every 0.05 seconds (with the sprite sliding between tiles). If the next tile is blocked, wait 0.25 seconds; after six waits, find a new path. Without a path, walk towards the screen edge, side-stepping obstacles, giving up after 12 tries. Anyone who reaches the edge of the view or the map is gone.

@@ "ei7 =>"
Entering a map resets everyone to their starting tile, gone if it's already evening.

@@ "layer('tickClock', 'castle@3810'"
The moment dusk falls in a town (not during Vesh's night), a line says so.

@@ "const SIGNS = ["
### The doorman's sign

**`SIGNS`**: hand gestures. **`thiefSign()`**: the first time you enter a thieves' guild, the doorman shows you three, chosen at random (`shuffled`, a fair Fisher–Yates shuffle, [[core/0080-helpers-timing-fx-particles.js]]) and saved. Every later visit, you must repeat them: for each, four gestures are offered (the right one is put in if the random four don't include it), and one wrong answer gets you thrown out through the trapdoor.

@@ "pb0 =>"
### The boat at the pier

`placeBoat`: the sailing ship ([[towns/0400-castle-arcanum-highmere-the-isle-of-aeth.js]]) is moored on a **water tile beside** the end of the pier (trying one side, then the other, by turning the pier's direction a quarter turn: `[dy, dx]`), instead of on top of the pier, and faces the right way.

@@ "const fishBoost = () =>"
### Fishing, weather and the moon

**`fishBoost()`**: 1 for rain, plus 1 at night within a day of the **full moon** (`moonIx()` counts the lunar cycle; 7 is full). Fishing ([[minigames/fishing/0420-fishing-at-sea.js]]) uses it for more fish, more schools, and a gentler line. **`fishSky()`**: the sky gradient for the fishing view: deep blue on a clear night, grey for rain and storms, pale for clouds.

@@ "fr0 =>"
**Drawing the weather over the fishing view** (`fishRender`):

- **Night**: a dark wash, twinkling stars when clear, and the **moon in its phase**. For every pixel of a disc of radius 6, the terminator (the line between light and dark) is at `x = cos(phase × 2π) × half-width` for that row; pixels on one side are lit (the right side while waxing, the left while waning). Red under a Blood Moon.
- **Clouds** drifting across (faster in a storm).
- **Winter snow** falling and melting into the water with little rings; otherwise **rain**, splashes on the surface and a darker sea.
- **Lightning** flashes in storms, and when the fish are biting more, their positions glint.

This is no longer shown: the hand-drawn fishing ([[minigames/fishing/2130-hand-drawn-fishing.js]]) replaced `fishRender` outright, with its own weather. See Optimizations & corrections.

@@ fishUI
**`fishUI(F)`**: the line-tension bar (green, then yellow above 45%, red above 75%), "THRASHING!" when the fish pulls, and the catch's size card. Also superseded by the hand-drawn version.

@@ "const bigX = document.createElement('button');"
### The canvas zoom

**`bigX`**: a "✕ Menu" button for leaving the full-screen world map view. **`setZoom(z)`**: makes the canvas `z` times its normal 256 × 144 pixels (doing nothing if it already is), so a zoomed-out view can draw more of the map at full sharpness. Changing a canvas's size resets its settings, so pixel-sharp drawing (`imageSmoothingEnabled = false`) is set again.
