---
title: Hand-drawn summons
summary: Senna's twelve summons, each painted at 3× (330 × 312) with vector shapes snapped to its own palette, plus the guard that repaints cached pictures phones have wiped.
shots: battle_wyrm
---
Senna, the summoner, calls twelve great spirits. Version 3.180 drew each from scratch with vector shapes on a 110 × 104 grid at 3× detail. This is the largest drawing file in the game (over 4,000 lines): almost all of it is the twelve designs, point by point.

It also contains `sumHD`, the **first version of the palette-snapping painter**. The fishing file later copied it into the general-purpose `hdPaint` ([[minigames/fishing/2130-hand-drawn-fishing.js]]), which everything else uses; the two are almost identical (listed under Optimizations & corrections). The entrances themselves, how each summon arrives and attacks, are in [[battle/1000-summon-entrances.js]].

@@ sumHD
**`sumHD(id)`: painting a summon.** A canvas of 330 × 312 real pixels (110 × 104 at 3×) is made and scaled by 3 (`setTransform(K, 0, 0, K, …)`), so designs are written in 110 × 104 units.

`use(c)` remembers every colour the design uses: that set is the palette the picture will be snapped to.

The toolkit (`api`) passed to the design: `P` polygon, `E` ellipse (optionally rotated), `R` rectangle, `L` a round-ended line through points, `B` a smooth curve through points (`quadraticCurveTo` between midpoints, the standard way to draw a smooth line through a list of points), `clip` to draw only inside a shape, and `dot`.

@@ sumHD / snap to the palette
**Snapping to the palette.** Smooth drawing leaves soft edges and blended colours. So, reading the pixels back:

- any pixel less than about 38% solid (alpha below 96) becomes fully transparent, and every other one fully solid: hard edges;
- each solid pixel's colour is replaced by the **closest colour in the design's palette**, measuring distance with red counted ×2, green ×3 and blue ×1, a rough match for how bright each looks to the eye.

The picture now uses only the colours the artist chose, like hand-made pixel art.

@@ sumHD / a two-pixel dark outline
**The outline.** A map of which pixels are solid is made; then every empty pixel within two pixels of a solid one is painted the design's outline colour (`out`), giving a bold dark border.

@@ sumHD / sparkles and motes
**Sparkles, after the snap.** Some designs have an `after` step for tiny bright details that must not be snapped or outlined: single pixels (`px`), snowflakes (`flake`: a plus, a diagonal cross and a white centre) and four-point stars. `rnd` is a small **seeded random number generator** (the Park–Miller "minimal standard": multiply by 16807, keep the remainder after dividing by 2³¹ − 1). Seeded at 1, it gives the same sequence every time, so the sparkles land in the same places every time the picture is drawn.

@@ "SUMMON_HD.glacia ="
**Glacia**, ice ("Frozen Gale"): a maiden of ice. The colours are named by role: `D2`/`D1` deep blues, `M` mid, `L1`/`L2` lights, `WH` white, `SK` skin, `HA` hair in three shades, `GL` a cyan glow. Her hair streams out to the right in layered polygons, then her gown, face and the frozen gale around her, with ice sparkles added after the snap.

@@ "SUMMON_HD.undine ="
**Undine**, water: hair pouring down like a waterfall, the wave she rises from with curling crests and foam, her body, arms opening outward with water spilling from her hands, her head, fin-like ears and a hood of water.

@@ "SUMMON_HD.sylph ="
**Sylph**, wind: wings like four veined leaves of light, swirling wind, a dress of leaves, slender legs and arms, her head and a leaf crown.

@@ "SUMMON_HD.golem ="
**Golem**, earth: legs, a chipped and plated torso with glowing runes, arms like boulders, a head sunk between the shoulders, and moss on the shoulders and crown.

@@ "SUMMON_HD.raijin ="
**Raijin**, thunder: a ring of drums and its rope behind him, a storm cloud, legs crossed on the cloud, his body, arms raised to the drums with sticks, and an oni head with lightning hair.

@@ "SUMMON_HD.ifrit ="
**Ifrit**, fire: a flaming mane behind him, legs, a muscular torso, arms and fists, and a horned head.

@@ "SUMMON_HD.titan ="
**Titan**: legs like hills, a great body of layered rock with green crystals growing from it, arms and fists, grass, moss and a few saplings on his shoulders, and a small head with a heavy brow.

@@ "SUMMON_HD.odin ="
**Odin**: his cape streaming back, his horse's tail, eight legs galloping (Sleipnir), the horse's body and neck, the rider in armour, a raised sword arm, and a winged helmet.

@@ "SUMMON_HD.phoenix ="
**Phoenix**: wings spread wide feather by feather (one loop draws both sides, `s = −1` and `1`, mirrored), falling tail plumes, the body, and the head with crest and beak.

@@ "SUMMON_HD.bahamut ="
**Bahamut**, king of dragons: wings of bone fingers and membrane (again both sides from one loop), a tail curling at his feet, legs, a body with belly plates and a glowing heart, clawed arms, and a long neck with a horned head.

@@ "SUMMON_HD.alexander ="
**Alexander**, the holy fortress: a halo behind the keep, side towers, walls, the keep with masonry, windows, a gate and gold trim, and a golden cross on top.

@@ "SUMMON_HD.leviathan ="
**Leviathan**, the sea serpent: fins along its back, a coiling body (outline, base, belly), a head with open jaws, and the sea it rises from, with sparkling spray added after the snap.

@@ "'sumSprite',"
**Using them.** The `sumSprite` hook returns the hand-drawn picture for any summon that has one, painting it the first time and caching it in `SUMMON_ART` under `hd_` plus the id; otherwise the older summon picture.

@@ hrKeep
**Guarding cached pictures.** Phones can wipe small cached canvases while the app is in the background, and the picture comes back blank. Two functions guard against it (they're used for every cached picture in the game, not just summons):

**`hrKeep(cv, data)`** saves a copy of the canvas's pixels on the canvas itself (`_keep`), and finds the first clearly solid pixel (alpha over 200) to use as a **probe** (`_probe`).

@@ hrEnsure
**`hrEnsure(cv)`** is called before drawing a cached picture. At most once a second per canvas, it reads the probe pixel; if it has gone transparent, the canvas was wiped, so the saved pixels are put back (and the size restored if that was lost too). Cheap enough to call every frame.

@@ "const wake = () => {"
When the app comes back to the front (the page becomes visible, is shown again, or gets focus), every cached picture's "last checked" time is reset, so each one is checked the next time it's drawn rather than up to a second later.
