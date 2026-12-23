---
title: Hooks and layers
summary: How a later file changes a function an earlier file defined, and how to follow the chain.
---
The game was built one feature at a time, and new features often need to change what an older function does. Poker night needs Bobby to stay awake; the horse needs the world map to draw a rider; the coffee bar needs its own music. The code does this with **hooks**, defined in [[core/0030-hooks.js]].

## A hook replaces a function with a new one that can call the old one

```js
hook('bobbyAsleep', 'v3.169: poker night keeps Bobby up', ba => function () {
  return pokerNight() ? false : ba();
});
```

`hook(name, label, make)` does three things:

1. It looks up the current version of the function called `name`.
2. It calls `make` with it. `make` returns a **new** function, which usually calls the old one (here `ba`) for everything it doesn't want to change.
3. It puts the new function in place of the old one, and records `label` so the change can be listed later.

The next file to hook `bobbyAsleep` wraps *this* version, and so on. When the game calls `bobbyAsleep()`, the **last** hook runs first; it can return early, change the arguments, or call down to the hook before it, all the way to the original.

### Why it needs a table: HOOK_REF

All the files share one scope, so the function is just a variable like `bobbyAsleep`. `hook` can't reach a variable by its name as a string, so `HOOK_REF` at the top of the hooks file lists, for every function that's hooked anywhere, a way to read it and a way to replace it:

```js
const HOOK_REF = {
  bobbyAsleep: [() => bobbyAsleep, v => (bobbyAsleep = v)],
  …
};
```

To hook a new function, add it to `HOOK_REF`. If you forget, `hook` throws an error that says so.

### Seeing a chain

In the browser's console, `hooks('bobbyAsleep')` lists every label in the order the hooks were added, and `hooks()` counts them for every function. In this compendium, the **Connections** tab of the file that defines a function lists every change to it, and **Every hook chain** lists them all. No function is changed by more than five hooks any more (see below).

### The older pattern

Before `hook` existed, the same thing was written by hand, and some files still do it:

```js
{
  const keep = drawThing;
  drawThing = function () { …; return keep.apply(this, arguments); };
}
```

It works exactly the same way; the compendium counts these as changes too.

```try
id: hook-chain
title: Three hooks on one function
kind: logic
show: hook, hooks
cut: HOOK_REF
ideas: Add a fourth hook that refuses on Sundays (`return 'Closed'`) without calling `old` | Swap the order of two hook calls and see the order of the log change | Make a hook change the argument before passing it on: `old(name.toUpperCase())`
---
// A tiny function to change, and its entry in HOOK_REF (the game's table has one per hooked function)
let greet = name => `Hello, ${name}.`;
var HOOK_REF = { greet: [() => greet, v => (greet = v)] };
const log = [];
hook('greet', 'v1: a bow', old => name => { log.push('v1 runs'); return old(name) + ' *bows*'; });
hook('greet', 'v2: a title', old => name => { log.push('v2 runs'); return old('Sir ' + name); });
hook('greet', 'v3: excitement', old => name => { log.push('v3 runs'); return old(name).replace('.', '!'); });
print(greet('Garrick'));
print('Order: ' + log.join(' → ') + ' (the newest hook runs first)');
print('hooks("greet") lists: ' + hooks('greet').join(' | '));
```

## Layers: a safer chain for the busiest functions

Three functions are changed so often that one broken change could take the rest down with it: `interact` (what happens when you use something), `castleRender` (drawing a walk-in map) and `tickClock` (the world clock). For these, [[core/0010-error-log-and-layers.js]] keeps an ordered **list** instead of nested wrappers:

```js
layer('tickClock', 'any@10024', function (next, dt) {
  if (S.pkOn) return;   // the clock stands still at the poker table
  return next(dt);
});
```

Each layer gets `next` as its first argument, followed by the original arguments. Calling `next(...)` passes the call on to the layer below. If a layer throws an error, it's written to the error log and the call carries on to the layer below as if that layer weren't there, so one bug costs one feature, not the whole map.

```try
id: layer-skip
title: Layers: one broken layer doesn't take the rest down
kind: logic
show: layer
cut: LAYERABLE
ideas: Remove the `throw` and see the broken layer's line appear | Make the night layer stop the call by not calling `next` | Add a layer that doubles every number it's given
---
let tick = mins => `The clock moves on ${mins} minutes.`;
var LAYERABLE = { tick: [() => tick, v => (tick = v)] };
function errNote(e, where) { print(`  (written to the error log: "${e.message}" in ${where})`); }
layer('tick', 'poker', (next, mins) => (S.pkOn ? 'The clock stands still at the poker table.' : next(mins)));
layer('tick', 'broken', (next, mins) => { throw new Error('a bug in one feature'); });
layer('tick', 'night', (next, mins) => next(mins) + ' It is night.');
S = { pkOn: false };
print(tick(4));
S.pkOn = true;
print(tick(4));
print('Layers, newest first: ' + LAYERS.tick.list.map(l => l.label).reverse().join(' → '));
```

## Folding long chains back in (v3.262)

`castleUpdate` and `enterInterior` were once changed by about twenty hooks each, and eighteen other functions by six or more. Their real behaviour was spread over that many files. In v3.262 each of those chains was **folded back** into the function itself, so it reads in one place again. Three shapes were used, depending on the function:

- **Written in.** The function calls each feature's step by name, in the order the hooks ran: `castleUpdate`, `enterInterior`, `showOver`, `farmDay`, `farmNpcs`, `wanderNPCs`, `mapUpdate`, `drawOptions`, `homeRender`, `drawSprite`, `isoPerson`, `drawOverlays`, `mapCmd`, `sndPick`, `czZoomable` and `hrScene`. Each step is a named function that stays in its feature's file (for example `pondsDay` in the ponds' file), so the feature's code is still with the feature.
- **A list of tile drawers.** `drawExtraTile` asks each drawer in `EXTRA_TILES` in turn; a drawer returns `PASS` for a tile that isn't its own.
- **Steps added as files load.** `genWorld`, `buildWorld` and `startBattle` run while the game is still loading (the first world and the opening battle), before every file has been read, and the world map's picture is painted a piece at a time. So their steps are kept in lists that each file adds to when it loads (`WORLD_GEN_STEPS`, `WORLD_READY_STEPS`, `WORLD_DRAW_STEPS`, `BATTLE_START_BEFORE` and `BATTLE_START_AFTER`), which keeps exactly the behaviour the hooks had.

## Reading code that's been hooked

!shot cc_hooks | Every hook chain, longest first: which functions later files change, and in what order

When you read a function's definition, remember it may not be the whole story. Before you rely on what it does, check its **Connections** tab: if later files change it, the real behaviour is the original plus every change, newest first.
