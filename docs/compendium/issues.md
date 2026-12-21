## [medium] [Structure] The main loop lives in a farmhouse file
The `frame` loop that drives the whole game (`update`, `render`, `updateHud`, `requestAnimationFrame`) is at the end of [[homestead/1700-the-bigger-farmhouse-bedroom-kitchen-liv.js]], because it was moved to the end of the script as features were added. It belongs in `core/`, as the very last file (for example `core/9990-main-loop.js`), so anyone looking for "where does the game start running" finds it. There's a subtler reason too: the loop's **first** frame is called immediately (`(function frame(now) {…})(last)`), while the script is still loading, so `update` and `render` run once before any file after 1700 has executed. It works today only because nothing that first frame touches belongs to those later files; a `const` they declare would throw a "cannot access before initialization" error if it were reached. Running the first frame from the last file (or with `requestAnimationFrame(frame)` instead of calling it) removes the risk.

## [low] [Readability] layer() reaches functions through a throwaway object
[[layer]] finds the original function with `{ interact, castleRender, tickClock }[name]`, which builds a new object on every first call and needs editing in two places to add a fourth layered function. A single `const LAYERABLE = { interact: [() => interact, v => (interact = v)], … }` table, like `HOOK_REF`, would keep both halves together.

## [low] [Structure] Battle reward rules live in a hero-drawing file
`ISLE_SEA_RM` and its `encounter` and `startBattle` hooks, which make island and sea battles pay an eighth, sit at the end of [[art/heroes/2080-hand-drawn-battle-sprites.js]] because they shipped in the same release. They belong with the other encounter rules in `battle/` (for example `battle/2120-random-encounters-at-night-are-20-harde.js` is the same kind of rule).

## [medium] [Structure] hdPaint, the main painter, lives in the fishing file
`hdPaint` and `hdMix` are used by monsters, dragons, summons, townsfolk, animals and furniture, but are defined in [[minigames/fishing/2130-hand-drawn-fishing.js]] because fishing was the first scene to use them. Moving them to their own file early in `art/` (with `pShade`, `hrPaint`, `hrKeep` and `hrEnsure`, which are similarly scattered across the portrait, battle-hero and summons files) would give the game one "drawing toolkit" file to read.

## [low] [Readability] Four copies of the dragon enemy object
`makeEnemy` builds the Sky, Earth, Rime and Ember dragons as four nearly identical 20-line objects that differ only in name, variant, look, HP and a couple of starting values. A small `dragonEnemy({ name, variant, look, hp })` that fills in the shared fields would make the differences visible at a glance, and the new monster data in the same file could move to [[data/0150-mon.js]].

## [medium] [Duplication] Two copies of the palette-snapping painter
`sumHD` in [[art/2090-hand-drawn-summons.js]] and `hdPaint` in [[minigames/fishing/2130-hand-drawn-fishing.js]] are the same painter written twice: the same shape tools, the same snap-to-palette step (with slightly different thresholds, 96 and 110) and the same outline step. Summons could be drawn with `hdPaint` (passing `cut: 96`, `out` and `ow: 2`) and an `after` step, removing about 200 lines and leaving one painter to maintain.

## [low] [Duplication] The songwriter's tune-writer exists twice
[[audio/2720-the-songwriter-s-piano-grown-up.js]] replaces `pcCompose` with a copy of the version in [[audio/2700-the-songwriter-s-piano.js]] that differs only in using `pcSplit`/`pcT2` for chord tones and a slightly narrower note range. Likewise `pcDef`, `pcDraw`, `pcGrid`, `pcOpen` and the sheet's HTML are rewritten wholesale, so the first file's versions are dead code that still runs once at start-up. Merging the two files into one songwriter (and dropping the replaced versions) would remove several hundred lines.

