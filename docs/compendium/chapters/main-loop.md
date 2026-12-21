---
title: The main loop, drawing and effects
summary: Sixty times a second the game updates the world and redraws a 256 × 144 picture, then scales it up to fill the screen.
---
## A tiny screen, scaled up

The game draws everything onto one canvas, `#cv`, that is only **256 pixels wide and 144 tall** (set in [[core/0020-a-few-busy-functions-tapping-drawing.js]]). The page then stretches that canvas to fill the screen with image smoothing turned off, so each game pixel becomes a crisp square block. That's what gives the game its 16-bit look: everything is really drawn at Super Nintendo resolution.

```js
const W = 256, H = 144;
cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
```

Menus, dialogue and HUD panels are ordinary HTML laid over and around the canvas, which keeps text sharp at any size.

## One frame

The loop that drives everything is in the very last file, [[core/3990-the-main-loop.js]], so every other file has set itself up before the first frame:

```js
let last = performance.now();
function frame(now) {
  frameMeasure();
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  S.t += dt;
  …
  update(dt);
  render(dt);
  updateHud();
  frameJobs(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

- `requestAnimationFrame(frame)` asks the browser to call `frame` again just before the next screen refresh: usually 60 times a second, and not at all while the tab is hidden.
- **`dt`** is the time since the last frame in seconds. Everything that moves multiplies its speed by `dt`, so the game runs at the same speed on a 60 Hz phone and a 120 Hz one. It's capped at 0.05 s (20 frames a second), so a long pause, like switching apps, doesn't make everything jump.
- **`update(dt)`** ([[core/0830-flow.js]]) moves the world on: the clock ticks on the map and indoors, the world map and walk-in maps update, fishing updates, and in battle every gauge fills, poison and regen tick, and queued actions start.
- **`render(dt)`** ([[core/0110-render.js]]) draws the frame.
- **`updateHud()`** refreshes the HTML around the canvas, like HP bars.
- **`frameMeasure()`** and **`frameJobs(now)`** ([[core/0080-helpers-timing-fx-particles.js]]): the page is measured once at the start of the frame (is a sheet open, where is the canvas), then, after drawing, the **frame jobs** run (the quest tracker, the Use pad, the enemy HP bars, the controller… each added with `onFrame`), and any **timers** that are due (`every(ms, fn)`: is it poker night yet, has Bobby clocked off). Everything that follows the game runs from this one loop, in a known order, and sleeps when the tab is hidden; the only other loops are the minigames' own, which run just while one is open.

## What render draws, in order

1. The scene, chosen by `S.scene`: `battleRender`, `castleRender` (every walk-in map), `fishRender` or `mapRender` (the world).
2. On the world map, whirlpools.
3. Outside battle and fishing: weather, season effects, night (a dark tint with lights cut out of it), the blood moon, and the sky icon in the corner.
4. The lock-picking overlay, and the mini-map.
5. **Effects** (`S.fx`): each is a small drawing function with a start time and a length. Every frame it's called with `p`, how far through it is from 0 to 1, so it can grow, fade or move. When `p` reaches 1 it's removed and the promise that created it resolves, which is how battle code can `await` an animation.
6. **Particles** (`S.parts`): tiny squares with a position, speed, gravity and lifetime. Each frame they move by their speed × `dt`, fall by their gravity, fade as their life runs out, and are drawn as 1–3 pixel squares. Sparks, embers, snow, rain in battle, heal sparkles and poison bubbles are all particles.

## Effects you can wait for

[[core/0080-helpers-timing-fx-particles.js]] has the building blocks the battle code is written with:

- `sleep(ms)` waits, and `tween(ms, fn)` calls `fn` with a value going from 0 to 1 over `ms` milliseconds: perfect for fading or sliding something.
- `addFx(ms, draw)` adds an effect and returns a promise that resolves when it's finished.
- `part(x, y, options)` adds one particle.
- `flash`, `shake`, `pop` (a floating damage number), `banner` and `say` give quick feedback.
- `slashFx`, `fireFx`, `frostFx`, `boltFx`, `healFx`, `protectFx`, `summonIntro` and `stealFx` are the stock spell and attack effects. Each combines particles with a drawn shape.

Because they return promises, an attack reads like a script:

```js
await slashFx(x, y, '#fff');
pop(x, y, dmg);
await sleep(300);
```

## Drawing in two coordinate systems

Some maps can zoom out. Code that draws the world calls `zWorld()` first, so the drawing is scaled by the current zoom, and `zOver()` before drawing things that should stay the same size on screen, like the HUD. That's why `render` switches between them around the weather and night layers.
