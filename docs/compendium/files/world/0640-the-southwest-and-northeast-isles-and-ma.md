---
title: The far isles and Maelstrom, the Water Dragon
summary: Two islands stamped into the sea (the Coral Reach and the Storm Isles) with their towns, very dangerous monsters, coral and storm gear, shops and thieves' guilds; and the whirlpool where Maelstrom waits.
---
Version 3.9 opened the seas. Two **far isles** are added to the generated world after it's made, each with a town, and both reachable only by boat. A whirlpool in the south-east hides the third dragon.

@@ ^
**`ISLES`**: each isle's centre and radii in tiles, its town and its name: the Coral Reach (Coralhaven) in the south-west, the Storm Isles (Stormhaven) in the north-east.

@@ stampIsle
**`stampIsle(Wd, I, seed)`: adding an island to the finished world.** It uses its own hash `h(x, y)` (multiply each coordinate by a large prime, XOR, scramble), and visits every **water** tile in a box around the island. For each:

- `d` is the tile's **elliptical distance** from the centre (`(dx/rx)² + (dy/ry)²`, 1 on the ellipse's edge), plus a little noise (±0.175), so the coast is irregular instead of a perfect oval.
- **Inside** (`d < 1`):
  - near the edge (above 0.72), sand;
  - in the heart (below 0.35), mostly forest or hills;
  - otherwise grass with patches of forest.
- **Just outside** (up to 1.5), deep sea becomes **shallows**, giving the island a lighter ring of water.

Only water tiles are changed, so an island never overwrites existing land. A 3 × 3 clearing of grass goes in the middle with the town, and the town is added to the landmarks. The island's tiles are returned as a `Set` of tile numbers (`y × WT + x`), for "is this on an isle?" checks.

