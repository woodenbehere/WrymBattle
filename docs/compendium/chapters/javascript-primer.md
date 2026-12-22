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

```try
id: js-functions
title: Functions that make functions: a repeatable random
kind: logic
show: hdRand
inputs: Seed 1 = 1 | Seed 42 = 42 | Seed 2024 = 2024
ideas: Change the multiplier `16807` to `48271` (another well-known choice) | Call `r()` ten times instead of six | Make two generators with the same seed and check they agree
---
const r = hdRand(input); // hdRand returns a function that remembers its own state
const six = Array.from({ length: 6 }, () => r().toFixed(4));
print(`hdRand(${input}) gives: ${six.join(', ')}`);
const again = hdRand(input);
print(`Again with the same seed: ${again().toFixed(4)} … the same sequence every time.`);
print(`rnd(1, 6) with Math.random: ${rnd(1, 6).toFixed(2)} (different every run) · pick(['a','b','c']): ${pick(['a', 'b', 'c'])}`);
print(`fmtG(1234567) = ${fmtG(1234567)}`);
```

## Lists and objects

- `.map(f)` makes a new list from every item; `.filter(f)` keeps the items `f` says yes to; `.find(f)` returns the first; `.some(f)` and `.every(f)` ask whether any or all pass; `.reduce(f, start)` adds them up; `.sort((a, b) => a - b)` sorts.
- `Object.assign(target, source)` copies fields onto an object. The game uses it to add sprites and data to existing tables.
- `Object.keys`, `Object.values` and `Object.entries` turn an object into lists.
- `Set` is a list with no duplicates and a quick "is this in it?" (`has`); `Map` is a lookup table whose keys can be anything.

```try
id: js-lists
title: The chess board is a list of 64 squares
kind: logic
show: chInit
ideas: Start with an extra queen: `B[3 + 8 * 4] = 'Q'` after `chInit()` | Count only Black's pieces with `filter(p => p === p.toLowerCase())` | Swap the back row to `'rnbkqbnr'`
---
const G = chInit();
const rows = [];
for (let r = 0; r < 8; r++) rows.push(G.B.slice(r * 8, r * 8 + 8).map(p => p || '·').join(' '));
print(rows.join('\n'));
const pieces = G.B.filter(Boolean);
print(`${pieces.length} pieces; White (capitals): ${pieces.filter(chW).length}; worth ${pieces.filter(chW).reduce((s, p) => s + CH_V[p.toLowerCase()], 0)} points by CH_V`);
print(`Square 60 is ${G.B[60]}: row ${60 >> 3}, column ${60 & 7} (i >> 3 and i & 7, as chEval works them out)`);
```

## Numbers and pixels

!shot closeup_goblin_slime | Every pixel here is three numbers (red, green, blue) that the code worked out: the goblin's lights and shadows are pShade of three base colours

- `Math.floor(x)` rounds down, `Math.round(x)` rounds to the nearest, and `x | 0` drops the fraction (a fast `Math.floor` for positive numbers). You'll see `| 0` all over the drawing code, because canvas coordinates need whole numbers for crisp pixels.
- `a % b` is the remainder: `day % 10 === 0` is "every tenth day"; `t % 1` is the fractional part, used to loop an animation.
- `Math.sin(S.t * k)` swings smoothly between −1 and 1 over time: the source of every bob, sway and flicker.
- `Math.random()` gives a number from 0 up to 1. `rnd(a, b)` and `pick(list)` in [[core/0020-a-few-busy-functions-tapping-drawing.js]] wrap it.

```try
id: js-hex
title: Taking a colour apart with bits
kind: logic
show: pShade
inputs: Ember = '#e0683c' | Sky = '#4a8ae0' | Gold = '#c99a3c'
ideas: Print `(n >> 8).toString(2)` to see the bits shift | Change `k > 0` so `pShade` only ever darkens | Try a colour of your own
---
const hex = input, n = parseInt(hex.slice(1), 16);
table([
  ['parseInt(hex.slice(1), 16)', n],
  ['red: n >> 16', n >> 16],
  ['green: (n >> 8) & 255', (n >> 8) & 255],
  ['blue: n & 255', n & 255],
  ['pShade(hex, 0.3)', pShade(hex, 0.3)],
  ['pShade(hex, -0.3)', pShade(hex, -0.3)],
], ['Expression', 'Value']);
const c = picture(60, 14, { zoom: 6 });
[[hex, 0], [pShade(hex, 0.3), 20], [pShade(hex, -0.3), 40]].forEach(([col, x]) => { c.fillStyle = col; c.fillRect(x, 0, 20, 14); });
```

## Waiting: promises, async and await

Battle actions, effects and dialogue take time. A **promise** is a value that will arrive later; `await promise` (inside an `async function`) pauses that function until it does, without freezing the game. `sleep(300)` returns a promise that resolves after 300 ms, so `await sleep(300)` is "wait 300 ms". `.then(f)` is the older way of saying "when it's done, do `f`".

## Drawing on a canvas

Every picture is drawn with the 2D canvas API (see [[graphics-basics|Graphics basics]]):

- `c.fillStyle = '#ff8a2a'; c.fillRect(x, y, w, h)` fills a rectangle. Most pixel art in the game is drawn one small rectangle at a time.
- `c.beginPath(); c.arc(x, y, r, 0, 7); c.fill()` draws a circle (7 is a little more than 2π, a full turn).
- `c.globalAlpha` sets transparency; `c.save()` and `c.restore()` remember and put back settings like that.
- `c.drawImage(img, x, y)` copies another canvas or picture onto this one. The game draws complex things once onto a hidden canvas and copies it each frame.

```try
id: js-canvas
title: Drawing on a canvas: a tiny scene
kind: art
ideas: Move the sun lower for a sunset and change the sky to `'#e8905a'` | Add a second tree | Draw Ilse beside Garrick: `drawSpritePixels(c, SPR.white, 70, 56, {})`
---
const c = picture(96, 64, { zoom: 5 });
c.fillStyle = '#7ab8f0'; c.fillRect(0, 0, 96, 40);       // sky
c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(78, 14, 7, 0, Math.PI * 2); c.fill(); // sun
c.fillStyle = '#48a838'; c.fillRect(0, 40, 96, 24);      // grass
c.fillStyle = '#5b3b24'; c.fillRect(16, 26, 4, 16);      // a tree trunk
c.fillStyle = '#1d5a24'; c.beginPath(); c.arc(18, 24, 9, 0, Math.PI * 2); c.fill();
drawSpritePixels(c, SPR.fighter, 52, 56, { flip: true }); // and a hero, drawn by the game's own code
```

## The page

- `document.getElementById(id)` (shortened to `$` in the game) finds an HTML element; `.hidden = true` hides it; `.textContent` sets its text and `.innerHTML` its HTML.
- `addEventListener('keydown', f)` runs `f` when a key is pressed; `'click'` and `'pointerdown'` handle taps.
- `setTimeout(f, ms)` runs `f` once after a delay; `setInterval(f, ms)` runs it again and again.
- `localStorage` keeps small amounts of text on the device between visits: that's where saves live.
