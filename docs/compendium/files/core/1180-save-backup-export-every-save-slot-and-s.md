---
title: Save backups
summary: Export every save slot and setting to a file (shared or downloaded), and restore it from Options or from the title screen after a reinstall, with an occasional reminder.
---
Saves live only in the browser's `localStorage` on this device: uninstalling the app or clearing its data erases them. Version 3.49 added backups: one JSON file holding every save slot and setting.

@@ ^
**What's backed up.** `bkKeys()` lists every `localStorage` key belonging to the game: those starting `ember-wyrm` (the saves) or `ew-` (settings), except the date of the last backup itself (`ew-lastbackup`).

@@ bkSlots
Small helpers: `bkSlots(data)` counts the saved games in a backup; `bkDay(t)` formats a date ("Dec 20, 2026"); `bkLastText()` says when the last backup was made.

@@ bkFile
**`bkFile()`** builds the file: `{ app: 'ember-wyrm', ver, made, data }`, where `data` is every key and its stored text, named with the date (`ember-wyrm-backup-2026-12-20.json`).

@@ "const bkCanShare"
**`bkCanShare`**: can this device share a file (the phone's share sheet, to Drive or email)? Tested once, by asking the browser whether it could share a small test file.

@@ bkExport
**`bkExport(share)`**: not during a battle (the game can't be saved mid-fight). Saves the current game first so the backup is up to date; refuses if there are no saves. Then either shares the file, or, if sharing isn't possible or failed, **downloads** it: a temporary link to the file's data is clicked, then released after 4 seconds. Cancelling the share sheet (`AbortError`) quietly does nothing. The backup date is recorded and you're told where the file went.

Since v3.286 your chess is kept beside the slots (`CHP_KEY`), so a backup can be made with no saved game at all, if you've only played chess.

@@ "let bkPending = null,"
**Choosing a backup file.** A hidden file input is added to the page. `bkPick(after)` opens the file picker, remembering what to do afterwards.

@@ "bkInput.onchange = () => {"
The chosen file is read as text and parsed. It must be a game backup (`app` is `'ember-wyrm'`, with at least one save or your chess in it), or you're told it isn't. A good file becomes `bkPending`, waiting for you to confirm.

@@ bkRestore
**`bkRestore(o)`**: deletes the device's current saves, writes back every key from the backup (only game keys, only text values, so a tampered file can't write anything else), records the backup date and reloads the page so the game starts from the restored saves. If the phone's storage refuses (full), you're told and nothing reloads.

@@ backupOptions
**In Options › Gameplay** (`backupOptions`, which `drawOptions` calls), rows are added: back up (Share… where possible, and Save file), and either "Restore from backup" (choose a file) or, once one's chosen, a confirmation showing its date, how many saves and which version, with Restore and Cancel. Their buttons are handled by one click listener on the Options sheet.

@@ "const tb = titleOv.querySelector('.tbtns');"
**On the title screen.** After a reinstall there are no saves, so the title screen shows "Restore a saved-game backup" (hidden once you have saves, unless a backup is waiting). It picks a file, then asks you to tap again to confirm.

@@ "const tc = $('tCont').onclick;"
**A gentle reminder.** When you tap Continue, if you haven't backed up in 14 days and haven't been reminded in the last 3, a tip appears after a moment (unless there's a more important message about the save itself).
