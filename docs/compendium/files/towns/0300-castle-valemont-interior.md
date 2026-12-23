---
title: Castle Valemont, and the walk-in map engine
summary: The first walk-in map, Castle Valemont, and with it the core of every indoor and town map: the letter grid, which tiles block, the texture and minimap, drawing people and the hero, walking and bumping, using things, chests, beds, encounters, leaving, and returning from a battle.
shots: map_castle
---
Castle Valemont was the game's first place you could walk around inside, so this file holds **the engine every walk-in map uses**: towns, buildings, dungeons, the airship. (The scene is still called `'castle'` for that reason.) Later files add features through hooks and layers, but the basics are here.

@@ ^
**Sizes.** `CW` × `CH` is the current map's size in tiles (changed whenever a map is entered); `CT` is 16, the tile size in pixels.

**The castle's rooms** (`ROOMS_C`), named rectangles so the place display can say where you are (the Throne Room, the Royal Vault…). **Its chests** (`CHESTS_C`) by tile, including the **Royal Blade** in the vault, guarded.

@@ "const NPCS_C = ["
**Its people.** Each has a position, a sprite and a `talk()` function that returns the lines to say, worked out **each time you talk**, so they change with the story (`S.flags`). **King Aldous**:

- talks about the Blood Moon hunt if there is one ([[bloodKingLines]]);
- builds the **Eastern Port** once the island has risen (rebuilding the world so the port appears);
- sends you after the Hill Ogre, then gives you the key to the vault…

Also the queen, guards, maids and the court mage. Returning `null` from `talk` means the function is handling the conversation itself.

@@ "let ROOMS = ROOMS_C,"
`ROOMS`, `CHESTS` and `NPCS` are the **current** map's, swapped whenever a map is entered.

**`C_BLOCK`**: the tile letters you can't walk through: walls, windows, banners, thrones, beds, pillars, plants, tables, shelves, chests, locked doors, trees, water, houses and doors (you **use** a door by walking into it; you don't walk onto it), rock, crystals, lava and so on. A `Set` makes "is this blocked?" one fast lookup.

