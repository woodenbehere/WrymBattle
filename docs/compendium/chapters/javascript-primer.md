---
title: The JavaScript you'll meet
summary: A short guide to the language features the game's code uses most, so the rest of the book reads easily.
---
The game is plain modern JavaScript with no frameworks. A handful of features turn up everywhere.

## Values and functions

- `const` names a value that won't be reassigned; `let` one that will. `var` (rare here) is the old form, which belongs to the whole function rather than the block.
- **Arrow functions**: `x => x * 2` is a function that returns `x * 2`. With several arguments or a body: `(a, b) => { … }`.
- **Default and short-circuit values**: `a || b` gives `b` when `a` is empty, zero or missing; `a && b` gives `b` only if `a` is there. `S.flags.poker || {}` means "the poker record, or an empty one". `a ?? b` is like `||` but only skips `null` and `undefined`.
- **Optional chaining**: `IM?.id` gives `undefined` instead of an error when `IM` is `null`.
- **Spread**: `[...a, ...b]` joins lists, `{...a, x: 1}` copies an object and changes one field, and `f(...args)` passes a list as separate arguments.
- **Destructuring**: `const [a, b] = pair;` and `const { x, y } = pos;` pull values out of lists and objects.
- **Template strings**: `` `Hand ${n}` `` fills `${…}` with a value.

## Lists and objects

- `.map(f)` makes a new list from every item; `.filter(f)` keeps the items `f` says yes to; `.find(f)` returns the first; `.some(f)` and `.every(f)` ask whether any or all pass; `.reduce(f, start)` adds them up; `.sort((a, b) => a - b)` sorts.
- `Object.assign(target, source)` copies fields onto an object. The game uses it to add sprites and data to existing tables.
- `Object.keys`, `Object.values` and `Object.entries` turn an object into lists.
- `Set` is a list with no duplicates and a quick "is this in it?" (`has`); `Map` is a lookup table whose keys can be anything.

## Numbers and pixels

- `Math.floor(x)` rounds down, `Math.round(x)` rounds to the nearest, and `x | 0` drops the fraction (a fast `Math.floor` for positive numbers). You'll see `| 0` all over the drawing code, because canvas coordinates need whole numbers for crisp pixels.
- `a % b` is the remainder: `day % 10 === 0` is "every tenth day"; `t % 1` is the fractional part, used to loop an animation.
- `Math.sin(S.t * k)` swings smoothly between −1 and 1 over time: the source of every bob, sway and flicker.
- `Math.random()` gives a number from 0 up to 1. `rnd(a, b)` and `pick(list)` in [[core/0020-a-few-busy-functions-tapping-drawing.js]] wrap it.

## Waiting: promises, async and await

Battle actions, effects and dialogue take time. A **promise** is a value that will arrive later; `await promise` (inside an `async function`) pauses that function until it does, without freezing the game. `sleep(300)` returns a promise that resolves after 300 ms, so `await sleep(300)` is "wait 300 ms". `.then(f)` is the older way of saying "when it's done, do `f`".

## Drawing on a canvas

Every picture is drawn with the 2D canvas API (see [[graphics-basics|Graphics basics]]):

- `c.fillStyle = '#ff8a2a'; c.fillRect(x, y, w, h)` fills a rectangle. Most pixel art in the game is drawn one small rectangle at a time.
- `c.beginPath(); c.arc(x, y, r, 0, 7); c.fill()` draws a circle (7 is a little more than 2π, a full turn).
- `c.globalAlpha` sets transparency; `c.save()` and `c.restore()` remember and put back settings like that.
- `c.drawImage(img, x, y)` copies another canvas or picture onto this one. The game draws complex things once onto a hidden canvas and copies it each frame.

## The page

- `document.getElementById(id)` (shortened to `$` in the game) finds an HTML element; `.hidden = true` hides it; `.textContent` sets its text and `.innerHTML` its HTML.
- `addEventListener('keydown', f)` runs `f` when a key is pressed; `'click'` and `'pointerdown'` handle taps.
- `setTimeout(f, ms)` runs `f` once after a delay; `setInterval(f, ms)` runs it again and again.
- `localStorage` keeps small amounts of text on the device between visits: that's where saves live.