## [low] [Tidy-up] A file with nothing but a comment
[[minigames/fishing/1670-an-on-screen-way-out-of-fishing-touch-v.js]] contains only its heading comment; its code lives in the next file. It can be deleted (or its one line folded into `1680`'s header).

## [low] [Dead code] A fishing hook that never runs
[[minigames/fishing/1330-the-rod-and-the-line-above-the-water-dr.js]] hooks `fishRender` to redraw the rod and line above the weather. But [[minigames/fishing/2130-hand-drawn-fishing.js]] later replaces `fishRender` outright (`fishRender = fishRenderHD`) instead of hooking it, which throws that earlier hook away. The hand-drawn renderer draws its own rod and line, so nothing is broken, but `1330` is dead code and can be removed. The same goes for the `fishRender` hook in [[towns/streets/0490-at-dusk-villagers-in-view-walk-off.js]] (night sky, moon, clouds, rain and snow over the water, and `fishUI`'s tension bar): the hand-drawn renderer has its own versions, and only `fishBoost` and `fishSky` from that file are still used. Likewise `pondDock` and `pondSurface` in [[homestead/1470-willow-pond-just-east-of-the-homestead.js]], which only the replaced fishing view calls. In general, replacing a hooked function by plain assignment silently drops every earlier hook; `hook()` (or a deliberate note) is safer.

## [medium] [Duplication] Three aiming games, three copies of the same code
`arStart`/`dgStart`/`mmStart`, the sway functions, the pointer handling, the score function, the key listeners and the end-of-game code are near-identical across [[minigames/archery/2050-archery.js]], [[minigames/daggers/2060-dagger-throwing.js]] and [[minigames/magic-missile/3040-magic-missile-practice.js]]. A small shared "aiming game" helper (overlay, loop, pointer and keys, sway, scoring, finish) with each game supplying its own timing rule and drawing would remove several hundred lines and keep fixes in one place.

## [low] [Structure] The four other dragons' turns live in town and world files
The Ember Wyrm's AI is in [[battle/0140-dragon-ai.js]], but `frostAct` is in a file about a church steeple ([[towns/0810-steeple-drawn-over-walkers-behind-it.js]]), `skyAct` in the Highmere castle file, `earthAct` in the Gravemaw world file and `tideAct` in the isles file. Each was added alongside its dragon's lair. Moving them into one `battle/dragons.js` (or one file per dragon under `battle/`) would make the boss fights findable and comparable.

## [low] [Dead code] The hero overlay above the command ring is switched off but still runs
[[battle/0900-in-battle-the-heroes-are-drawn-again.js]] creates a full-size canvas and hooks both `drawSprite` and `battleRender`, but since v3.86 `show` is hard-wired to `false`. Every sprite drawn still passes through the extra hook, and every battle frame through the other (cheap, but pointless). The file can be removed, along with `#actorCv` in the CSS if it's styled there.

## [medium] [Performance] Seven animation loops run alongside the main loop
Besides the game's main loop, these each run their own endless `requestAnimationFrame` loop, every frame, all the time:

- `gpTick` (controller support, [[ui/1350-game-controller-support-ps5-dualsense-an.js]])
- `qLoop` (the quest tracker, [[ui/1100-quest-tracker-under-the-sky-icon-on.js]])
- `touchFrame` ([[battle/0930-auto-heroes-can-spread-single-target.js]])
- the jump and use buttons ([[ui/2970-jump-and-use-buttons.js]])
- the seasons ([[world/3000-the-land-changes-with-the-seasons.js]])
- the enemy HP bars ([[battle/1040-enemy-hp-bars-under-each-enemy.js]])
- the Jump/Stand label ([[world/3000-the-land-changes-with-the-seasons.js]])

Each costs a little; together they're eight callbacks a frame, run in an order nobody chose, and some of them touch the page layout (reading `getBoundingClientRect`, writing `style`), which can force the browser to lay the page out more than once a frame. A single `onFrame(fn)` list called from the main loop, with reads done before writes, would be cheaper and predictable. The minigames' own loops are fine, as they run only while the minigame is open.

## [medium] [Duplication] Every item and healing spell's effect is written twice
What a potion, ether, feather, elixir, cure or Mend does is coded once for battle (`doHero` in [[battle/0130-hero-actions.js]], with animations) and again for the Party screen (`useField` and `castField` in [[party/0270-magic-and-items-outside-battle-party-scr.js]]). The numbers match today, but a change to one (say, making potions heal 600) must be remembered in the other. A table such as `ITEM_FX = { potion: { heal: 500 }, ether: { mp: 60 }, … }` read by both would keep them in step, leaving only the animations in the battle code.

## [low] [Dead code] snowWord is never used
`snowWord(st)` in [[world/3000-the-land-changes-with-the-seasons.js]] describes the snow ("a dusting of snow", "deep drifts") for the calendar line, as its section heading says, but nothing calls it. Either add it to the day line ([[world/1750-the-day-and-season-on-one-line-just-abo.js]]) or remove it.

## [low] [Performance] Recolouring the world for the season holds a 10 MB noise array
`seasonPaint` keeps one `Float32Array` of noise per picture size (`SN[key]`). For the world texture (about 1,856 × 1,344) that's about 2.5 million floats, 10 MB, kept for the whole session, plus two full-size seasonal copies of the world. On low-memory phones this is exactly the kind of allocation that gets other canvases thrown away ([[core/1310-phones-can-throw-away-big-off-screen-ca.js]]). The noise could be worked out on the fly from the smooth grid (it's cheap), or at tile resolution and upscaled.

## [medium] [Duplication] The tower, the Depths and three twenty-floor dungeons are five copies of one design
The Tower of Aether's floors (`TW_TIERS`, `towerGen`, `makeTowerFloor` in [[towns/0400-castle-arcanum-highmere-the-isle-of-aeth.js]]) set the pattern; the Gloamhollow Depths (`BW_TIERS`, `bwGen`, `makeBwFloor` in [[towns/0750-descend-works-from-anywhere-near-the-ch.js]]) copy it; the Sky Tree ([[dungeons/1450-the-sky-tree.js]]), the Rabbit Hole ([[dungeons/1460-the-rabbit-hole.js]]) and the Wolf Den ([[dungeons/1480-the-wolf-den.js]]) each repeat, with different names and numbers, the same pieces:

- a monster factory;
- tiered monster copies;
- a cached `caveGen` per floor;
- a `make…Floor(n)` with the same links, boss, chests, loot, guide and encounter table;
- an `ensureMap` hook;
- the overlay art hook;
- a `showOver` hook;
- a world-map tile, landmark and `mapUpdate` entrance hook.

That's about 1,600 lines where a single `makeClimbDungeon({ prefix, seed, tiers, monsters, boss, guide, art, at })` and three small specs would do, and where a fix to one (say, to the guide's teleport) must be copied to the others by hand.

