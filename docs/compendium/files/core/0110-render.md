---
title: The renderer, and drawing a battle
summary: render() draws every frame, scene by scene; battleRender() draws the battlefield, the enemies and the heroes.
shots: battle_wyrm battle_goblin_slime_wolf battle_frostwyrm
---
`render(dt)` is called once per frame by the main loop and draws the whole picture. `battleRender(dt)` is the battle scene. Many later files hook both, so this is the starting point rather than the whole story. See [[main-loop|The main loop]] for the order things are drawn in.

@@ render
**Nothing behind the title (v3.269).** While the title screen is up it covers everything, so `render` returns at once. On the world map, `worldPicture()` makes sure the map's picture is finished before it's drawn ([[world/0190-world-map.js]]).

**Choosing the scene.** `zWorld()` switches to world coordinates (scaled by any zoom) and `shakeBegin()` starts a screen shake if one is running. Then exactly one scene function draws, chosen by `S.scene`. During a transition (`'trans'`) into a walk-in map, the walk-in map is drawn so it can fade in.

Whirlpools are drawn on top of the world map. If the big map view is still open on another scene, it's closed.

@@ render / zOver();
**Layers over the scene.** `zOver()` switches back to plain screen coordinates. Outside battle and fishing, the weather, the season's effects and the night tint are drawn, then the blood moon in world coordinates, then the sky icon on the world map and in walk-in maps. Then the lock-picking overlay and the mini-map.

@@ render / const now = performance.now();
**Effects and particles.** Each effect in `S.fx` is drawn with how far through it is (`p`, from 0 to 1). Finished effects call `done()`, which resolves the promise their creator may be waiting on, and are dropped by `filter`.

Each particle loses `dt` seconds of life, speeds up by its gravity, moves by its speed, and is drawn as a small square. Its transparency is `life / max * 2`, capped at 1: fully solid for the first half of its life, then fading.

@@ battleBackdrop
**`battleBackdrop()`** and **`battleDragon(d)`**: the two parts of the battle that later files redraw, each a small function of its own so they can be changed with an ordinary hook. The backdrop copies `bg`; the dragon paints itself onto its canvas `dc` (`drawDragon`) and copies it at its slide offset. The dungeon backdrops ([[battle/2500-every-dungeon-fights-on-its-own-ground.js]]) and the hand-drawn dragons ([[art/2650-hand-drawn-dragons.js]]) hook these.

@@ battleRender
**The battlefield.** The background was drawn once onto `bg` when the battle began, so it's simply copied (`battleBackdrop`). `wy` is true when the enemy is a dragon.

In rain or snow, new particles are added at random: the chance per frame is `dt × 40`, so on average about 40 a second however fast the frames come. Rain falls fast and slants left; snow drifts.

In the Ember Dragon's fight (a dragon with no `variant`), a band of orange glow pulses across the sky, and embers rise from the bottom of the screen, twice as many in its molten second form (`look === 2`).

@@ battleRender / const d = S.foes[0];
Each enemy's hit flash counts down. In molten form, flames flicker off four points of the dragon's body; `fl` makes the points sway in time with its breathing.

@@ battleRender / if (!d.gone && wy)
**Drawing the enemies.** A dragon gets a shadow (`ell` draws a filled ellipse) and is drawn by `battleDragon` at its current transparency.

Other monsters are drawn back to front (sorted by their foot position, `by`) so nearer ones overlap farther ones. Each gets a shadow sized to its width, and is drawn by `drawMon` bobbing gently (`Math.sin(S.t * 3 + f.bx)`, offset by its position so they don't bob in step). While hit, it flashes white every other 30th of a second. Poisoned monsters give off green bubbles.

@@ battleRender / if (S.menu && S.menu.view === 'foe'
**The target cursor.** While choosing an enemy to target, a small white arrow points at it from the right, bobbing. It's drawn from rectangles that shrink row by row into a triangle.

@@ battleRender / for (const h of S.heroes)
**Drawing the heroes.** For each hero: their flash counts down; their position adds any step forward (`dx`) and movement offsets; a shadow is drawn; while casting, sparkles of the spell's colour appear around them.

`drawSprite` draws the hero's sprite with options for being knocked out, turned to stone, flashing white or poisoned. A hero below a quarter of their HP is drawn one pixel lower: a slight slump.

@@ battleRender / if (!h.ko && h.protect > 0)
Status marks: a faint blue box for Protect; two dots circling the head for confusion; poison bubbles; a small gold shield for defending or guarding. The hero whose command menu is open gets a bobbing gold arrow above their head.
