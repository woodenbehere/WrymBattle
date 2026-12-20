---
title: Heroes walk
summary: Back views of every hero for walking up into a room, and the walking cycle: three poses per direction, drawn once and cached.
shots: map_farmhouse map_castle inn_town
---
Version 3.189 let the heroes walk with proper steps in the walk-in maps, and turn their backs when walking up. Front and side views reuse the battle designs in `HR_ART` ([[art/heroes/2080-hand-drawn-battle-sprites.js]]); this file adds `HR_BACK`, the five heroes drawn from behind, and the code that draws any hero in any pose.

The trick that makes walking cheap: each design reads `P._lift` (how many pixels each foot is lifted) and `P._sw` (which way the arms swing). Drawing the same design with different values gives each step of the walk.

@@ HR_BACK
**Garrick from behind.** The same colour set-up as the front view. Calves and boot heels, each shortened by its foot's lift; the back plate of his armour; his arms, the sword hand on the left and the other hanging; a long cape for the paladin; shoulder plates; and the back of the helmet with a sliver of cheek showing on the left.

@@ HR_BACK / thief(a, P, prom)
**Vesh from behind.** Legs in his stance, the tunic's back, the dagger hand on the left, his hair (or hood), and the scarf knotted at the nape with its tails streaming.

@@ HR_BACK / white(a, P, prom)
**Ilse from behind.** Her robe and staff, then the hood from behind, its cowl point falling down her back.

@@ HR_BACK / black(a, P, prom)
**Morrow from behind.** Robe, staff and hood or tall hat; the beard still shows past his ears.

@@ HR_BACK / summoner(a, P, prom)
**Senna from behind.** Her robe, the sash tied in a bow at the back, her long hair down her back over everything, and her circlet and horn ornaments from behind.

@@ heroPoseOf
**`heroPoseOf(w)`** works out a walker's pose: `v` is the view (`'f'` front or side, `'b'` back) and `st` the step. While moving, the step cycles `1, 0, 2, 0` about seven times a second (`walkT × 7`): left foot up, both down, right foot up, both down. Standing still, it's 0.

@@ hrPose
**`hrPose(k, view, step)`** returns the picture for hero sprite `k` (with a `P` for promoted) in a view and step. The design comes from `HR_BACK` for the back view, else `HR_ART`.

The cache key `sig` includes the palette's colours, so a recoloured outfit gets its own pictures. A cached picture is checked with `hrEnsure` and returned.

Otherwise the design is painted with `hrPaint` (36 wide, offset to stand on the bottom edge), with a copy of the palette that adds the step's foot lift and arm swing: step 1 lifts the left foot 3 pixels and swings one way; step 2 lifts the right and swings the other. `hrCanvas` turns it into an outlined picture, which is cached. So each hero has at most 3 steps × 2 views = 6 pictures per outfit.

@@ hrDrawPose
**`hrDrawPose(c, spr, x, y, view, step, flip)`** draws a hero's pose with its feet at `x, y`, anchored exactly like `drawSprite`, so either can be used in the same place. `L` is one real pixel at 3× (a third of a game pixel). On a step frame the whole picture is raised by one real pixel, a small bounce. `flip` mirrors it to walk right. It returns `false` if there's no picture, so the caller can fall back to the plain sprite.