## [medium] [Dead code] The first isometric dunRender is replaced wholesale, and the cutaway is switched off
The whole of `dunRender` in [[dungeons/2300-every-dungeon-in-isometric.js]] (about 200 lines) never runs: [[dungeons/2420-dungeons-that-feel-like-dungeons.js]] assigns a new `dunRender` in its place. The old one, including its `kind === 2` branch that no tile could reach (`dunBuild` only produces kinds 0, 1 and 3), can be deleted.

Inside the new one, the cutaway is switched off with `cut = false` and `fade = false`, which leaves `occl`, `facing`, `closeBy`, the stub branch, `cutSet` and the stub stamps (`D.stub`, `D.capS`) doing nothing. Since v3.209 a hero behind a wall is shown as a ghost instead, so those can go too.

## [medium] [Performance] Detailed dungeon floors are very large canvases
[[dungeons/2510-detailed-dungeon-floors-and-walls.js]] paints each dungeon's floor at 48 pixels per tile. A 60 × 40 level becomes a 2,880 × 1,920 canvas, about 22 MB of pixels, plus the old floor it was copied from. It's rebuilt every time a dungeon is entered or a chest opened (`dunSig` includes opened chests). On phones that's slow and memory-hungry, and is the kind of allocation that gets canvases wiped. Options: paint the floor in chunks only around the camera; cache it per map and only patch the changed tile when a chest opens; or paint at 32 pixels per tile.

## [low] [Duplication] "The commonest floor tile" is worked out twice per dungeon build
Both [[dungeons/2510-detailed-dungeon-floors-and-walls.js]] and [[dungeons/2430-people-in-dungeons-stand-where-you-can.js]] count every tile of the map to find the plain floor letter, in hooks on the same `dunBuild`. Doing it once in `dunBuild` and keeping it on `DUN` would remove the repetition.

## [medium] [Dead code] Most of the flat airship-deck code no longer runs
Since v3.190 the top deck is drawn by `shipRender` ([[airship/2220-the-aurora-s-top-deck-in-isometric-view.js]]), through a `castleRender` layer that doesn't call the layers beneath it (the newest layer runs first). So the flat deck's drawing never reaches the screen:

- **Never drawn:** the propellers and the camera aim in [[airship/1990-the-aurora-s-top-deck-redrawn-in-the-sty.js]], the balloon in [[airship/2010-the-aurora-s-gas-balloon-hangs-overhead.js]], the ram and stern propeller in [[airship/2020-match-the-world-map-sprite-a-gold-ram-o.js]], the ground view in [[airship/2030-from-the-aurora-s-deck-you-see-the-real.js]] and the exhausts in [[airship/2040-twin-exhaust-pipes-run-from-the-engine.js]].
- **No effect:** the zoom hooks in [[airship/2000-the-aurora-s-top-deck-can-zoom-out-too.js]] and [[airship/2110-the-airship-deck-zooms-out-to-2-at-most.js]], because the isometric deck turns zoom off.
- **Painted but unseen:** the flat tile art in 1990 and the hole-cutting in 2030 still run whenever the deck's texture is painted, for a picture nobody sees.

About 600 lines can go; only the layout (`M.build`, `SPAN`) and `enterShip` from 1990 are still needed, and the blocking tiles from 2040.

## [low] [Dead code] The original one-screen town is never shown
Towns became walk-in maps long ago, and nothing calls `enterTown` any more. Still present: `makeTownBg`, `townRender`, `leaveTown`, `renderTownMenu`, `TOWNS[...].shops` and the `townBg` canvas in [[towns/0240-towns-and-shops.js]], plus `S.scene === 'town'` branches in [[core/0110-render.js]], [[ui/0840-menus.js]], [[world/0190-world-map.js]], [[ui/1350-game-controller-support-ps5-dualsense-an.js]] and the `town` field written by [[core/0280-saving.js]] (loading already opens the walk-in town). About 150 lines.

## [low] [Structure] Dungeon encounters, dungeon camping and Frostfang's AI live in the chapel file
The end of [[towns/0810-steeple-drawn-over-walkers-behind-it.js]], a file about Coralhaven's church, defines `dungeonEncounter`, `dungeonCamp`, `frostAct` and `iceSpikes`. They landed there when the original single file was split by version. Moving them to the battle and dungeon folders (`frostAct` beside the other dragon AIs) would make them findable. Nothing depends on where they are, since every file shares one scope.

## [medium] [Dead code] The original painted inn is unused since the isometric inns
[[towns/2180-isometric-inns.js]] replaces `makeInn`, so the 26 × 18 inn of [[towns/2150-walk-in-inns.js]] is never built. `innGrid`, `innPaint` (about 390 lines of painting) and `innOverlay` (about 120 lines, run every frame but returning at once because `IM.hd` is never set), the old `makeInn`, the `INN_W`/`BEDX`/`INN_TABLES` layout, and the two `IM.hd` branches in [[towns/0300-castle-valemont-interior.js]] could all be removed. The drinks, the bar and desk menus, the people (`innNpcs`) and `INN_TILES` are still used.

## [low] [Performance] Each isometric furniture piece paints and scans a full-screen canvas
`piece()` in `isoKit` ([[towns/2180-isometric-inns.js]]) paints each piece on its own 768 × 432 canvas and then reads every pixel back with `getImageData` to find its bounds (330,000 pixels per piece, a dozen or more pieces per room, on every room entry). Computing the bounds from the piece's 3D box (projecting its eight corners with `isoP`) and painting straight onto a canvas of that size would skip the scan, which is the slow part, especially on phones. Reading pixels back can also force the browser to move the canvas off the GPU. The farm buildings already do this: `bigKit` in [[homestead/2290-the-farm-buildings-go-isometric.js]] takes each piece's 3D box, projects its corners and paints on a canvas just that size, so it could replace `isoKit`'s `piece` everywhere.

## [medium] [Dead code] The first street townsfolk painter and the first Mary statue
In [[towns/streets/2580-living-coralhaven.js]], version 3.219.1 reassigned `stDrawFolk` and `stMary` later in the same file. The originals are never called now: `folkCanvas` and `folkDraw` (about 360 lines that painted each townsperson by hand, used only by the first `stDrawFolk`), the first `stDrawFolk`, and the first `stMary` (about 200 lines). `FOLK_ART`, their cache, is always empty. Removing them would shrink the file by about a quarter.

