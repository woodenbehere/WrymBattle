---
title: Timing, effects and particles
summary: The building blocks battle animations are written with: waiting, tweening, effects you can await, particles, and the stock spell effects.
shots: battle_wyrm
---
Battle animations in this game are written as short scripts: "slash, show the damage, wait, flash". This file provides the pieces. The chapter [[main-loop|The main loop]] explains how the renderer draws effects and particles each frame.

@@ ^
**`sleep(ms)`** returns a promise that resolves after `ms` milliseconds, so `await sleep(300)` pauses an `async` function for 300 ms without freezing the game.

@@ tween
**`tween(ms, fn)`** calls `fn(t)` once per frame, with `t` going from 0 to 1 over `ms` milliseconds, and resolves when it reaches 1. The inner function `f` is named so it can schedule itself with `requestAnimationFrame`; it's called straight away with the start time. `deathAnim` in the battle flow uses it to fade the dragon out: `tween(500, p => (d.alpha = 1 - p))`.

@@ addFx
**`addFx(dur, draw)`** adds an effect to `S.fx` and returns a promise. Every frame, the renderer calls `draw(ctx, p)` with `p` from 0 to 1; when `p` reaches 1 it calls `done`, which resolves the promise. So `await addFx(…)` waits until the effect has finished playing.

@@ part
**`part(x, y, o)`** adds one particle: a small square at `x, y`, moving at `vx, vy` pixels per second, pulled by gravity `g`, living for `life` seconds (`max` remembers the starting life so it can fade), with colour `c` and size `s` pixels. Anything not given gets a default.

@@ flash
**`flash(col, ms)`** washes the whole screen with a colour that fades out: an effect that fills the screen at 55% and drops to nothing.

@@ shake
**`shake()`** shakes the stage using a CSS animation. Removing the class, reading `offsetWidth` (which forces the browser to notice the removal) and adding it again restarts the animation even if it's already playing. Skipped when the phone asks for reduced motion.

@@ pop
**`pop(x, y, text, cls)`** shows a floating number or word, like damage or "Miss", as an HTML element over the canvas. Its position is given in game pixels and turned into percentages, so it lines up however big the screen is. It removes itself after 1.25 s.

@@ "let bannerT"
**`banner(t)`** shows a big line across the middle of the screen for 1.3 s (an empty `t` hides it at once). **`say(msg)`** shows a line in the note bar for 2.3 s and keeps the last six in `S.log`. Each keeps its timer (`bannerT`, `noteT`) so a new message restarts the countdown rather than being hidden early by the old one.

@@ slashFx
**The stock effects.** Each combines a burst of particles with a drawn shape, and returns the effect's promise so the caller can wait for it.

`slashFx(x, y, col)`: ten sparks, then three parallel diagonal lines that grow to 26 pixels in the first half of the effect (`Math.min(1, p * 2.2)`) and fade to half. The `+ 0.5` on each coordinate puts a 1-pixel line on the centre of a pixel, so it's crisp instead of blurred across two.

@@ fireFx
`fireFx(x, y)`: 54 flame particles in random sizes and fire colours, rising (negative `vy`), plus a glowing orange circle that grows and fades. `0, 7` as the arc's angles is a slightly-more-than-full circle (2π is 6.28).

@@ frostFx
`frostFx(x, y)`: eight small crosses (two rectangles each) circle inward as the effect plays; the radius `36 * (1 - p)` shrinks to nothing and the angle turns with `p * 2`. Near the end a pale ball appears. When it finishes (`.then`), 40 ice-coloured shards burst outward.

@@ boltFx
`boltFx(x, y)`: a pale flash, then a jagged line from the top of the screen down to the target, redrawn at random every frame so it flickers, white then yellow. Then 24 sparks.

@@ healFx
`healFx(h)`: green sparkles drift up around the hero, and a green ring grows and fades at their feet. `ellipse` draws the ring flattened, as if on the ground.

@@ protectFx
`protectFx(h)`: a blue box around the hero grows outward and fades: the Protect barrier going up.

@@ summonIntro
`summonIntro(col)`: the screen dims (rising and falling with `Math.sin(p * Math.PI)`), a ring grows at the centre and ten dots orbit it in the summon's colour.

@@ stealFx
`stealFx(h)`: a gold coin flies from the enemy (`DX, DY`) to the thief in an arc. The straight-line part moves with `p`; `Math.sin(p * Math.PI) * 22` lifts it up to 22 pixels in the middle of the flight.

@@ fixedLoop
**`fixedLoop(alive, step, draw, keep)`**: the loop the action minigames run on (archery, daggers, Magic Missile, volleyball). Their `step` functions move things by fixed amounts, written for 60 steps a second. Calling `step` once per screen frame, as they used to, made them run twice as fast on a 120 Hz screen and slower on a struggling phone. This runs them on a **fixed time step** instead:

- Each frame, the real time since the last one is added to an **accumulator** `acc` (capped at a tenth of a second, so coming back to a sleeping tab doesn't run a burst of steps).
- While a whole step's worth (1/60 s) has built up, `step` runs and that much is taken off. At 120 Hz it runs every other frame; at 30 Hz twice a frame.
- At most six steps a frame; if it's still behind after that, it drops the rest rather than falling further behind (a "spiral of death" guard).
- Then `draw`, once. `alive()` is checked between steps, since a step can end the game. `keep` stores the frame id so the game can cancel it.

This is the standard pattern for game loops: fixed steps for the simulation, drawing at whatever rate the screen allows.

@@ shuffled
**`shuffled(a)`**: a copy of a list in a random order, by the **Fisher–Yates shuffle**: from the last item to the first, swap each with a randomly chosen item at or before it. Every order is equally likely, unlike sorting with a random comparison, whose results depend on the browser's sort algorithm and favour some orders.