@@ buildCastle
**`buildCastle()`**: the castle as a grid of letters. It starts as solid wall (`#`), carves each room as floor (`.`), adds doors (`D`; the vault's is locked, `L`, until you have the key), the exit (`E`), a red carpet (`r`) up to the thrones (`T`), banners (`n`), windows (`w`), pillars (`P`), plants (`p`), the royal bed (`Q` head, `q` foot), guest beds (`B`, `b`), tables (`t`), weapon racks (`K`) and the chests (`c`, or `C` for the grand one).

The guest room's third bed used to stand against the doorway and sealed the whole room; the beds are closer together since v3.272. The smoke test now walks to everything usable on every map, so a blocked door can't come back.

@@ drawCastleMini
**`drawCastleMini()`**: the minimap, 3 pixels per tile, each letter in a representative colour (`MCC`), or the map's own palette for dungeon floor, rock and crystal.

@@ drawCastleTex
**`drawCastleTex()`** paints the whole map into one texture, `ctex`, once (and again whenever something changes, like a chest opening). For each tile, `f(colour, x, y, w, h)` fills a rectangle within it.

- **`floor()`**: stone flags with a darker edge on top and left and a highlight inside, and an occasional chip.
- **`wall()`**: grey stone in courses, every other row offset (like brickwork), with a lit **ledge** at the bottom if the tile below is open (the wall's top edge seen from above).

Wall tiles are drawn here; **every other letter** goes to `drawExtraTile`, which asks the tile drawers that later features add (`EXTRA_TILES`, [[towns/0320-towns-shared-interior-engine.js]]) before drawing the town's own tiles. Then `drawOverlays` lets files paint on top of the finished texture (vines, holes, the steeple).

**In parts (v3.262).** So that no function runs past 150 lines, `drawCastleTex` is split into named parts, each a function of its own just below it: `drawCastleTexR`; `drawCastleTexD`; `drawCastleTexL`; `drawCastleTexE`; `drawCastleTexT`; `drawCastleTexK`; `drawCastleTexQ`; `drawCastleTexC`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ ctileAt
**Helpers.**

- `ctileAt(x, y)`: the tile at a pixel position (outside the map counts as wall).
- `npcAt(tx, ty)`: the person on a tile (if they're present, `when`).
- `cwalk(x, y)`: can you stand there? Not a blocking tile, and no one in the way.
- `roomName()`: the room you're in, or the map's name.

**What can be used: `canUse(tx, ty)`** (v3.271). A person can always be used. A tile can if its character is one of the classic ones (chests, beds, counters, shelves…), is in **`BUMP_EXTRA`**, which features add to as they load, or is listed for this map in **`USE_HERE`**. The last is for characters that mean something in one place and are only scenery in another: `δ` is a counter in the farmhouse and in a diner.

An `interact` answer isn't enough by itself: if a tile isn't on one of these lists, the Use button walks right past it. The whole coffee grove was missing from them, so nothing there could be started. The smoke test now fails if anything solid answers `interact` but not `canUse` ([[tools/smoke.js]]).

@@ msgSide
**`msgSide()`** moves messages to the top of the screen when the hero is low on it (and back when high), with a gap between the two thresholds so it doesn't flicker (**hysteresis**).

@@ castleRender
**`castleRender()`**, each frame.

1. **The camera** centres on the hero (or a cutscene's camera point), clamped to the map, allowing for zoom.
2. **The map:** one `drawImage` from the texture.
3. **The people** (skipping anyone off screen):
   - the airship in Ironhold (rising during the blast);
   - monsters and objects (a boss, the waystone) drawn as monster sprites;
   - someone **sitting** in a rocker;
   - someone **asleep** (lying, with a "z" rising, or "?!" as they wake, at night when Vesh is about);
   - otherwise a shadow and their sprite.
4. **The hero:** the first conscious hero (or Vesh alone at night), mounted if riding, bobbing when walking, jumping if mid-jump, facing the way they walk. Their screen position is saved for speech bubbles.

@@ "/* v3.129.3: a wall (or anything solid) in the row below the hero is in front of them, so redraw it over their feet */"
5. **Walls in front.** A solid tile in the row **below** the hero is nearer the viewer, so the strip of it overlapping the hero's feet is copied again from the texture over them.
6. **Rooftops.** For each building, the top rows of its roof are drawn again over people, narrowing as they go up (`ins`), so walking behind a house hides you behind its roof.

@@ castleUpdate
**`castleUpdate(dt)`**: one frame in a room or a street scene, gathered here from nineteen hooks (v3.262):

1. Every quarter second, a check that the hero isn't stuck inside something (`unstickCheck`); a step gets a seated hero up (not in a chess game); and while seated, the hero stays put and only the people move (`stillSeated`).
2. Otherwise a step (**`castleMove`**): in a **street scene**, walking along it (`streetWalk`, or `streetSoloWalk` on Vesh's night work, which moves the guards and halves her speed while sneaking); in a **room**, `roomMove`. After either, the street folk walk and can be bumped into (`streetFolkStep`) and the Sky Road rubble and the airship can be walked up to (`streetFixtures`).
3. **`roomMove`** marks that bumping into things counts (`INT.bump`, cleared in `finally`), runs the step, then remembers which way the hero faced (`INT.dir`) and which way a rider's horse is heading.
4. **`roomStep`**: dungeons and the big farm buildings walk the isometric way for the step (`IM.iso` set and cleared again); on the airship, climbing the ladder (`shipLadderClimb`) or sinking through the hatch (`shipHatchClimb`) takes the place of a step, and the decks also walk the isometric way (`shipDeckStep`).
5. **`isoSteer`** ([[towns/2180-isometric-inns.js]]) turns up-on-screen into the room's diagonal in isometric rooms; then **`castleWalk`** does the step itself (`castleStep`, below) and remembers which way Vesh last moved, for throwing a stone.
6. Back in `castleUpdate`: the jump runs its course, and in a street scene the hero is kept out of the stream and the props (`streetStreamBank`, `streetObstacles`).

@@ castleStep
**`castleStep(dt)`**, each frame:

- **People wander.** Nothing else moves during a dialogue, a cutscene or a lock.
- **Direction** comes from the keys or touch steering, normalised.
- **Speed:** 60 pixels a second; sneaking alone at night 28; on horseback 1.7× (and the horse's own speed); a third slower in dungeons.
- **Each axis is tested separately**, so you slide along walls.
- **Stepping down onto a blocked tile** (6 pixels ahead) is refused, so you can't walk into a wall's bottom edge from above.

@@ "// bump into something: talk, open, rest"
**Bumping.** The tile just ahead, in the main direction of movement, is checked. If it holds a person or something usable (`canUse`), `interact` is called, but not again for the same tile until 1.4 seconds have passed or you've moved away, so walking into someone doesn't repeat their line every frame.

- **The exit (`E`)** leaves (except for Vesh alone at night, who must go back to bed).
- **Stairs (`U`, `N`)** with a link go to the linked map.
- **Save circles (`*`)** save the game once per circle visit.
- **Frost Lilies (`z`)** are picked.
- **Poison** bites every two tiles walked.
- **In dungeons**, the danger counter runs down one per tile, and at zero starts a fight with one of the map's groups (`IM.enc`) and resets to 12–23.

The place display updates when you change room.

@@ interact
**`interact(tx, ty)`**: using what you bumped.

- **A person:** talk to them.
- **A door** opens a shop, the inn, the guild, another map, or a house's description. At night, alone, Vesh can only try a house or go back to bed.
- **Other things:** the guild board, books, lore tablets, rubble, the locked vault, windows, weapon racks, the king's bed ("best not to nap in it"), a guest bed (rest, or at night "someone is asleep there", which makes a little noise).
- **Chests:** empty if already opened (`chestKey` names a chest by map and tile); quest and loot chests have their own handling; the grand chest wakes the **vault sentinel**; otherwise gear, gold or items, a flag for a quest item, the chest marked open, the texture repainted and the game saved.

@@ vaultFight
**`vaultFight()`**: "INTRUDERS IN THE ROYAL VAULT. REMOVING." Two blue flashes, then a sentinel and two ward orbs.

@@ guestRest
**`guestRest()`**: like the ship's bunks ([[shipRest]]): rest until morning or nightfall, fully restored.

@@ leaveCastle
**`leaveCastle()`**: a map with a `parent` (a building in a town) returns to the parent at its door. Otherwise back to the world map, stepping onto a free neighbouring tile so you don't stand on the entrance (leaving Valemont Village, the tile nearest the castle is preferred).

Leaving the homestead calls `outsideHomestead` ([[world/3190-the-homestead-on-the-world-map.js]]), since its picture covers more than one tile.

@@ toCastle
**`toCastle(msg)`**: back to the walk-in map after a dungeon battle: every battle-only state on the heroes and in `S` is cleared, the result card hidden, the texture repainted (chests opened by a boss, say) and the game saved.
