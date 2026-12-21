## [medium] [Duplication] Two copies of the palette-snapping painter
`sumHD` in [[art/2090-hand-drawn-summons.js]] and `hdPaint` in [[minigames/fishing/2130-hand-drawn-fishing.js]] are the same painter written twice: the same shape tools, the same snap-to-palette step (with slightly different thresholds, 96 and 110) and the same outline step. Summons could be drawn with `hdPaint` (passing `cut: 96`, `out` and `ow: 2`) and an `after` step, removing about 200 lines and leaving one painter to maintain.

## [low] [Duplication] The songwriter's tune-writer exists twice
[[audio/2720-the-songwriter-s-piano-grown-up.js]] replaces `pcCompose` with a copy of the version in [[audio/2700-the-songwriter-s-piano.js]] that differs only in using `pcSplit`/`pcT2` for chord tones and a slightly narrower note range. Likewise `pcDef`, `pcDraw`, `pcGrid`, `pcOpen` and the sheet's HTML are rewritten wholesale, so the first file's versions are dead code that still runs once at start-up. Merging the two files into one songwriter (and dropping the replaced versions) would remove several hundred lines.

## [medium] [Duplication] Three aiming games, three copies of the same code
`arStart`/`dgStart`/`mmStart`, the sway functions, the pointer handling, the score function, the key listeners and the end-of-game code are near-identical across [[minigames/archery/2050-archery.js]], [[minigames/daggers/2060-dagger-throwing.js]] and [[minigames/magic-missile/3040-magic-missile-practice.js]]. A small shared "aiming game" helper (overlay, loop, pointer and keys, sway, scoring, finish) with each game supplying its own timing rule and drawing would remove several hundred lines and keep fixes in one place.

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

## [medium] [Duplication] Buying and selling animals is written four times
The same actions (buy animals within capacity, sell back at 60%, change breeders, toggle sending, buy a pair) are coded separately in the Homestead sheet ([[homestead/animals/0630-like-the-rabbitry-you-choose-how-many-h.js]]), the rabbitry and aviary signs ([[homestead/animals/1790-the-rabbitry-sign-is-where-you-run.js]], [[homestead/animals/1860-the-aviary-sign-runs-the-aviary-breeder.js]]), and the ledger's Manage panel ([[homestead/animals/1870-manage-the-animals-straight-from-the-ho.js]]), and the copies have drifted (only some record to the books). A small set of functions (`buyAnimals(k, n)`, `sellAnimals(k, n)`, `setBreeders(kind, n)`, `buyPair(kind)`) called from all four would keep them in step; the Farming ring already shows the idea by pressing the sheet's own buttons.

## [medium] [Duplication] Two copies of the minigame step runner
The sugar minigame ([[homestead/sugar/2830-making-sugar-by-hand.js]]: `smStart`, `smNext`, `smBtns`, `smTick`, `smDraw`, `smFinish`, `smDrawSummary`, `smEnd`) and the general runner made for coffee a version later ([[homestead/coffee/2850-processing-coffee-by-hand.js]]: `prRun` and friends) are the same code, about 250 lines each, sharing the `#smOv` element and the `S.smOn` flag. The sugar game could be rewritten as a `prRun` configuration (steps, defs, a finish that calls `millYield`), leaving one runner to maintain.

