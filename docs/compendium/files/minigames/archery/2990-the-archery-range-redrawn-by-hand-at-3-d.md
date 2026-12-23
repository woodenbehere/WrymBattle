---
title: The archery range, redrawn by hand
summary: The range drawn at 3× with soft shapes (drifting clouds, two layers of hills, oaks and pines, mowed grass, converging fences, a straw boss on an easel, arrows that stick, a wind pennant), then finished like the summons.
shots: archery
---
Version 3.246 redrew the archery range from [[minigames/archery/2050-archery.js]] by hand, at 3× detail. The scenery is now a set of drawing functions (treeline, ground, target, stuck arrows, wind pennant) using smooth canvas shapes, and the whole frame is then **finished**: snapped to the colours it used, like the summons, so it looks hand-pixelled (the finisher, `hdmgFinish`, is in [[homestead/coffee/2980-the-coffee-and-sugar-minigames-finished.js]]).

Every colour is passed through `mix(dayColour, nightColour, dark)`, so the whole range darkens toward night with the clock. The game's rules are unchanged.

@@ arTreeline
**`arTreeline(c, dark, mix, t)`: the horizon.**

- **Clouds drifting**: four clouds, each made of five shadow circles and four lighter circles slightly higher (so the shadow peeks out underneath), drifting right at different speeds (`t × 0.02 × (k + 1)`) and wrapping round when they leave the screen.
- **Two layers of hills**: each a polygon along the horizon whose height is a sum of two sine waves (`sin(x × 0.03)` and `sin(x × 0.071 + 1)`), so the skyline undulates naturally without any data. The far layer is bluer than the near one: atmospheric perspective.

@@ arTreeline / the treeline
**The treeline**: 22 trees spaced along the horizon, with sizes and positions varied by simple arithmetic (`(i × 37) % 5`) so they look irregular but come out the same every frame. Every fifth is a pine (stacked triangles), the rest round oaks (clusters of circles), lit from the left with three greens. Short trees directly behind the target are left out so the target stands clear.

@@ arGround
**`arGround(c, dark, mix, G)`: the ground.** Mowed grass in alternating bands. The bands get taller toward the bottom of the screen (`(k/7)^1.6`), because nearer ground covers more of the view: a cheap but convincing perspective.

@@ arGround / the lane, perspective toward the butt
**The lane** narrows toward the target, as a trapezoid, with **chalk lines** across it for the 20, 40 and 60 pace marks, and **tufts and wildflowers** scattered in the grass.

@@ arGround / fences: posts and two rails
**Fences** down both sides: posts and two rails converging toward the far end. Then **hay bales** either side of the target.

@@ arButt
**`arButt(c, cx, cy, r, dark, mix)`: the target.** A round straw boss on an A-frame easel: a soft shadow on the ground; two angled legs (a dark stroke with a lighter one beside it, so each leg looks round) and a back strut; a crossbar.

@@ arButt / straw boss
**The straw boss**: a big disc in straw colours with texture strokes, **rope bindings** around it, and the **painted face** pinned on: paper rings (gold, red, blue, black and white, the standard archery colours) with thin dark separators, a little lit from the left, and four pins holding it on. Its size (`r`) comes from the distance, so it looks smaller at 60 paces.

@@ arHit
**`arHit(c, H, cx, cy)`: an arrow stuck in the target.** A small shadow at the hole, then the shaft angled up and slightly outward (more the further from the centre it hit, `(x − cx) × 0.06`), drawn as a dark line with a lighter line along it, and two fletching vanes at its end, one red and one white.

@@ arFlag
**`arFlag(c, G, dark, mix)`: the wind pennant** on a tall pole at the right. The pennant's length and direction follow the wind (`G.wind / 1.7` relative to the strongest wind), and it ripples with time.

@@ arDraw
**`arDraw()`: the view down the range**, drawn with a 3× transform (`setTransform(3, 0, 0, 3, 0, 0)`), so it can think in 256 × 144 units while the soft shapes get three times the detail. From back to front:

- **The sky follows the clock**: a gradient from day blue to night blue by how dark it is (`nightAmt()`), warmed toward orange-red around sunrise (6 AM) and sunset (7 PM); `glow` peaks at each and fades over 80 minutes. After dark, forty stars, a few of them blinking.
- **The sun** crosses the sky from 6 AM to 7 PM on a sine curve, then the **moon** rises: a pale disc with a second, sky-coloured disc over it to leave a crescent.

@@ "arTreeline(c, dark, mix, G.t);"
**Night.** After the treeline, ground, target and stuck arrows, at dusk and night a dark blue veil covers the ground, and the sky above the horizon gets a dark veil with a circular hole cut out around the target (drawn with a clip so only the sky is darkened). After dark, a warm radial glow lights the target: the lantern.

**The arrow in flight** follows a shallow arc and shrinks as it travels away. **The sight** is a ring and crosshair at the aim plus the current sway, gold once you're at full draw.

**The bow**, first-person, just right of centre. Its two **limbs** are curved strokes (a dark outline, a pale wood fill and a white highlight) whose tips bend further back the further you draw. The **riser** (the grip) is dark carved wood with a red-lacquered sight window and a gold arrow rest. The **arrow** runs from the bottom-right corner to the rest, its shaft tinted by the arrow type, its head sliding back toward the bow as you draw.

**The draw meter** on the left fills as you draw, green normally and red once you've held too long, with the gold zone at the top marking full draw. Below, the score line (archer, distance, arrow number, wind arrows, score) and any message are updated only when they change.

@@ "'arStart',"
**Drawing at 3×.** When a round starts, the range's canvas is made 768 × 432, and its drawing context is wrapped by `hdmgCtx`, which watches every colour the drawing uses (`willReadFrequently` tells the browser the pixels will be read back each frame, so it keeps them in ordinary memory). `hdmgReset` starts a fresh palette.

@@ "'arDraw',"
After each frame is drawn, **`hdmgFinish`** snaps every pixel to the nearest colour the frame used (and a few in-between shades), giving the hand-pixelled finish. `hdmgTrim` keeps the remembered palette from growing without limit. A failure here is logged and the unfinished frame shown.
