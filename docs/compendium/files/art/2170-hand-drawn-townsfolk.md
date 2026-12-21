---
title: Hand-drawn townsfolk
summary: Every villager drawn at 3× from a few body templates, faces, hair styles and headwear, chosen per kind of person by a spec, in their own colours. Also turns on 3× drawing in towns.
shots: street_t_main street_v_square inn_coralhaven map_castle
---
Towns are full of people: farmers, miners, guards, bards, nuns, wizards, kings. Version 3.185 drew them all at 3× without drawing each one separately. Instead there are **templates** (a man, a woman, a child, a dwarf, a king…) built from shared **parts** (faces, hair, hats), and a **spec** for each kind of villager saying which template and which options to use. Colours come from each villager's own palette, so every villager still looks different. The specs are in [[data/2160-tf-spec.js]].

All drawing uses the `hrPaint` pixel toolkit (see [[hand-drawn-art|Hand-drawn art]]). Coordinates are on a 36-pixel-wide canvas with the figure's centre at `cx = 18`.

@@ tfFace
**`tfFace(a, cx, y, P, o)`: a face.** A skin-coloured oval 12 × 12, shaded on the right with a polygon, with ears.

- With `o.shadow` (hooded figures whose face is hidden), the face is covered by the shadow colour and only two glowing eyes show.
- Otherwise: two eyes (lashes, an iris and a white).
- Feminine faces (`fem`) get flicked lashes, blush and a rose mouth; others get brows (darker than the hair, or a given colour) and a mouth unless bearded.
- A two-pixel nose, and an optional beard: a nine-point polygon from the cheeks to a point at the chin, with a mouth line and three strands.

@@ tfHair
**`tfHair(a, cx, y, h, o)`: hair**, with a highlight and shadow made from the hair colour. Options: `bald` (just tufts at the sides), `long` (hair falling behind the shoulders, drawn before the face so it sits behind), or the default short cut over the top of the head.

@@ tfHead
**`tfHead(a, cx, y, P, o)`: a whole head.** Long or feminine hair goes behind the face first; then the face; then the hair on top (unless a hood or helmet covers it). Then headwear, chosen by options:

- `hood`, with an optional `mask` over the lower face;
- `hat`, with an optional `feather` (the bard);
- `straw` (the farmer's straw hat);
- `wizhat`, a tall pointed wizard's hat;
- `helmet`, with an optional miner's `lamp`;
- `crown`, `cap` and `flower`.

@@ TF
**`TF`: the body templates.** Each is `(a, P, o)`: the toolkit, the villager's palette and the options from their spec.

**`man`**: an optional cape behind; legs and boots; a tunic (`top`, or the palette's `t`) with light and dark shades, or a robe, a vest, a coat or an apron; arms; held items like a staff or a lute; then `tfHead`.

@@ TF / woman(a, P, o)
**`woman`**: a dress instead of tunic and legs, an optional apron (maids, and women with an apron colour), and a feminine head with long hair.

@@ TF / kid(a, P, o)
**`kid`**: a smaller, shorter figure with a big head.

@@ TF / dwarf(a, P, o)
**`dwarf`**: short and broad, with a big beard: the people of Ironhold.

@@ TF / king(a, P, o)
**`king`**: royal robes and a crown. **`queen`** is the woman template drawn with a crown, a sash in the palette's gold and a panelled dress.

@@ TF / guard(a, P, o)
**`guard`**, **`smith`**, **`nun`**, **`wiz`** and **`inkwell`**: guards in helmets and armour, the blacksmith, Sister Marisol's habit, wizards in long robes and pointed hats, and Inkwell the name-keeper, each built from the same pieces with their own extras.

@@ tfSpecFor
**`tfSpecFor(spr)`: which template?** Finds the villager's key in `NPCSPR` (by identity: the sprite object itself), and returns its spec from `TF_SPEC`, such as `farmer: ['man', { straw: 1 }]` or `miner: ['man', { helmet: '#c8a040', lamp: 1, bald: 1 }]`. Generic villagers without a spec are recognised by which shared body map they use (`VMAP.man`, `woman`, `kid`, `dwarf`). Anything else returns `null` and keeps its old look.

@@ tfBuild
**`tfBuild(spr, spec)`: draw one.** Paints on a 36-pixel-wide `hrPaint` grid. The palette gets default skin and boot colours if missing. Options whose value starts with `@` are read from the palette: `hood: '@h'` means "a hood in this villager's hair colour", so a ranger's hood matches whatever colours they were given. Maids (and women with an apron colour) get an apron. Then the template draws.

@@ "'hrBuildNpc',"
The `hrBuildNpc` hook uses this for every villager that has a spec, falling back to the older look if drawing fails (the error is logged).

@@ userZoomedOut
**Towns at 3×.** Until now only battle and fishing drew at 3×. `hrTown()` is true in any walk-in map except the airship's top deck, while the big map isn't open and the player hasn't zoomed out with the touch zoom (`userZoomedOut`). `hrScene` ([[art/heroes/2070-high-detail-battle-sprites.js]]) counts it as one of its conditions, so towns, the homestead and every interior draw at 3× too. Whether the player has zoomed out is asked of `czPlace` (where zooming out is possible at all), not of `czZoomable`, just as the original zoom test was.

@@ "'czActive',"
When a town is drawing at 3×, the touch zoom is told it isn't zoomed (`czActive` returns false), so the magnifier still shows and 3× isn't mistaken for zooming in.
