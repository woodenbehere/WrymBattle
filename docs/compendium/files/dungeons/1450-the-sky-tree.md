---
title: The Sky Tree
summary: A giant tree north-east of Thornwick that climbs into the clouds: twenty generated floors of boughs joined by vines, four tiers of birds made from five base birds, the Harpy Queen at the top, an old druid who sends you back up, and the tree itself, painted pixel by pixel into the world map.
---
Version 3.115 added the Sky Tree: a dungeon you **climb**, twenty floors of boughs, with only birds living in it (every one drops Harpy Wings, a cooking ingredient), and the Harpy Queen nesting at the top.

@@ ^
**`SKY_AT`**: where the tree stands on the world map, in tiles.

**New birds**, made by `B(o)`, which fills in what all of them share (speed, size, backdrop, weak to lightning) and measures their maps:

- the Bough Hawk;
- the Hollow Owl, whose Hypnotic Stare can confuse;
- the Sky Roc;
- the **Harpy Queen** (26,000 HP; Royal Talons, Queen's Shriek, Gale of the Crown, Skyfall Dive), based on the harpy's look.

@@ "BGS.skytree ="
**Backdrops** for the boughs and the cloud crown.

**Four tiers of birds from five.** `SK_TIERS` are the four sections of the climb: the Lower Boughs, Middle Boughs, High Canopy and the Cloud Crown. Each has:

- a prefix for names;
- a tint colour;
- a strength multiplier `m` (0.8 to 1.75);
- a palette for the floors.

For each tier and each of the five birds (`SK_BIRDS`), `climbTierMons` ([[dungeons/0355-the-climbing-dungeons-kit.js]], shared with the Rabbit Hole) makes a new monster (`sk2_skowl`, "Canopy Owl"):

- **Stats:** HP × `m`; experience and gold × 1.4`m`.
- **Attacks:** damage × (0.75 + 0.3`m`), so damage grows more slowly than HP.
- **Colours:** every palette colour **tinted** 30% towards the tier's colour (`Object.fromEntries` over the palette's entries rebuilds it with each value changed).

Twenty monsters from five definitions, so the climb gets harder and looks different without hand-making each. `CUT_OF` says they all give harpy meat.

@@ "const SKG = {};"
**`skyGen(n)`**: floor `n`'s layout, from the cave generator ([[dungeons/0350-deepdelve-seeded-cave-generator.js]]), seeded by the floor number, cached in `SKG`. Sizes vary a little with `n`. `tower: true` makes the stairs **up** the goal. Every fifth floor has two chests and a save circle halfway (and floor 19, before the boss).

@@ makeSkyFloor
**`makeSkyFloor(n)`** builds the map, with the pieces every climbing dungeon shares ([[dungeons/0355-the-climbing-dungeons-kit.js]]):

- **Stairs** link to the floors above and below (`climbUp`, `climbDown`), with arrival positions taken from their generated layouts.
- **The top floor:** the stairs become a **chest** (a Grand Elixir), guarded by the Harpy Queen and two Cloud Harpies (`climbBoss`).
- **Chest contents:** picked from a list by `climbLoot`; higher tiers can give better things (`3 + t × 2` items of the list are possible).
- **The Old Druid** on floor 1 can send you back up to the highest fifth floor you've reached (5, 10 or 15), with a green flash (`climbGuide`).
- **Encounters:** six groups of the tier's birds (`climbEnc`). Which birds is rotated by floor number, so neighbouring floors have different mixes.
- **Highest floor:** entering a floor records the highest reached (`skyMax`).

@@ "climbDungeon('sk'"
**Floors are made on demand.** `climbDungeon` registers the Sky Tree's twenty floors, so `ensureMap('sk7')` creates floor 7 the first time it's needed. Twenty floors aren't built at start-up.

@@ skyVinesArt
**`skyVinesArt(c)`**: drawn over each floor's tiles.

- **The way up** is a **vine ladder**: two vines with rungs, leaves, and a little glow bobbing above.
- **The way down** is a dark **hole in the bough** ringed with vines.

@@ "climbBossFalls("
**The Harpy Queen's defeat** is recorded (`climbBossFalls`), and the result card mentions the treasure in her nest.

@@ "const T_TREE = 22,"
### The tree on the world map

Two new tile types: `T_TREE`, the doorway (an entrance), and `T_TREEB`, the trunk around it (blocked). The world generator is hooked to stamp a 3 × 4 block of trunk with the doorway at its foot, only for the real world seed.

@@ makeSkyTreeSprite
**`makeSkyTreeSprite()`**: the "Cloudspire", a 160 × 256-pixel picture painted line by line:

- **`disc`** fills an ellipse row by row (each row's half-width from the circle equation), for pixel-crisp round shapes.
- **Roots:** four roots flare out at the base (a line of short strokes from the trunk to each root's end).
- **The trunk:** drawn **one row at a time**. Its centre sways gently with height (`sin(y × 0.035) × 2.5`) and its width tapers from 10 pixels at the base to 4 at the top. Each row has a dark outline, bark, a highlight on the left and a shadow on the right, with random dark knots.
- **The doorway:** an arched opening (round top from the circle equation), and a lantern.
- **Two vines** spiral up the trunk: each one's x follows `sin(y × 0.07 + phase)` across the trunk's width, and where `cos` is negative the vine is **behind** the trunk, so it isn't drawn. That makes them look like they wrap round it. Leaves every 10 pixels.
- **Leafy ledges:** five branches break out, alternating sides, each a sloping line ending in a clump of leaves (four discs, dark to light, offset up and left for light from above).
- **The cloud bank:** eleven overlapping clouds swallow the top (each four discs, grey to white), kept fully inside the picture so it reads as one rounded cloud, plus three stray wisps further down.

@@ "const skyTreeXY = () =>"
`skyTreeXY()`: where the picture goes on the world texture. `skySprLost()`: has the phone wiped it? (One pixel of the trunk is checked.)

@@ "'repaintLost',"
If it's been wiped, the world is rebuilt (see [[core/1310-phones-can-throw-away-big-off-screen-ca.js]]).

@@ drawSkyTreeOnWorld
**Painting it into the world** (`drawSkyTreeOnWorld`, a step in `WORLD_DRAW_STEPS`). After the world is painted, the tree is drawn onto both world textures, and a little tree is drawn on the minimap (a green trunk, a white cloud, a gold door).

@@ "'drawWalker',"
**Walking behind it**, in the 16 rows above its base, the hero is drawn and then the tree is drawn **again** over them, clipped to the hero's box (the same trick as walking behind walls, [[world/1570-on-the-world-map-castle-walls-and-house.js]]).

@@ "climbEntrance("
**Stepping onto the doorway** enters floor 1, once (`treeLock` until you step off; `climbEntrance`). Because this file loads after the world was first built, it rebuilds the world once at the end so the tree appears.