## [low] [Performance] Two timers re-skin townsfolk every 300 ms forever
[[towns/streets/2740-highmere-is-a-city-of-wizards.js]] and [[towns/streets/2750-gloamhollow-the-city-underground-is-all.js]] each start a `setInterval(tick, 300)` that runs for the whole session, to catch townsfolk added after you enter Highmere or Gloamhollow. Outside those towns it returns at once, so the cost is small, but it's polling. Since both also wrap `enterInterior`, swapping sprites in `ensureMap` or when a map's people are built would make the timers unnecessary. Both files also replace `enterInterior` by plain assignment rather than through `hook()`, so they don't appear in the hook registry.

## [low] [Dead code] Two lines in the aviary file do nothing
In [[homestead/animals/0630-like-the-rabbitry-you-choose-how-many-h.js]]: the aviary's `build` has `if (g[y][11] === 'ʙ') g[y][11] = 'ʙ';`, which replaces a tile with itself; and `'0789'.split('').forEach(c => {});` loops over four characters with an empty body. Both are leftovers of removed code and can go.

## [medium] [Duplication] Buying and selling animals is written four times
The same actions (buy animals within capacity, sell back at 60%, change breeders, toggle sending, buy a pair) are coded separately in the Homestead sheet ([[homestead/animals/0630-like-the-rabbitry-you-choose-how-many-h.js]]), the rabbitry and aviary signs ([[homestead/animals/1790-the-rabbitry-sign-is-where-you-run.js]], [[homestead/animals/1860-the-aviary-sign-runs-the-aviary-breeder.js]]), and the ledger's Manage panel ([[homestead/animals/1870-manage-the-animals-straight-from-the-ho.js]]), and the copies have drifted (only some record to the books). A small set of functions (`buyAnimals(k, n)`, `sellAnimals(k, n)`, `setBreeders(kind, n)`, `buyPair(kind)`) called from all four would keep them in step; the Farming ring already shows the idea by pressing the sheet's own buttons.

## [low] [Performance] Bobby's two timers never stop
The `setInterval` that moves Bobby in and out at dusk and dawn (1880), and the one that sends him to his next job every 0.7 seconds ([[homestead/bobby/2680-bobby-s-working-day.js]]), both run for the whole session, even in battles or on the world map (they return early, but still wake up). Checking at the game's own clock tick, or only while on the farm, would do.

## [low] [Dead code] Empty "Bobby will also offer a game" region
1880 has a region headed "Bobby will also offer a game when you talk to him by the court" with nothing in it; the feature was never written (or was removed).

## [low] [Performance] Each chat with Bobby adds a resize listener
`bobbyChat` in [[homestead/bobby/1980-the-front-porch-and-sitting-a-spell-with.js]] calls `addEventListener('resize', place)` every time it opens, and `bcClose` never removes it. The function returns early once the chat is closed, so nothing goes wrong, but every conversation leaves one more listener behind for the rest of the session. `removeEventListener('resize', B.place)` in `bcClose` fixes it.

## [low] [Structure] Bobby's walk replaces drawSprite directly
[[homestead/bobby/2790-bobby-hand-drawn-from-scratch-like-the-h.js]] saves `drawSprite` and assigns a new function, instead of using `hook('drawSprite', …)` like the rest of the game. It works, but it doesn't show up in the hook list (so the Code Map's "what wraps drawSprite" is incomplete), and its `NPCS.find` for Bobby runs for every Bobby drawing. Using `hook` would put it with the others.

## [low] [Structure] The sugar mill replaces homeRender directly
2820 saves `homeRender` and assigns a new function rather than using `hook`, like Bobby's walk does with `drawSprite`. The same goes for clearing the whole `HOMEART` cache when the mill's picture changes, which also throws away every other room's cached picture; clearing only the mill's entry would be enough.

## [low] [Performance] Greenhouse cane looks up its own key every frame
The greenhouse cane drawing (2820) finds each plot's key with `Object.keys(F.plots).find(k => F.plots[k] === p)`, a search of every plot for every cane bed, every frame. Keeping the key alongside the plot in the `hid` list (it's already known in the loop above) removes the search.

## [medium] [Duplication] Two copies of the minigame step runner
The sugar minigame ([[homestead/sugar/2830-making-sugar-by-hand.js]]: `smStart`, `smNext`, `smBtns`, `smTick`, `smDraw`, `smFinish`, `smDrawSummary`, `smEnd`) and the general runner made for coffee a version later ([[homestead/coffee/2850-processing-coffee-by-hand.js]]: `prRun` and friends) are the same code, about 250 lines each, sharing the `#smOv` element and the `S.smOn` flag. The sugar game could be rewritten as a `prRun` configuration (steps, defs, a finish that calls `millYield`), leaving one runner to maintain.

