---
title: Frostfang Peak
summary: The first dungeon: its monsters (harpies, crags, wisps, golems, yetis, the Yeti Chieftain), gear, three hand-laid levels with a miner's lost pickaxe, a stranded climber, a hermit's Frost Lilies, the Rime Dragon at the summit; and drawMtTile, which draws every dungeon tile.
shots: map_mt1 map_mt2 battle_frostwyrm
---
The mountain where Frostfang, the Rime Dragon, nests. It was the game's first dungeon, so this file also defines how dungeon tiles are drawn: `drawMtTile` is used by every cave and dungeon after it.

@@ ^
**The mountain's monsters**, in the standard monster format (see [[art/monsters/0160-field-monsters.js]]):

- Harpy, Crag, Wisp, Rime Golem, Yeti;
- the **Yeti Chieftain**, a bigger yeti (sharing its map), the mini-boss;
- the frost dragon's bestiary icon.

@@ "MON.yetiking.map = MON.yeti.map;"
Sizes are measured from the maps. Two battle backdrops (the mountainside and the summit) are added, and the mountain's gear:

- **Frost Ward**, which resists ice;
- **Climber's Band** (+3 speed);
- **Frostbrand**, Garrick's sword;
- **Rime Crown**.

`miner` is Brom's sprite. `ICE` is the ice palette.

@@ "const MT1 = ["
**The levels are hand-made** (unlike Deepdelve's generated ones): each is an array of strings, one per row, one letter per tile. `R` rock, `m` floor, `U`/`N` stairs up and down, `c` chests, `e` ice crystals, `j` dark crevices, `z` Frost Lilies, `*` save circles, `i` the entrance. Drawing a level as text in the code makes it easy to see and edit. `mtGrid` turns the strings into a grid of letters.

@@ onSave
`onSave()`: is the hero standing on a save circle?

@@ bossFight
**`bossFight(lines, form)`**: talk, then fight. After the dialogue, the battle will return to this dungeon (`battleReturn = 'castle'`), the screen flashes icy blue twice, and the battle starts.

@@ "mt1: {"
**The three levels**, as walk-in maps (the format is described in [[towns/0320-towns-shared-interior-engine.js]]): `dungeon: true` (camping allowed at save circles, monsters roam), `links` (stairs, by tile, to another map and position), `chests`, `enc` (the encounter groups) and `npcs`.

**Frostfang Trail**: **Brom** the miner lost his lucky pickaxe to a Rime Golem higher up; bring it back for 2,000 gold and three Greater Potions.

@@ "mt2: {"
**The Icy Ledges** (snowy):

- **The pickaxe** is in one of the chests here: instead of an item, the chest sets a flag (`pick`).
- **The Yeti Chieftain** blocks a narrow ledge with two yetis. Its `when` makes it appear only until it's beaten.
- **Kessa**, a climber stranded behind it, gives you her Climber's Band.
- **Hermit Oswin** asks for three Frost Lilies (picked from the `z` tiles, see [[towns/0300-castle-valemont-interior.js]]) and makes them into a **Frost Ward**, with a hint: fire is the dragon's bane, and it drinks ice magic.

@@ "mt3: {"
**The Frozen Summit**: Frostfang rises from the snow (`bossFight` with the frost dragon).

@@ drawMtTile
**`drawMtTile(t, tx, ty, f, ch)`** draws one 16 × 16 dungeon tile of type `t` at tile `(tx, ty)`, using `f(colour, x, y, w, h)` to fill rectangles, and `ch(x, y)` to look at neighbouring tiles. Each kind of tile has its own painter in the table `MT_TILE`. (Until v3.261 they were the cases of one long `switch`; as a table, each is a named function of its own, and the dispatcher stays short.)

- **`r(k)`**: a repeatable random number for this tile (a hash of its position and `k`), so every rock and speck is placed the same way every time.
- **Palette:** the map's own (`IM.pal`) or the default brown rock. Other dungeons (the mine, the tower) reuse this function just by giving their map a palette.
- **Floor:** snowy (pale with blue-white flecks), in the map's palette (with **slab** joints if it's a flagstone floor, offset on alternate tiles like brickwork), or bare rock.
- **Rock:** a block with a lighter inner face, two highlights and a dark base. In the snow, a rock with open floor **above** it gets a **cap of snow**, and one with floor **below** a frosty edge. Looking at neighbours like this (**autotiling**) makes walls look snow-covered on top without separate tile types.

@@ "y($k) {"
**The other tiles**:

| Letter | Tile |
|---|---|
| `y` | dressed stone floor (bricks offset on alternate rows) |
| `G` | rock with **crystals** (two shards, placed by `r`) |
| `M` | a **lore tablet**: grey stone with rows of blue runes, some missing at random |
| `X` | a rockfall: four rough blocks, with an ember in one |
| `O` | a giant pink **mushroom** |
| `V` | **lava**, with bright patches; its edge is darkened only on sides **not** touching more lava, so pools look like one shape |
| `I` | an ice block |
| `j` | a crevice |
| `e` | ice crystals on the floor |
| `Z` | a **bookshelf** (books in five colours, varied by position) |
| `A` | an **altar** whose rune flickers between violet and cyan |
| `U` | stairs up |
| `N` | stairs down |
| `*` | a save circle |
| `z` | a Frost Lily, until picked |
