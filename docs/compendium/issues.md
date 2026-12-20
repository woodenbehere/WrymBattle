## [low] [Bug] The sentinel's victory line wipes out other victory lines
In [[core/0830-flow.js]], `showOver` builds the extra victory text with `extra += …` for every story boss, but the vault sentinel uses `extra = ' The sentinel crumbles…'`. If a tower guardian line or a quest notice had already been added in the same battle, it's lost. In practice the sentinel is fought alone, so it doesn't show, but it should be `+=` like the others (as should the Hill Ogre's line, which only works because it happens to come first).

## [medium] [Structure] The main loop lives in a farmhouse file
The `frame` loop that drives the whole game (`update`, `render`, `updateHud`, `requestAnimationFrame`) is at the end of [[homestead/1700-the-bigger-farmhouse-bedroom-kitchen-liv.js]], because it was moved to the end of the script as features were added. It belongs in `core/`, as the very last file (for example `core/9990-main-loop.js`), so anyone looking for "where does the game start running" finds it.

## [low] [Readability] layer() reaches functions through a throwaway object
[[layer]] finds the original function with `{ interact, castleRender, tickClock }[name]`, which builds a new object on every first call and needs editing in two places to add a fourth layered function. A single `const LAYERABLE = { interact: [() => interact, v => (interact = v)], … }` table, like `HOOK_REF`, would keep both halves together.
