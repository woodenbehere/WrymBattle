---
title: The error log
summary: Writes down every problem the game would otherwise swallow, so a bug can be reported. The first file that runs.
---
This is the first file in the game. It sets up an **error log** before anything else can go wrong. Errors that code catches and would otherwise ignore, and any error nobody catches, are written down with where they happened and which version was running. They're kept on the phone, and you can read them in **Options › About › Error log**.

@@ errNote
`errNote(e, site)` records one problem. `e` is the error (or a message), and `site` says where it happened: a number (each `catch` in the game has its own, like `errNote(e, 93)` in poker's cash-out) or a name like `'uncaught'`.

The whole body sits inside `try { … } catch (x) {}`: the error logger must never cause an error itself.

The log is kept in `window.__errs`. The first time it's needed, it's read back from `localStorage` (key `dddErrLog`), so errors from earlier sessions are still listed.

@@ errNote / const msg
It builds a short message (240 characters at most), the site (`#93` for a number), and the first two lines of the stack trace, tidied so a long file address becomes `file.js:123`. `key` joins the message and the site, so the same problem in the same place is recognised as a repeat.

@@ errNote / let r = L.find
A repeat only bumps its count (`n`), its time and the version it last happened in. A new problem is added at the **front** of the list (`unshift`), and the list is cut to the 60 most recent. `v` is read from the version button, so every report says which release it happened in.

@@ errNote / r.new = 1
Marks the entry as unread and counts new errors, then saves. Saving waits two seconds (`setTimeout`), so a burst of errors is written once instead of hundreds of times; `__errSave` stops a second timer starting while one is waiting.

Finally a red dot is put on the version button (the CSS class `errdot`), so you can see something went wrong without opening the log.

@@ "addEventListener('error'"
Two listeners catch everything the code itself doesn't: `error` for an exception nobody caught, and `unhandledrejection` for a promise that failed with no `.catch`. Both go to `errNote`.
