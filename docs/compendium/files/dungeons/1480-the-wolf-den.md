---
title: The Wolf Den
summary: A cave in the central mountains, twenty levels deep: six wolves to every fight, each level tougher than the last, a hunter who leads you back down, and Moonfang the Pack Alpha with her whole pack at the bottom.
---
The third of the twenty-floor dungeons (v3.120), built like the Sky Tree ([[dungeons/1450-the-sky-tree.js]]) and the Rabbit Hole ([[dungeons/1460-the-rabbit-hole.js]]), with two differences: difficulty rises **every level**, not every five, and the boss brings a pack.

@@ ^
**`DEN_AT`**: the cave mouth on the world map. **The wolves**, made by `W(o)` from the Grey Wolf's look:

| Wolf | HP | Notes |
|---|---|---|
| Grey Wolf | 3,000 | |
| Frost Wolf | 3,600 | Icy Breath on everyone |
| Shadow Wolf | 3,300 | Night Veil confuses |
| Dire Wolf | 5,200 | Bowl Over on everyone |
| **Moonfang, the Pack Alpha** | 30,000 | Alpha Bite, Howl of the Pack, Moon Rend, Savage Lunge (1,000–1,150) |

@@ tintPal
**`tintPal(p, c, a)`** tints a whole palette (here written as a function; the other two dungeons do the same inline). Backdrops: the den and the alpha's lair (dark red).

**Four sections**: the Den Mouth, the Bone Caverns, the Howling Depths and the Alpha's Lair; each with a name prefix (Young, Wild, Savage, Elder), a tint and a palette.

@@ "const wdMult = n =>"
**Every level is tougher.** `wdMult(n)` = 0.75 + 0.075 × (n − 1): from 0.75 on level 1 to 2.175 on level 20, **a step every level**. So instead of four tiers of five wolves, there are **100 wolf monsters**, one of each kind for every level (`wd7_frostwolf`). HP, experience and gold scale with it, attacks by (0.7 + 0.3 × mult), and colours are tinted lightly (18%) by section.

@@ wdGen
**`wdGen(n)`**: each level from the cave generator, with its own seeds.

@@ makeDenFloor
**`makeDenFloor(n)`**, from the pieces every climbing dungeon shares ([[dungeons/0355-the-climbing-dungeons-kit.js]]):

- **Stairs** link to the levels above and below.
- **The bottom:** Moonfang guards a Grand Elixir with five level-20 wolves.
- **Chests**, plus loot.
- **Hunter Rowan** on level 1 leads you back down by the hunters' trail.
- **Encounters:** every group is **six** of this level's wolves.
- **Deepest level:** recorded as `denMax`.

@@ "climbDungeon('wd'"
Levels `wd1` to `wd20` are made on demand (`climbDungeon`).

@@ denArt
**`denArt(c)`**: tunnels leading down, **lit passages** leading up, bones scattered in the Bone Caverns, and in the Alpha's Lair, **moonlight** falling through a crack.

@@ "climbBossFalls("
Moonfang's defeat is recorded (`climbBossFalls`).

@@ "'layoutFoes',"
**Placing the pack.** The battle normally lays enemies out in rows. When the first of five or more enemies is **Moonfang** (or the Frog King, who also comes with a crowd), she's drawn big (scale 4) on the left, and the five others at half size (scale 2) in two columns to her right. `by` is where each stands, and `ay` (where attacks aim) is the middle of its body, worked out from its map's height and scale.

@@ "const T_DEN = 25;"
**On the world map**: a new entrance tile for the real seed.

@@ drawDenMouth
**`drawDenMouth(c, X, Y)`** paints the cave mouth onto the tile: an arch (rounded top from the circle equation, as with the Sky Tree's door), darkness inside, two rocks, and **bones** at the entrance, a warning.

@@ drawWolfDenOnWorld
It's painted (`drawWolfDenOnWorld`, a step in `WORLD_DRAW_STEPS`) into both world textures and marked on the minimap. Stepping onto it enters level 1.

