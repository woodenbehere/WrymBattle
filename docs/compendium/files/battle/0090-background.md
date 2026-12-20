---
title: The dragon's battleground
summary: The volcanic backdrop for the Ember Wyrm fight, painted once with gradients, random embers, two mountain ridges made of sine waves, scattered rubble and glowing cracks.
shots: battle_wyrm
---
The battle's backdrop is painted **once** onto its own canvas `bg` when a battle starts, then copied to the screen every frame (cheap) behind the moving fighters. `makeBg` paints the volcanic slopes where the Ember Wyrm is fought; every other battle uses `makeFieldBg` ([[battle/0180-a-battle-on-the-world-map-uses-the-grou.js]]) or a later painter.

This is **procedural art**: nothing is drawn by hand; random numbers and a few formulas make a picture that's slightly different every fight.

@@ makeBg
**The sky.** A vertical gradient (`createLinearGradient`) from near-black purple at the top through dark red to a hot orange glow at the horizon (y = 48), then 34 faint orange specks: embers floating up.

**`ridge(col, base, amp, f, ph)`** draws a mountain ridge as one filled shape: start at the bottom left, then a point every 4 pixels whose height is

> base − |sin(x·f + ph)| × amp × 1.6 − sin(x·f·3.1 + ph) × amp × 0.4

The absolute value of a sine (`Math.abs`) makes a row of rounded humps with sharp valleys between them: that reads as peaks. A second, faster sine (3.1 times the frequency, much smaller) roughens the outline. Two ridges are drawn, a lighter far one with big slow humps and a darker near one with smaller quicker ones, which gives depth (the further, the lighter and smoother, as with real haze).

**The ground**: another gradient, a bright red line along the horizon (lava light catching the edge), then 420 random flecks of rubble, light or dark. Their width grows with distance below the horizon (`1 + (y − 44)/34`), so they're bigger nearer the viewer, an easy trick for **perspective**.

**Lava cracks**: eight dark-red lines, each starting at a random point and taking five random steps, mostly downwards and wandering sideways, which looks like cracks in cooling rock.
