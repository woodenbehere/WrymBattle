---
title: Richer towns
summary: Version 3.221 dressed every street-level scene outside Coralhaven with set pieces, clutter, plants, animals and moving parts: market stalls, a fountain and an oak in Valemont, beehives in Thornwick, the great forge and the statue of the first dwarf king in Ironhold, a crystal fountain with floating books in Highmere, the storm-tower in Stormhaven, a bubbling cauldron in Gloamhollow. Moving parts are listed here and animated by the next file.
shots: street_v_square street_v_east street_i_west street_h_main street_s_square street_g_west
---
@@ ^
A hook on **`stPaintT`** ([[towns/streets/2610-every-town-at-street-level.js]]): after a scene is painted, more is painted on top, with its own seeded randomness so it never changes between visits.

**Shared pieces** (each a small function drawing in screen pixels at 3×):

- **`crate`**: planks with a darker edge and nails; **`barrel`**: staves and two iron hoops, rounded with an ellipse top; **`sack`**: a slumped bag tied at the neck.
- **`pot`**: a clay pot with a plant; **`cat`**: a sitting cat with its tail curled round.
- **`ivy`**: a trailing vine of little leaves climbing a wall; **`flowers`**: a strip of blooms in a window box.
- **`lantern`**: a hanging lantern that glows at night (it adds itself to the scene's lights).
- **`stall`**: a market stall with a striped awning and goods in several colours.

@@ "/* weathering on the walls only (never on the sky) */"
**Weathering**, kept to the walls of the buildings (never the sky): moss and cracks on village and farm walls, soot near Ironhold's eaves, rain streaks down Stormhaven's, and faint violet rune marks on Gloamhollow's.

@@ "const A = []; /* animated bits, drawn each frame by the renderer */"
**Each scene's set piece.** The painted parts are fixed; anything that moves is added to **`A`**, a list of *animated bits* (`{ k: kind, x, y, … }`) that's stored on the painting (`o.anim`) and drawn fresh every frame by [[towns/streets/2630-street-animations-fountain-spray-smoke.js]]. This split keeps the expensive painting cached while things still move.

| Scene | Set piece | Moving parts |
|---|---|---|
| Valemont, Market Row | a market stall, crates, barrels, flour sacks, a cat | hens pecking, chimney smoke |
| Valemont, the square | a stone **fountain** with a little statue, a notice board, an oak | the fountain's spray |
| Valemont, east | the **mill stream** under a little bridge, flour sacks, a wheelbarrow | the stream flowing |
| Thornwick, main street | a cart, window boxes | hens, smoke |
| Thornwick, the lane | rows of crops, **beehives** | bees |
| Ironhold, north | lanterns, mine rails | — |
| Ironhold, west | **the great forge**: brick hearth, bellows, anvil, quench barrel | the forge's glow, embers, steam |
| Ironhold, plaza | a **statue of the first dwarf king**, braziers | brazier flames, embers |
| Ironhold, east | piles of ore | — |
| Highmere, main | a **crystal fountain**, floating books, a telescope | the fountain, the books bobbing |
| Highmere, lane | stalls and lanterns | an owl |
| Stormhaven, north | crates and barrels, gutters | drips, weather vanes turning |
| Stormhaven, quay | moored boats | the boats rocking |
| Stormhaven, square | **the storm-tower**: a copper coil that drinks the lightning | arcs of electricity |
| Gloamhollow, west | a bubbling **cauldron**, hanging cages, stacks of books | the cauldron |
| Gloamhollow, dock | the Aurora | her propellers turning, mist |
| Gloamhollow, east | carved stones | glowing runes |

@@ "ST.cache = {};"
The scene cache is cleared, so scenes painted before this file loaded (none, normally) are repainted with the additions.