## [medium] [Performance] The minigames process every pixel of every frame in JavaScript
The finishing pass in [[homestead/coffee/2980-the-coffee-and-sugar-minigames-finished.js]] reads back the whole 768 × 432 frame (`getImageData`), looks up every pixel, runs the outline test on every pixel, and writes it back, about a third of a million pixels, 60 times a second. The lookup table makes it workable, but it's the heaviest thing in the game and drains phone batteries. Ideas: only redo the pass when the scene changed (many steps are still between presses); snap static backgrounds once; or do the snap and outline in a WebGL shader, where it would be nearly free.

## [low] [Performance] Watching fillStyle on the context
`hdmgCtx` redefines `fillStyle` and `strokeStyle` on the context object so it can track colours. Every colour change then runs a JavaScript setter, a colour parse cache lookup and palette checks, and changing the shape of a built-in object can slow down the browser's fast paths for it. Collecting the palette once per scene (or only when `HDMG.ver` changes) rather than on every set would cut this.

## [low] [Dead code] Unused variables in the diner code
`mx` in `dinerReport` (left from the old profit bars, before the line chart) and `n` in `makeCandidates` ([[diners/1220-hero-s-diners.js]]) are worked out and never used.

## [low] [Duplication] Stock levels are worked out in two places
`dinerStockLevel` ([[diners/1250-status-icons-on-each-diner-line-in.js]]) repeats the OK / LOW / OUT rules of `dinerInv` ([[diners/1590-diner-inventory-tab-for-the-dishes-on-t.js]]) line for line. If one changes (say, the two-day threshold), the journal icon and the inventory tab will disagree. One function returning each dish's and ingredient's level, used by both, would keep them in step.

## [low] [Performance] The food map rescans the whole world on every redraw
`foodSources` in [[diners/1540-hero-s-diners-all-locations-inventory-ev.js]] loops over every tile of the world for each monster and terrain, and `specSources` does that for every food that fits an `any:` ingredient. It runs each time the inventory is drawn, along with `allNeeds` twice (once for the table, once for the map). The world doesn't change during a session, so caching each food's sources (and each draw's needs) would make the page instant.

## [low] [Duplication] Two copies of the story's sprite drawing
`iSpr` in [[story/1340-the-ending-the-last-chapter-of-orren-vae.js]] repeats `iHero` from [[story/1190-the-opening-the-chronicle-of-orren-vael.js]] with one difference (it takes a sprite, not a hero key). `iHero` could simply call `iSpr(SPR[k], …)`.

## [low] [Performance] The quest tracker runs its own frame loop
[[ui/1100-quest-tracker-under-the-sky-icon-on.js]] starts a separate `requestAnimationFrame` loop that, every frame, searches the page for open sheets and reads the canvas's and stage's positions (`getBoundingClientRect`, which makes the browser work out the layout). Running it from the game's own frame, and only measuring when the window size changes, would save that work.

## [low] [Duplication] Optimum equipment is written twice
The "best gear for each slot" loop exists in the old party screen's Optimize button ([[ui/0260-party-screen.js]]) and again in the Equip screen's Optimum tab ([[ui/0680-item-magic-equip-and-status-screens-in-t.js]]), identically. Since the new menu replaced the old screen, a single `optimizeGear(h)` would do.

## [low] [Performance] The Use pad checks the whole page every frame
[[ui/2970-jump-and-use-buttons.js]] runs its own `requestAnimationFrame` loop that calls `document.querySelector('.sheet:not([hidden])')` every frame to decide whether to show the buttons, like the quest tracker. Updating the pad when a sheet opens or closes (`openSheet` / `closeSheet` are already hooks) would remove the loop.

## [low] [Structure] A local function named `hook`
The same file defines `const hook = (el, fn) => …` for its two buttons, inside a block. That hides the game's own `hook` function there; it works, but anyone adding a real hook in that block would get the wrong one. A name like `pressBtn` would avoid the trap.

## [low] [Duplication] Repeated rules in the stylesheet
[[src/styles.css]] declares `[hidden]{display:none!important}` twice and `:root` twice near the top. Merging them would make the base rules easier to find.
