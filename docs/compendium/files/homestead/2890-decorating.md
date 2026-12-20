---
title: Decorating
summary: Version 3.239 lets you decorate every Hero's Diner and the farmhouse: wall paints and wallpapers (stripes, polka dots, hearts, roses, stars), new floors, and finishes for cabinets, tables, chairs, sofas and bedding. Each choice is bought once per place and free to switch back to. Furniture is recoloured on the fly by converting colours to hue, saturation and lightness and moving the right ones to the chosen finish, without changing any of the furniture painters. It also adds twelve new catalog pieces.
shots: map_farmhouse map_diner_village
---
@@ ^
### The choices

**`DEC_WALLS`**: the walls as built, six paints (cream, blush pink, lavender, mint, butter yellow, sky blue) and five wallpapers with a pattern and a second colour. **`DEC_FIN`**: finishes for wood (whitewashed, the pastels, dark walnut, black lacquer). **`DEC_SOFA`**: upholstery (pink velvet, lavender, powder blue, cream linen, ruby, mustard gold). Six new **floors** join the diners' floor list (`DFLOORS`): three checkers, a heart tile, rose-washed planks and a cloud carpet.

@@ "const DEC_CATS = ["
**`DEC_CATS`**: the categories: walls, cabinets and counters, tables, chairs, and (farmhouse only) sofas and bedding.

@@ decTarget
**`decTarget()`**: what's being decorated: the diner you're in, or the farmhouse. **`decOf(o)`**: its choices.

@@ decHSL
### Recolouring with HSL

Colours in the game are written as red, green and blue (`#c8904a`). To turn a piece of brown wood **lavender** while keeping its light and shade, it helps to think in **HSL**: **hue** (which colour, as an angle round the colour wheel: red 0°, green 120°, blue 240°), **saturation** (how vivid) and **lightness**.

**`decHSL(hex)`**: converts RGB to HSL with the standard formulas: lightness is the average of the largest and smallest channel; saturation is their difference relative to lightness; hue depends on which channel is largest. **`decHex(h, s, l)`** converts back (a compact version of the standard formula that computes each channel from the hue's position on the wheel).

@@ "const DEC_FAM = {"
**`DEC_FAM`**: colour **families**, tested in HSL: **wood** (an orange-brown hue between 12° and 48°, not grey, not too dark or pale), **green** (paint on cabinets, upholstery) and **red** (cushions).

@@ decMapper
**`decMapper(fams, target, ref)`**: makes a function that recolours: any colour in one of the given families becomes the **target's** hue and saturation, with its lightness shifted by however much it differed from a reference lightness (`ref`). So a highlight stays lighter and a shadow darker than the base, just in the new colour. (The shift is softened for very pale targets, so whitewash doesn't wash out.) Results are cached; anything not in the families, or not a `#rrggbb` string, is left alone.

@@ decProxy
**`decProxy(obj, map)`**: the trick that applies it. A JavaScript **`Proxy`** wraps an object and can intercept every property read. Here, it wraps the painter object (`a`, the hand-drawing kit): every function read from it is replaced by one that passes each **string argument** (the colours) through the recolouring function before calling the real one. The furniture painters don't know anything has changed; they ask for brown, and the canvas receives lavender.

@@ decMap
**`decMap(cat)`**: the recolouring for a category, if a finish is chosen: upholstery recolours greens and reds; cabinets, greens and wood; tables and chairs, wood.

@@ decChairMap
**`decChairMap()`**: chairs recolour their wood, and their **cushions** follow: cream on pink, blush or butter chairs; pink on white, mint or sky; deep red on dark ones.

@@ "for (const [cat, chars] of ["
**Hooking the painters**: each affected furniture painter (counters, tables, chairs, sofas, the bed, and the catalog's table and chair) is wrapped to receive the proxied painter when a finish is chosen.

@@ "'isoShell',"
### Walls and floors

**The room's shell** (`isoShell`) is painted with the chosen wall colour (and a matching trim for the pastels), then the wallpaper **pattern** over it, and in the farmhouse the chosen floor.

@@ decPattern
**`decPattern`**: the wallpaper, drawn onto both walls: **stripes** (vertical bands every half tile), or a grid of motifs, offset on alternate rows: **dots**, **hearts** (two circles and a triangle), **roses** (a leaf, a bloom and a highlight) or **stars** (an eight-point polygon).

@@ "fl =>"
**The new floors** in isometric rooms: checkers of half-tile squares with grout lines, the heart tile, rose planks with staggered joints, and the **cloud carpet** (clusters of three ellipses scattered evenly by the `(i × 37) % 97` trick).

@@ "dp =>"
And the same floors drawn flat, 16 × 16, for the flat view.

@@ decSwatch
### Choosing

**`decSwatch(cat, k)`**: a little sample of each choice, in CSS: a plain colour, or a pattern made with `repeating-linear-gradient` (stripes) or `radial-gradient` (dots). **`decPanel(owner, where)`**: the choices for each category as swatch buttons, marking the current one, owned ones, and disabling ones you can't afford.

@@ decPick
**`decPick(owner, cat, k, where)`**: choosing: if it's not owned yet, pay for it (once); then use it, clear the cached room paintings so the room is repainted, and save.

@@ "dd =>"
**At the diners**: the panel goes above the floor choices in the diner's Customize tab; choosing a new floor there also clears the cached room.

@@ "let catDecor = false;"
**At the farmhouse**: the catalog gets **Furniture** and **Decorate** toggles; Decorate shows the panel and the floors.

@@ "Object.assign(FURN, {"
### New catalog pieces

A vanity table, a tea party table, a princess armchair, a vase of roses, a pot of tulips, a plush unicorn, a teddy bear, a fairy-light tree, a dollhouse, a golden harp, a canopy daybed, a songbird cage, a heart rug and a pink shag rug, each with a sprite (for the flat view) and an isometric painter.

@@ "const rg = FURN_ISO.rug;"
**The two new rugs**:

- **The pink shag rug**: an oval, with 30 tufts placed on a **golden-angle spiral**: each tuft is 2.4 radians (about 137.5°) round from the last, at a distance growing with the square root of its number. This is the pattern of seeds in a sunflower head: it spreads points evenly over a disc with no gaps or lines.
- **The heart rug**: a circle with a **heart** on it, traced with the classic parametric heart curve: x = 16 sin³t, y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t, for t from 0 to 2π.
