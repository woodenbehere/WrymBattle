---
title: Hand-drawn battle heroes
summary: The five heroes drawn from scratch with the pixel painter hrPaint, 36 pixels wide, in their plain and promoted looks.
shots: battle_wyrm battle_frostwyrm
---
Version 3.179 redrew each hero from scratch instead of enlarging the old 12-pixel sprite. Each hero is a function in `HR_ART` that paints with rectangles, polygons, lines and ellipses on a 36-pixel-wide grid, using `hrPaint` ([[art/0055-the-drawing-toolkit.js]]). [[art/heroes/2070-high-detail-battle-sprites.js]] picks these up through `hrBuild`, shades and outlines them, and caches them. The chapter [[hand-drawn-art|Hand-drawn art]] explains the painter in general.

@@ HR_ART
**`HR_ART`**: one function per hero, `(a, P, prom)`: the toolkit, the hero's palette, and whether they're promoted.

**Garrick (`fighter`).** The colours are read from the palette and shaded with `pShade` into light and dark versions: skin (`s`, `S1`), helmet (`hm`, `hmH`, `hmD`), gold (`g`), boots (`k`), body (`b`). Promoted, his armour uses the palette's armour colours and he has a red cape.

`P._lift` and `P._sw` come from the walking animation ([[art/heroes/2210-heroes-walk.js]]): how far each foot is lifted and how far the arms swing, so the same design draws every step of the walk.

Promoted, the cape comes first (two polygons, the far half darker) so the body covers its top.

@@ HR_ART / legs and boots
Legs: two rectangles, each shortened by its foot's lift, with a light edge on the left leg and a dark edge on the right. Boots: rectangles with a darker toe and a light top line. Promoted, a dark band crosses the greaves.

@@ HR_ART / /* body */
The tunic or breastplate is a four-sided polygon, wider at the hips, followed by shading, a belt and a buckle.

@@ HR_ART / pauldrons
Shoulder plates (`pauldrons`) in the armour or dark body colour, then the arms as polygons angled forward, with hands of skin.

@@ HR_ART / sword
His sword, held upright in front: a blade three pixels wide (dark edge, bright middle, light edge), a pointed tip, a gold crossguard with a light and a dark end, his fist around the grip, the grip and the pommel.

@@ HR_ART / /* head */
The head: the neck in shadow, then the face as an eight-sided polygon (redrawn in 3.202.1 so the helmet's dome doesn't spill over it), its right side in shadow and a line of stubble along the jaw. Then the helmet over it, with highlights and a dark rim, and the face's features. Promoted, the helmet becomes a crowned paladin's helm.

@@ HR_ART / thief(a, P, prom)
**Vesh (`thief`).** In a low ready stance: legs set wide as polygons, a belted tunic, a scarf whose tail trails behind (further when promoted), arms forward with a dagger.

@@ HR_ART / a mess of green hair
Plain: a mess of green hair swept back, drawn as overlapping ellipses with highlights and dark locks.

@@ HR_ART / a dark hood, mask and red headband
Promoted: a dark hood, a mask over the lower face and a red headband, the look of a master thief.

@@ HR_ART / white(a, P, prom)
**Ilse (`white`).** A staff first (behind her), a long robe as a polygon flaring at the hem with folds, sleeves and hands, then the hood: an ellipse framing the face, with trim, highlights and the face itself. Promoted, gold trim and ornaments.

@@ HR_ART / black(a, P, prom)
**Morrow (`black`).** A staff (taller when promoted), a long robe, then his head.

@@ HR_ART / the hood, deep in shadow
Plain: a deep hood where only the glowing eyes and the white beard catch the light.

@@ HR_ART / a tall pointed hat
Promoted: a tall pointed hat with a green band and a great white beard: the archmage.

@@ HR_ART / summoner(a, P, prom)
**Senna (`summoner`).** Hair falling down her back is drawn first, then (promoted) a rose-pink mantle from the shoulder, the robe, a sash and belt, sleeves and hands, neck and collar, the head, bangs and a lock framing the face, a gold circlet, horn ornaments in her hair (raised when promoted), and boots that lift as she walks.
