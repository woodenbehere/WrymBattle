---
title: The touch rings: Warp, the system ring and the battle menu
summary: Part of the touch-optimized interface (despite its folder). Morrow's Warp opens a second ring of towns from the command ring; the system ring; where the battle menu appears on screen; and touchSync, which keeps the touch menus in step with the battle menu, including grouping spells into categories.
---
@@ ^
This file belongs with the touch interface in [[ui/0880-the-touch-optimized-interface.js]]; it's in the towns folder only because its title mentions towns. The ring and list layouts it calls (`layRing`, `layList`, `spellCats`) are defined there and in [[ui/0920-ilse-s-and-morrow-s-spells-open-in-grou.js]].

**`openWarpRing(h)`**: choosing Warp on the touch command ring opens a **second ring**, one button per town you can warp to (`warpDest`, from [[world/1130-morrow-s-warp-back-to-any-town-the-party.js]]), plus "‹ Back". If Morrow is down, turned to stone or short of MP, it says why and reopens the command ring instead. A hint under the ring shows the cost and his MP.

@@ openSysRing
**`openSysRing(x, y)`**: the ring of commands that opens where you tapped: the current menu's commands (none in battle) and the system chips (save, settings…). Its position is remembered (`TUI.lastSys`) so sub-rings and "Back" open in the same place.

@@ "tRing.addEventListener('pointerdown', e => {"
Tapping the empty backdrop around a system ring closes it.

@@ heroScreen
**`heroScreen(h)`**: a hero's position on the **page**, converted from the 256 × 144 game canvas using the canvas's on-screen rectangle (`getBoundingClientRect`), which accounts for scaling and letterboxing.

@@ "const SPOT = {"
**`SPOT`**: a fixed point on the game canvas, right of centre, where the battle menu opens; `spotScreen()` converts it to the page.

@@ touchSync
**`touchSync()`**: called whenever the battle menu changes, it rebuilds the touch version:

- **Touch interface off**: hide everything.
- **Choosing an action** (`root`): the hero's commands as a list at `SPOT`.
- **Choosing a target** (`foe`, `target`): only "Back" on a ring, with a hint: tap an enemy; tap a hero for a healing spell or item; or, if the action can be spread over all enemies (`canSpread`), **triple-tap** empty space to hit them all.
- **A sub-menu** (skills, items…): a list. For **skills**, if the hero's spells fall into more than one category (`spellCats`: healing, attack and so on), the list first shows the **categories**, each with a count; choosing one shows its spells, and "‹ Back" returns to the categories. The chosen category is remembered only while the same menu is open (`TUI.catFor`).
- **Otherwise**: close any hero ring.

Each button's `keepRing` keeps the menu open when it only changes the view.
