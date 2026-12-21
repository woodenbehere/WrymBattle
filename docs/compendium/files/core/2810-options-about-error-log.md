---
title: The error log screen
summary: Options › About › Error log: view the problems the game has caught, copy them, email them or clear them, and a red dot on the version button when there's something new.
---
The game records every error it catches (see [[core/0010-error-log-and-layers.js]]) in `localStorage` under `dddErrLog`, grouping repeats. Version 3.232 added a screen to see that log and send it.

@@ ^
**Reading the log.** `errList()` returns the shared list `window.__errs`, loading it from storage if no error has happened yet this session. Each record has a kind (`w`: uncaught, promise, noted), a message (`m`), where it happened (`s`, from the stack), a count (`n`), first and last time (`t0`, `t`), the version (`v`), and whether it's `new` (not yet seen). `errAgo(t)` writes "5 min ago".

@@ "const errText = () =>"
**`errText()`** turns the log into plain text to copy or email, headed with the version and the browser's description (`userAgent`, which says which phone and browser).

@@ errSeen
**`errSeen()`** marks everything as seen and removes the dot.

@@ "const st = document.createElement('style');"
The CSS: a small red dot on the version button (`errdot`), and the layout of the log.

@@ errLogOptions
**In Options › About** (`errLogOptions`, which `drawOptions` calls; `drawOptions` closes the log when you leave the About tab). A row says how many problems are logged and how many are new, with a View button. View replaces the About card with the log: a bar (back, the count, Copy, Email, Clear) and each problem with its message, place, kind, count and when. Opening it marks everything as seen.

@@ "optOv.addEventListener("
The buttons: **Copy** puts the text on the clipboard; **Email** opens a new email to the same address as the About screen's Contact link, with the log as the body (cut to 1800 characters, since very long `mailto:` links fail on some phones); **Clear** empties the log.

@@ "if (window.__errNew"
At start-up, if anything's new, the dot appears on the version button.
