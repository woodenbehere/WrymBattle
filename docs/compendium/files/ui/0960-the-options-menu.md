---
title: The options menu
summary: Version 3.27's Options: battle (manual or auto, the auto strategy, who's on auto, wait or active mode), gameplay (random encounters, the mini map), sound, display (touch or classic view, full screen, text sizes), and About (version and updates, the change log, how to play, contact and support).
---
@@ ^
**`optBack`** and **`helpBack`**: whether to come back to Options after the auto-battle screen or the help screen closes, so they behave as part of the menu.

@@ saveOpts
**`saveOpts()`**: auto battle and the battle mode are kept in `localStorage` (they're settings about how you like to play, not part of a save). On loading, they're read back, carefully: only a known strategy is accepted, and the saved hero choices are **merged** over the defaults (`{ ...defaults, ...saved }`), so a hero added in a later version still gets a setting.

@@ "'setMode',"
Changing the mode, or starting or stopping auto battle, saves them.

@@ optSeg
**`optSeg(key, cur, choices)`**: a **segmented control** (a row of buttons where one is pressed, like a radio group), each with `aria-pressed` so screen readers know which is chosen. **`optRow(t, d, ctl)`**: a row with a title, a description and a control.

@@ "let oTab = 'battle',"
**`oTab`**: the tab showing. **`aboutLog`**: whether About is showing the change log. The change log itself is in the data folder ([[data/0950-changelog.js]]).

@@ logWhen
**`logWhen(t)`**: a change log date in the player's own local format (`toLocaleString`), or the raw text if that fails.

@@ drawOptions
**`drawOptions()`**: the Options sheet (`drawOptionsCard`, below), then the rows later features add to its tabs, in the order they were added (v3.262; each was a hook): the save backup rows, "Watch the opening", "Watch the ending", the Controller tab, the fishing difficulty, the error log (closed again whenever you leave the About tab), the coffee bar difficulty and the look of the menus. Each of those functions checks which tab is open (`oTab`) and adds its rows only there.

@@ drawOptionsCard
**`drawOptionsCard()`**, by tab:

- **Battle**: Manual or Auto (saying who's on auto), the **strategies** as big buttons with their descriptions, **heroes on auto and habits** (opening the auto-battle screen), and Wait or Active mode, explained.
- **Gameplay**: random encounters on or off (bosses and set battles still happen), the mini map.
- **Sound**: mute, music and sound-effect volumes.
- **Display**: touch or classic view, full screen (only where the browser allows it), and **text sizes**, for all text at once or each kind separately (`TXT`).
- **About**: the version (tap twice to update), the latest version available, the **change log** (every update, newest first, with dates), how to play, made by Parden Web Apps, a contact email, and Venmo for support. Other files add rows here (watching the opening and the ending).

@@ openOptions
**`openOptions()`**: opens it.

@@ "optOv.addEventListener('click', e => {"
**Every control**, through one listener on `data-o` and `data-v`: closing (or tapping outside the card) returns to the party menu if that's where you came from; the change log and back; tabs; auto battle (turning it on with nobody chosen puts everyone on); help; the version button (copying its state while it works); strategy; habits; text sizes (`applyText`); sound (with a sample sound when effects are turned up); mode; encounters (saved with the game, since it's per adventure); mini map; the view; full screen. Afterwards the options are redrawn and the same control is **focused** again, so keyboard players don't lose their place.

@@ "for (const id of ['autoGo', 'autoOff', 'autoCancel'])"
Closing the auto-battle screen returns to Options if it was opened from there. Escape closes Options.