@@ "'genWorld',"
**Hooking the generator.** After the normal world is made, both isles are stamped (with their own seeds, so they're always the same). Then the **whirlpool** is placed: the deep-water tile in the south-east corner with a 7 × 7 square of deep sea around it, preferring one beyond tile (86, 55). Any error is logged and the world still loads.

@@ "const newIsleAt = k =>"
`newIsleAt(k)` and `isleOf(px, py)`: is a tile, or a position, on either isle?

@@ "'buildWorld',"
**Painting the towns.** After the world is painted, each town is drawn onto both textures (`tex` and `tex2`, so it doesn't flicker between frames): a grey wall around it and three little houses (dark outline, cream walls, a roof in the isle's colour, a door and a window).

@@ "Object.assign(MON, {"
**The far isles' monsters**, "very dangerous", for a party well into the game:

| Isle | Monster | HP |
|---|---|---|
| Coral Reach | Basilisk (weak to ice) | 16,000 |
| Coral Reach | Krakenling | 14,000 |
| Coral Reach | Abyss Walker | 22,000 |
| Storm Isles | Wyvern | 18,000 |
| Storm Isles | Ironclad | 20,000 |
| Storm Isles | Nightmare | 17,000 |

Their sizes are measured from their maps.

@@ "const ENC_SW = ["
**On an isle, only that isle's monsters** are met: the encounter pool is replaced entirely.

@@ "Object.assign(GEAR, {"
**Gear of the far isles**:

- **Coral** gear from the Coral Reach: the Coral Blade, Coral Kris, Tide Staff, Coral Mail and Nautilus Helm.
- **Storm** gear from the Storm Isles: the Storm Rod, Gale Whip, Storm Edge, Thunder Shield, Gale Cape and Storm Crown.
- **Three that can't be bought** (`price: 0`): Shadowfang and the Night Veil (gifts from the thieves' guilds) and the Maelstrom Ring (Maelstrom's reward, which resists water).

@@ "Object.assign(SHOPS, {"
**Eight shops**, four per town: weapons, armour, items and magic. Each sells its isle's gear alongside the best from elsewhere. The magic shops sell the strongest spells, and Stormhaven's Thunder Spire sells the summons Drakonis, Odin and Phoenix.

@@ makeIsleTown
**`makeIsleTown(id, o)`: one function, two towns.** Both towns share a layout, so a function builds the map from a few options (name, greeting, roof colours, which shops, house texts and people):

- a 30 × 18 map of grass (`g`) with a street across (`s`) and a street down to the exit;
- eight **buildings**: four shops along the top, the inn and the guild below, and two houses. Each is a rectangle of house tiles (`H`) with a door (`d`);
- `doors` says what each door opens, by the door's tile.

This is a good example of avoiding duplication: a third island town would be a few lines.

@@ "MAPS.coralhaven = makeIsleTown('coralhaven', {"
**Coralhaven**: pink coral walls, salt in the air, "everyone armed to the teeth".

@@ "MAPS.stormhaven = makeIsleTown('stormhaven', {"
**Stormhaven**, in the storm-swept north-east.

@@ "TOWNS.coralhaven = {"
**Registering the towns** for the warp spell, the thieves' guild towns and the old town screen.

**The thieves' guild masters** (`GUILD_MASTERS`) only speak to a thief of rank 4, a **Ninja**. Each gives a unique piece of gear, once:

- Madame Brine of Coralhaven gives the Shadowfang;
- The Gale of Stormhaven, a shape in the rafters, gives the Night Veil.

@@ "for (const t of ['coralhaven', 'stormhaven']) {"
Each town gets a guild beneath it (`makeThiefGuild`, reached by a hatch at tile 27, 9) and, at night, two patrolling guards and the hatch's keeper. The guild's board opens from its door.

@@ "// #region boats may land on any beach of the far isles"
(An empty section, left over after the code it introduced was moved.)

@@ "const TIDE = ["
### Maelstrom, the Water Dragon

`TIDE` is the palette of its water effects. **`makeEnemy('tidewyrm')`** creates it:

- a dragon (`kind: 'wyrm'`) of the `tide` variant with **70,000 HP**;
- drawn in look 6 (the water dragon in [[art/2650-hand-drawn-dragons.js]]);
- three steals.

@@ "'elemMult',"
**Its elements.** It **absorbs water** (`−1`: water heals it), takes **double from lightning**, 1.5 × from ice and half from fire.

@@ tideAct
**`tideAct(d)`**, its turn. Every 4 turns it sinks and the sea begins to turn; next turn, **Tidal Wave** (950–1050 to everyone). Otherwise:

| Chance | Attack |
|---|---|
| 24% | Riptide Fang (800–900 to one) |
| 18% | Undertow (to all; 20% chance of confusion) |
| 16% | Brine Spray (to all; 40% chance of poison) |
| 12% (only below 80% HP) | **Rising Tide**: heals itself 4,000 |
| otherwise | Water Jet (to all) |

The healing is what makes it a test: without enough damage, the fight drags on.

@@ towerSealed
**`towerSealed()`**: the Tower of Aether is sealed by a wall of seawater until Maelstrom is beaten. Older saves that already reached the tower are let in: having entered it (`twEntered`, set the first time you enter any floor), or having reached floor 25, 50 or 75, or beaten the Sky Dragon.

@@ drawWhirl
**`drawWhirl(dt)`: the whirlpool on the map.** Five **arcs** (each 4.2 radians, about two-thirds of a circle) of increasing radius, in alternating blues, each **spinning** at its own speed (inner ones faster: `2.6 − k × 0.35` radians a second), with a dark eye in the middle. The canvas is squashed vertically (`scale(1, 0.6)`), so the circles become ellipses lying flat on the sea.

@@ "layer('tickClock'"
**Being dragged in.** While sailing within 3 tiles of it, the boat is **pulled** towards the centre: the pull is stronger the closer you are, at most 28 pixels a second. Within 10 pixels, the ship is dragged down: controls lock, the screen flashes and shakes, and after 1.2 seconds the battle with Maelstrom starts.
