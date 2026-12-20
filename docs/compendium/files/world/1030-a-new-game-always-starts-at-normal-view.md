---
title: Normal view on a new game, renaming the heroes, and leaving a thieves' guild
summary: Three unrelated fixes that landed together: a new game resets the zoom; Inkwell's renaming sheet; and climbing out of a thieves' guild always puts Vesh on the street beside the hatch.
---
This file holds three separate pieces, grouped by when they were written rather than by topic.

@@ ^
**A new game starts at normal view.** After `newGame`, unless the big-map view is open, the zoom goes back to 1 (a save made zoomed out used to start the next game zoomed out).

@@ "const nameOv = $('nameOv');"
### Renaming the heroes

Inkwell the name-keeper can rename the heroes. **`openNames()`** fills the sheet with a row per hero:

- a tiny canvas showing their sprite (12 × 13 pixels);
- their class;
- a text box for the name (8 letters at most; autocorrect and spellcheck off, since they'd "fix" fantasy names);
- a button with their **original** name, to restore it.

Names are passed through `esc` before going into the HTML, so a name containing `<` can't break the page (**escaping** user text is essential whenever it's inserted as HTML).

@@ cleanName
**`cleanName(v)`** keeps only letters, digits, spaces, apostrophes and hyphens, squeezes repeated spaces, trims, and cuts to 8 characters.

@@ "nameOv.addEventListener('click', e => {"
Tapping a default-name button puts that name back in its box; tapping outside the sheet closes it.

@@ "$('nameSave').onclick = () => {"
**Saving.** Every box is cleaned (an empty one falls back to the hero's default). **No two heroes may share a name**, nor take another hero's **original** name (which would be confusing in dialogue): Inkwell says which name is taken, and that box is selected for you to change. Otherwise each name is set. Only names that differ from the default are stored (`S.flags.names`), so a hero changed back to their own name has nothing stored. Then everything showing names is refreshed, the game is saved, and Inkwell confirms the changes. **Enter** in a box saves.

@@ "'leaveCastle',"
### Out of the thieves' guild

Leaving a guild returns you to its town at the **hatch** (`GUILD_HATCH`). This makes sure you land on a free tile **south** of it (the street), trying spots in order of preference: straight below, below-right, below-left, two below, then beside it, and above only as a last resort, facing down.
