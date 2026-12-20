---
title: Hand-drawn monsters, part 1 — the overworld regulars
summary: How hand-drawn monster art replaces the pixel sprites, and the first ten designs: hare, slime, wolf, ray, imp, goblin, bat, scorpion, mandrake and salamander.
shots: battle_goblin_slime_wolf battle_mandrake_bat_imp battle_ray_thornhare_scorpion battle_ogre_salamander_bogfrog
---
Version 3.209 redrew every monster by hand with `hdPaint`, the vector painter that snaps to a palette (see [[hand-drawn-art|Hand-drawn art]]). This file sets up the system and holds the first ten designs; parts 2 to 5 add the rest.

**How a design is written.** Each design is a function `(a, C, sh)`:

- `a` is the hdPaint toolkit: `a.E` ellipses (the workhorse: most bodies are stacks of ellipses), `a.P` polygons, `a.L` lines, `a.B` smooth curves, `a.dot` single pixels.
- `C('b')` reads colour `b` from the monster's palette (the same letters as its old pixel map), with an optional fallback.
- `sh` is `pShade`, for highlights and shadows of those colours.

Coordinates are in the old sprite's units (one old map pixel = one unit), at the old size, facing left like the old map. hdPaint draws at 3×, so each unit holds 3 × 3 real pixels and decimals like `2.25` place detail between old pixels.

Designs are drawn **back to front**, in layers: far legs, then body, then near legs, then head; each part usually as a dark ellipse with a slightly smaller main-colour ellipse on top (so the dark one shows as a rim of shadow), then a lighter ellipse offset toward the top for a highlight.

@@ ^
`MON_ART` holds the designs by monster key, and `MON_HD` the finished pictures. `monSig(def)` is a fingerprint of a monster's old pixel map, cached on the definition.

@@ monArtFor
**`monArtFor(def)`: which design to use.** Many monsters are recolours of another, sharing its pixel map (wolves, frost wolves, den wolves…). Rather than list them, the first time a monster is drawn this looks for a monster with a design whose map is identical, and remembers the answer in `_hdk` (`null` if none). Hens and farm animals (`hrHen`, `hrAni`) are drawn elsewhere and skipped.

@@ monCanvas
**`monCanvas(def, white)`: the finished picture.** The cache key is the design plus the monster's exact palette (and `|w` for the white flash), so each recolour is painted once in its own colours.

The white version is made from the normal one: copy it, then fill the whole canvas white with `source-in`, which only paints where something is already drawn: a white silhouette.

The normal version is painted with hdPaint, one unit bigger on each side (`tx: 1, ty: 1`) to leave room for the dark outline (`#140c14`). The result is protected against phones wiping it with `hrKeep`.

@@ "'drawMon',"
**The `drawMon` hook.** If the monster has a design, its picture is drawn instead of the pixel sprite: placed exactly where the old sprite would be (centred on `cx`, standing on `by`), scaled by the monster's size `s`, and mirrored (`scale(-1, 1)`) so it faces right, toward the party. Otherwise the old pixel drawer runs.

@@ "MON_ART.thornhare ="
**Thornhare**, a wild hare with a briar tail. Two tall ears (dark outer, pink inner, tilted with the ellipse's rotation), a briar tail drawn as a curve with three thorns (small triangles) and two leaves; the hind leg and body (a dark oval, a main oval, shading and highlight, a white belly); feet; then the head with a white muzzle, pink nose, an eye with a white glint, whiskers (two thin lines), and three dark fur strokes along the back.

@@ "MON_ART.slime ="
**Bog Slime**, a quivering mound: an outer polygon for the dark edge of the mound and a slightly smaller one in the main colour, a glossy highlight (a pale crescent near the top), and eyes.

@@ "MON_ART.wolf ="
**Grave Wolf**, lean and low with hackles up and jaws open. Drawn back to front: the tail, the far legs (darker, since they're in shadow), the body, the near legs, then the chest ruff and head with the open jaws.

@@ "MON_ART.ray ="
**Sand Ray**, a broad flat glider: wide wing-shaped body polygons, shading across the wings, eyes, and a long barbed tail.

@@ "MON_ART.imp ="
**Stone Imp**, a squat horned gargoyle with glowing eyes: wings first (behind), horns, then legs, body and arms, then the head.

@@ "MON_ART.goblin ="
**Goblin**: a rusty knife (drawn first, held behind), legs, a ragged tunic, arms, and the head with big ears and yellow eyes.

@@ "MON_ART.bat ="
**Dusk Bat**: ragged wings with finger bones (lines radiating from the wrist, with the membrane between), a small furry body, fangs and red eyes.

@@ "MON_ART.scorpion ="
**Dune Scorpion**: the tail raised over the back in armoured segments with the stinger, the segmented body, and pincers held forward.

@@ "MON_ART.mandrake ="
**Mandrake**, a screaming root crowned with leaves: root limbs, the root body with its screaming face, and the crown of leaves.

@@ "MON_ART.salamander ="
**Ash Salamander**, an ember-backed lizard: its burning tail flame, far legs, tail and body, near legs, then the head.
