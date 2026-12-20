---
title: Street sweepers hold their brooms
summary: Version 3.249 made sweepers actually hold their brooms: the figure kit is asked to paint a townsperson through a stand-in painter that quietly holds back the arms hanging at their sides, so new arms can be drawn reaching to the broom handle. In Gloamhollow the black mages sweep by magic instead, one hand raised, the broom sweeping by itself in a violet glow.
shots: street_v_square street_g_west
---
@@ ^
### Redrawing the arms

The figure kit ([[art/heroes/2070-high-detail-battle-sprites.js]]) always paints arms hanging down. Rather than add a "holding a broom" option to every figure painter, this file **intercepts** the painting.

**`swpThick(a, x0, y0, x1, y1, w, c)`**: a thick line drawn as a four-cornered polygon: the direction from start to end is turned a quarter turn (`−dy, dx`, normalised and scaled to half the width) to find the offsets for the corners. That's how the new arms and the broom handle are drawn at any angle.

@@ "'tfBuild',"
**`tfBuild`**, for figures marked `sweep` or `cast`:

1. The figure is painted by its usual painter (`TF[kind]`), but handed a **stand-in painter**: a copy of the real one (`Object.assign({}, a, …)`) whose `rect` is replaced. Any rectangle **3 pixels wide**, between rows 14 and 29, to the left or right of the body is an **arm** (sleeve or hand), so it's not drawn but collected in `held`. Everything else is drawn as normal. (Only the left arm, for casting.)
2. From what was held back it learns the **shoulder** height (the topmost rectangle), the **sleeve** colour, the **skin** colour (the hands), and where the arms were.
3. It then draws new arms:
   - **Casting**: the left arm lifted out, an open palm towards the broom.
   - **Sweeping**: the **broom** held across the body, its bristles out on the side the person faces (two frames, `sweep` 1 and 2, with the broom in different positions), and **two arms** reaching from the shoulders to points 16% and 50% of the way down the handle (`lerp`), each ending in a hand.

If anything fails, the normal figure is used.

This relies on a convention of the figure painters (arms are 3-pixel-wide rectangles in that area), so a change to how arms are painted would quietly stop it working; but it saves changing every painter.

@@ swpKey
**`swpKey(id, mode)`**: a sweeping (`a`, `b`) or casting (`c`) version of a townsperson's sprite, made once and cached under its own key with its kit options plus the flag; Gloamhollow's are kept separate (they're black mages, [[towns/streets/2750-gloamhollow-the-city-underground-is-all.js]]).

@@ swpPt
**`swpPt(f, s, tx, ty, face)`**: converts a point on the 36-pixel-wide figure painting into street coordinates for a person, with the same scaling as `folkDrawPose`, mirrored if they face the other way. Used to find the hand and the bristle tip.

@@ "'stDrawFolk',"
### Drawing sweepers

For anyone in the **sweep** pose:

- **In Gloamhollow**: the mage in the casting pose, breathing gently; the **broom** stands beside them, swishing back and forth (`sin` of the sweep phase) and lifting slightly at each end of the stroke (`|cos|`), tilted with the motion. With `lighter` compositing: a violet glow around the broom and the raised hand, a wavering **ribbon of light** from palm to broom (a line through eight points, each nudged by a sine that's strongest in the middle and zero at the ends), sparkles rising from the bristles, and violet dust swept along the cobbles.
- **Everywhere else**: the person holding the broom, alternating between the two broom positions three times a second with a slight rock, and a **puff of dust** off the bristles for the first 60% of each stroke.
