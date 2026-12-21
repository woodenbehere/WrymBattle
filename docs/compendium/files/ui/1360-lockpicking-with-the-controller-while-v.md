---
title: Lockpicking with a controller
summary: Version 3.101: while Vesh picks a lock, the confirm button always sets the pin, and a press counts if the pick was in the gold zone at any time in the last 70 ms, to make up for the delay of Bluetooth controllers.
---
@@ gpLockTick
**`gpLockTick(now)`**: each frame while a lock is being picked, with a controller: closes any ring or panel that would take the button, and keeps a **short history** of where the pick was, for the last 90 ms (each frame adds the time and position; old ones are dropped from the front).

@@ gpPick
**`gpPick()`**: the confirm button. If the pick isn't in the gold zone now, but **was** at some moment in the last 70 ms (searching the history newest first), the press is counted as made then, and the pick is put back where it was. Bluetooth controllers can take tens of milliseconds to report a press, and a lockpicking game is about timing, so without this a well-timed press would often miss. This is the same idea as **input buffering** or "coyote time" in action games. Then the lock's ordinary tap (`lockTap`, [[towns/0430-day-and-night-vesh-s-night-work-the-thie.js]]), and a **rumble**: a strong, long one for opening the lock, a short one for a pin, a buzz for a miss.
