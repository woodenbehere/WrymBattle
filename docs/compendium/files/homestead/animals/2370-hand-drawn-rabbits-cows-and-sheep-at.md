---
title: Hand-drawn rabbits, cows and sheep
summary: Version 3.203 drew the rabbits, cows and sheep at the heroes' detail, each in standing, moving and eating poses plus lying down; the horse and rider push through forest and wade through swamp on the world map; and the barn got hay racks that cows and sheep amble over to, eat at, and wander away from.
shots: map_barn map_rabbitry overworld
---
@@ ^
**`ANI_PAL`**: colours for every coat: four rabbits, two cows, two sheep.

@@ bunnyArt
### Painting the animals

Each is painted with the hand-drawing kit (`hdPaint`, [[minigames/fishing/2130-hand-drawn-fishing.js]]) at 3× and outlined, in a few frames:

- **`bunnyArt(k, fr)`** (14 × 11): a round body, a white tail, long ears (one tipped), a pink nose and whiskers; frame 1 **hops** (lifted 1.2 pixels, hind legs stretched), frame 2 **nibbles** (head lowered).

@@ cowArt
- **`cowArt(k, fr)`** (26 × 15): a deep body with patches, an udder, four legs with hooves (alternating in the walking frame), a swishing tail with a tuft, the head with horns, ears, a pink muzzle with nostrils, and an eye; frame 2 lowers the head to **graze**.

@@ sheepArt
- **`sheepArt(k, fr)`** (20 × 14): the **fleece** built from many overlapping circles in two shades (a lumpy cloud), a dark face and legs, ears sticking out; walking and grazing frames like the cow's.

@@ "const ANI_FN = {"
**`ANI_FN`**: which painter goes with which animal. **`aniCanvas(k, fr)`**: each frame painted once and cached; frame 3 is lying down.

@@ aniLie
**`aniLie(k)`**: lying down is made from the **standing** painting rather than painted again: it's drawn **sunk** a few pixels into the straw (4.3 for cows, 3.7 for sheep) and clipped at the bottom so the legs disappear, then two folded legs are drawn as ellipses at the bottom edge with a line of straw along it. `quant: false` skips the kit's colour step, since the image is already finished.

@@ drawIsoAnimal
**Drawing them** in an isometric room (`drawIsoAnimal`, which `isoPerson` uses for them): a per-animal offset `h` from position, so they don't move in unison. Rabbits **hop** for half a unit and **nibble** for most of another in every 5-unit cycle. Cows and sheep lie down when resting (`o.rest`), **eat** at a hay rack with their heads down for 4.2 of every 7 seconds, walk with alternating legs when moving, and otherwise stand. A shadow sized to the animal (4, 7 or 9 pixels), then the painting, mirrored to face the way it's going.

@@ drawRiderWild
### The rider on rough ground

**`drawRiderWild(lead)`**: on foot, the party sinks into forest and swamp tiles on the world map ([[world/0190-world-map.js]]); now the horse does too.

- **Forest**: horse and rider are drawn **clipped** at 7 pixels above the ground line (`c.clip()` to a rectangle ending there), so their legs are hidden, then a strip of undergrowth is drawn over the cut: 27 columns of fixed heights (`L`), in two greens, swaying a pixel every third column while moving.
- **Swamp**: clipped at 4 pixels, then water around the legs, a **ripple** spreading outwards and fading (`rip` runs from 0 to 1, faster while moving), splashes when moving, and reeds with cattails either side.
- **Anywhere else**: the normal rider.

@@ "const BARN_RACKS = ["
### Hay racks in the barn

**`BARN_RACKS`**: where the racks stand (cows' on the left of the aisle, sheep's on the right). The barn's `build` is wrapped to put them in (`Ȗ`), solid and bumpable.

@@ "BIG_TILE['Ȗ'] ="
**In 3D** ([[homestead/2290-the-farm-buildings-go-isometric.js]]): a wooden base, a bed of hay, slatted sides, top rails, corner posts only at the ends of a run of racks (so neighbouring racks join into one long one), and wisps of hay sticking up.

@@ "layer('interact', 'barn@13015'"
Walking into one gives a line.

@@ barnSpots
**`barnSpots(cow)`**: the free tiles beside the racks for cows or for sheep. The test `cow !== x < 17` relies on **precedence**: `<` is evaluated before `!==`, so it reads `cow !== (x < 17)`, skipping left-hand racks for sheep and right-hand ones for cows.

@@ barnAnimalsWander
**Feeding** (`barnAnimalsWander`, one of the steps of `wanderNPCs`, in the barn), for each cow and sheep that isn't lying down:

- **A timer** `ft` (starting at a random point up to 20 seconds so they don't all go at once) switches between **roaming** its pen for 18 to 40 seconds and **feeding** for 22 to 40.
- **Going to feed**: it picks a free spot by a rack and stops wandering. Every half second to a second it takes a step towards it, trying the horizontal direction first, then the vertical, never onto a solid tile, your tile, or another animal. If it can't move, there's a 15% chance each try that it gives up and roams again, so animals don't stay jammed.
- **At the rack**: it faces the rack and eats (the grazing pose above).

Then the normal wandering runs for everyone else.

