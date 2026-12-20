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

In the browser's console, `hooks('bobbyAsleep')` lists every label in the order the hooks were added, and `hooks()` counts them for every function. In this compendium, the **Connections** tab of the file that defines a function lists every change to it, and **Every hook chain** lists them all. Some functions, like `castleUpdate` and `enterInterior`, have been changed dozens of times.

### The older pattern

Before `hook` existed, the same thing was written by hand, and some files still do it:

```js
{
  const keep = drawThing;
  drawThing = function () { …; return keep.apply(this, arguments); };
}
```

It works exactly the same way; the compendium counts these as changes too.

## Layers: a safer chain for the busiest functions

Three functions are changed so often that one broken change could take the rest down with it: `interact` (what happens when you use something), `castleRender` (drawing a walk-in map) and `tickClock` (the world clock). For these, [[core/0010-error-log-and-layers.js]] keeps an ordered **list** instead of nested wrappers:

```js
layer('tickClock', 'any@10024', function (next, dt) {
  if (S.pkOn) return;   // the clock stands still at the poker table
  return next(dt);
});
```

Each layer gets `next` as its first argument, followed by the original arguments. Calling `next(...)` passes the call on to the layer below. If a layer throws an error, it's written to the error log and the call carries on to the layer below as if that layer weren't there, so one bug costs one feature, not the whole map.

## Reading code that's been hooked

When you read a function's definition, remember it may not be the whole story. Before you rely on what it does, check its **Connections** tab: if later files change it, the real behaviour is the original plus every change, newest first.
