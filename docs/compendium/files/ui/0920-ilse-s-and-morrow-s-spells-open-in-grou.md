---
title: Spell groups, lists and tapping targets
summary: Version 3.56: in the touch view, Ilse's and Morrow's spells open in groups first (healing, attack and status; fire, ice, lightning and arcane), then the spells in the group you pick. Long lists form a tidy column beside the hero with pages; you can tap a foe or hero on the battlefield to target them; and triple-tapping empty space spreads a single-target spell over every enemy.
shots: battle_goblin_slime_wolf
---
@@ ^
**`WHITE_STATUS`**: Ilse's spells that count as status (Protect, Shell, Wall…). **`BLACK_EL`**: the element of each of Morrow's attack spells.

@@ spellCats
**`spellCats(h, rest)`**: for Ilse or Morrow only, sorts the skill choices into **groups**: for Ilse, attack (aimed at enemies), status, or healing (everything else); for Morrow, by element, or Arcane. Groups are kept in a fixed order and empty ones left out. Two taps (group, then spell) beat scrolling a long list of spells on a phone.

@@ "let listPage = 0,"
### Lists beside the hero

**`layList(c, back, rest)`**: a list of skills, spells or items as a **column** to the right of the hero (rather than a ring, which gets crowded):

- How many rows fit is worked out from the screen's height and the text size, 3 to 6. If the list is longer it's **paged**: each page has one fewer choice plus **More › 2/3**, and pages after the first get **‹ Back** to the previous page. The page is reset whenever the list changes (a key of the menu view, hero, length and group).
- The column **bows** slightly: the middle choices are furthest right, the ends pulled in by up to 22 pixels (`t` runs from −1 at the top to 1 at the bottom, and `|t|` sets the pull), so it follows the curve of the thumb.
- Each button is kept on screen, clear of the hero, after measuring its real width.
- **Under the battle (v3.262).** In a battle, the canvas's on-screen box (`cr`) says how much empty space is below it. If at least three rows fit (`gridRows`, at most 4) and the screen is 280 pixels or wider, the list is laid out as a **grid** in that space instead: two columns (three from 600 pixels up), each up to 180 wide, filled left to right, with Back as the last cell. A page then holds `gridRows × gridCols − 1` choices, so More and Back always have room. This keeps the commands off the waiting heroes and their bars on a tall phone.
- **Beside the battle.** If there's no room below but at least 96 pixels of black band to the right of the canvas (a wide screen), the column goes there instead, centred in the band.
- Otherwise (short phones, most landscape screens) the old column beside the hero is used.

@@ "'renderMenu',"
Whenever the menu is drawn, the touch view is brought in step (`touchSync`).

@@ foeAt
### Tapping the battlefield

**`foeAt(x, y)`**: which foe a tap is on. Each foe is a **rectangle** (its sprite's size, or a fixed box for a dragon), and the distance from the tap to the rectangle (zero inside it; `max(0, |x − cx| − half width)` and the same for y, combined) must be within 10 pixels, which makes small foes easier to tap. If more than one is that close, the nearest, then the one whose centre is nearest.

@@ heroAt
**`heroAt(x, y)`**: while choosing an ally, the valid hero nearest the tap, within 16 pixels (squashed a little sideways, `× 0.8`, since heroes are taller than wide).

@@ tapHero
**`tapHero(e)`**: clicks that hero's target button in the command menu.

@@ canSpread
### Spreading a spell

**`canSpread(m)`**: while choosing a foe for a single-target attack spell that costs MP, with more than one foe.

@@ "let spT = { n: 0, t: 0 };"
**`spreadTap()`**: tapping **empty space** counts taps within 0.65 s of each other; the first two show a hint, the third casts the spell **on every enemy**, with the damage split between them.

@@ "const dh = doHero;"
**`doHero`** is wrapped: for a spread spell, the list of living foes is put in `S.spread` while the action runs (the damage code divides by it), and cleared afterwards in `finally`, even if something goes wrong.
