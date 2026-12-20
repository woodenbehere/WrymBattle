---
title: Deepdelve Mine, Ironhold, and the Aurora
summary: Five generated mine levels wired together, their monsters, palettes and people; the dwarf city of Ironhold at the bottom; the airship Aurora, how it's drawn, landed and placed; and the cutscene that blasts it free.
shots: map_dd1 map_dd3 map_dd5 map_ironhold
---
The game's second big dungeon and the gateway to flight. Its five levels come from the cave generator ([[dungeons/0350-deepdelve-seeded-cave-generator.js]]); this file wires them together, fills them, and builds the city and the cutscene at the bottom.

@@ ^
**The mine's monsters**: the Crawler, Mole, Spider, Shade, Slug and Magma Worm, with sizes measured from their maps.

@@ "Object.assign(BGS, {"
**Backdrops**: the deep cave, the crystal cave and the magma cave. **Dwarven gear**: an axe, the Shadow Edge, staffs, rods, a dragonbone whip, adamant shield and armour, a helm, Ninja Garb, robes and the Iron Ring. Two dwarven **shops**.

@@ "VMAP.dwarf = ["
**Dwarves**: a short, stocky body map (`VMAP.dwarf`), and six palettes (dwarf, a second dwarf, the elder, the chief, the smith and a girl), all sharing it.

@@ "const SHIP = {"
### The Aurora

**`SHIP`**: the airship as a 32 × 17 letter map. From top to bottom:

- a golden balloon `P`, with pale seams `q`;
- ropes `r`;
- a wooden gondola `H`, with glowing portholes `g`;
- a propeller `w` at the stern and a gold figurehead `b` at the bow;
- engine glow `y` underneath.

It's drawn facing right (bow-right).

@@ drawShip
**`drawShip(c, cx, by, sc, flip, lit)`** draws it at a scale, centred at `cx` with its bottom at `by`:

- **Mirroring:** when `flip` is set, each pixel is mirrored (`SHIP.w − 1 − i`) to face west.
- **The propeller** is redrawn by code in place of the map's corner, alternating between two shapes 12 times a second (a "+" and an "×"), which reads as spinning.
- **The engine glow** shows only when `lit` (flying), and both it and the portholes pulse between two blues.

@@ drawParkedShip
**`drawParkedShip()`**: on the world map, a shadow ellipse and the ship bobbing a pixel above it.

@@ "const LAND_OK"
`LAND_OK(t)`: tiles the ship may land on. **`delveOpen()`**: the mine opens once you have the king's key and Frostfang is slain. **`delveBarred()`**: the notice on the barred entrance and the list of what's still to do.

@@ landShip
**`landShip()`**: lands where you are, if the ground is open (not over the Isle of Aether, whose wind pushes the ship away). The ship is snapped to the centre of the tile, parked facing the way you were flying, and the danger counter is topped up so you don't land into a fight.

@@ placeShip
**`placeShip()`**: after it's freed, the ship is parked on the surface beside the mine. Starting from the mine, it searches **rings** of tiles outward (distance 2, 3… 8, and on each ring from the bottom row up) for open land.

@@ "const DD_PAL = {"
### The five levels

**`DD_PAL`**: each level's palette (floor, rock, crystal colours), used by the dungeon tile drawer [[drawMtTile]]. Level 1 is brown timbered rock, 2 violet crystal, 3 the grey dressed slabs of the Sky Folk road (`slab: true`), 4 fungal green, 5 volcanic red; Ironhold is blue-grey.

@@ "const DD = {};"
**`buildDeep()`** runs once, at start-up (an **immediately invoked function**, `(function () { … })()`), and generates all five levels together, because each level's stairs must point at the right place on the next:

- **Stairs.** The stairs **up** lead to the level above's `back` tile (beside its stairs down); the stairs **down** lead to the next level's start, or from level 5 to Ironhold.
- **Chests and tablets.** Chest positions get contents from the level's list (repeating if there are more chests than contents), and lore tablets get their texts.

**`take(near)`** picks a spot for a person a given fraction of the way through the level, and removes nearby spots so people don't crowd.

- **Level 1**: **Kellin**, a scout of Ironhold, at the start, explaining that Gravemaw has trapped the dwarves; **Dorn**, at the lift, which only works once Ironhold is reached.
- **Level 4**: **Hilde**, a crystal-cutter lost to the spores, who gives you her Iron Ring.
- **Level 5**: **Gravemaw** itself, coiled on the stairs down, shown twice size; talking to it starts the fight.

Each level becomes a walk-in map whose `build` returns a **copy** of the generated grid (`row.slice()`), so changes during play don't alter the original.

@@ "const IRON_LORE = {"
### Ironhold

**Murals** along the plaza's north wall tell the story of the Sky Folk and the Aurora (read them by facing the wall).

@@ "MAPS.ironhold = {"
**`MAPS.ironhold`**, the dwarf city:

- **`dynamic: true`**: its layout depends on the story, so it's rebuilt each time it's entered.
- **`rubble`**: the text for the sealed Sky Road.

`build()`:

- **The open spaces:** the hall at the top (with the shaft `j`), the passage down, and the plaza.
- **The seal:** **rubble** (`X`) sealing the Sky Road until it's blasted.
- **Decoration:** murals (`M`), crystals (`G`), and lava forge pools (`V`).
- **Buildings:** the shops, the inn, the magic shop, the guild, the dojo and houses, each a block of house tiles with a door.
- **The exit:** stairs up (`U`).

@@ "doors: {"
**Doors** lead to the shops, the inn, homes and the Royal Hall ([[world/0390-gravemaw-the-earth-dragon-and-ironhold-s.js]]).

**The people:**

- **The Aurora** (an entry with `ship: true`), visible through the crack until it's freed;
- **Elder Thrain**, who tells the whole story;
- **Forgemaster Brannoc**, who sends you to the king, then blasts the seal;
- others who **wander** within a rectangle;
- **Gorrim** at the lift.

@@ "MAPS.ironhold.links['16,24']"
The stairs up lead to level 5's `back` tile, known only once the levels are generated, so the link is set afterwards.

@@ blastSequence
### Blasting the Aurora free

**`blastSequence()`**, a **cutscene** written as one `async` function, each step awaited:

1. **Setup.** Controls lock, the hero is placed in the plaza.
2. **Camera.** The camera **pans** up to the rubble over a second, with smoothstep easing.
3. **The fuse.** Sixteen sparks climb the fuse, 70 ms apart.
4. **The blast.** A white flash and shake. The story flag is set and the **map is rebuilt** without the rubble (`IM.build()`, then the texture is repainted), all hidden by the flash. 90 particles of rock and fire scatter.
5. **The engine.** It hums to life: blue motes rise.
6. **The ship rises** over 2.8 seconds (`S.shipRise`, accelerating: `p²`), trailing blue particles.
7. **Afterwards.** The ship is placed on the surface, the camera pans back to the hero, controls return, the game is saved, and Brannoc and the king send you off.

Writing a cutscene as a straight sequence of `await`s keeps it readable: the code reads like a script.
