---
title: Bobby, hand-drawn like the heroes
summary: Version 3.230 drew Bobby from scratch in the heroes' detailed style, matching his portrait: black hair greying at the temples, a bushy mustache and stubble, a red flannel shirt with rolled sleeves, blue overalls with brass buttons, and work boots. He has a front and a back view and a stepping walk.
shots: map_farm
---
@@ ^
These painters use the **hero art kit** ([[art/heroes]]): each is a function given a drawing object `a` (rectangles `rect`, lines `line`, pixels `px`, ellipses `ell`, polygons `poly`, on a grid 36 pixels wide, three times the old 12-pixel sprite, drawn at a third of its size so the detail shows on high-resolution screens) and a palette `P`. `pShade(colour, amount)` makes a lighter (positive) or darker (negative) version of a colour, which is how all the shading here is done from a handful of base colours.

**`BOB_PAL`**: skin, hair (black), grey (his temples), flannel (red), overalls (blue), boots (brown), and the cream of his collar.

@@ bobLegs
**`bobLegs(a, P, back)`**: two denim legs (polygons) with a lighter edge on one side and a darker one on the other (swapped when seen from behind, since the light comes from the same side), a seam, a rolled cuff, and the **work boots** with a light top edge, dark sole, heel, and a brass eyelet. `P._lift` raises one foot or the other for the walk.

@@ bobFlannel
**`bobFlannel(a, x0, y0, w, h, f)`**: the **plaid**: the base colour, dark vertical lines every 4 pixels and slightly dark horizontal ones every 3, so they cross into a check, and a light edge. Used for the shirt body and both sleeves.

@@ "HR_ART.bobby = function (a, P) {"
**`HR_ART.bobby`**, from the front, built up from back to front like a painter would:

- **Legs** and the **flannel** shirt body.
- The **overall bib**: a polygon over the chest, the straps over the shoulders, **brass buttons**, and a bib pocket with a **pencil stub**.
- **Sleeves rolled to the elbow**: flannel to the elbow, a cream roll, then bare forearms and hands; they swing opposite each other with `P._sw` when he walks.
- **Collar and neck**.
- **The face**: a broad ellipse in skin colour, shaded on one side, with ears.
- **Hair**: short and black, neatly cut, with highlights, and **grey at the temples** (the `gr` colour beside his ears).
- **Brows, smiling crinkled eyes** (short curved lines rather than round eyes) and **crow's feet**.
- A nose and **rosy cheeks**.
- The **bushy mustache**, a smile under it, and **stubble** (scattered darker pixels on the jaw).

The `'h'` given to some shapes marks them as hair, which the kit can treat separately (for hats).

@@ "HR_BACK.bobby = function (a, P) {"
**`HR_BACK.bobby`**, from behind: legs and boots, the shirt, the **seat of the overalls** with two back pockets, the straps **crossing in an X** with a buckle, both sleeves and forearms, the collar, and the back of his head, with grey at the temples and a greying nape.

@@ "const B = NPCSPR.bobby;"
**Joining the heroes' drawing**: his sprite gets the new colours, the standard man's pixel outline (`VMAP.man`, used for its size and as a fallback) and `hrKey: 'bobby'`, which tells the hero drawing code to use the painters above. Any cached old drawing of him is thrown away.

@@ "const bobView = n => {"
**Walking** (`drawBobbyWalking`, which `drawSprite` tries first for Bobby):  while Bobby is sliding between tiles on the main screen, his pose comes from the direction: walking up shows his **back**, down his **front**, and sideways his front, mirrored to face the way he's going. The step cycle `[1, 0, 2, 0]` at 7 a second is the usual walk: left foot, together, right foot, together. Lying down, knocked out, or standing still, the normal drawing is used. Bobby's entry in the people list is looked up again only when the list changes, not on every drawing.

