---
title: Press and hold to repeat
summary: Version 3.119: pressing and holding the Store, Pack, +10, +1 and Take buttons keeps repeating them, faster the longer you hold, with a small buzz every five.
---
@@ ^
**`REP`**: which buttons repeat (a regular expression on their action names).

- **Pressing** one of them starts a timer; if you're still holding after 0.42 s, it starts **firing**: clicking the button again and again, every 150 ms for the first five, then 90 ms, then 55 ms after twenty, so it speeds up like a held key. Every fifth repeat, a tiny **vibration** on phones that support it.
- **Moving** the finger more than 10 pixels cancels it (you're scrolling).
- **Releasing** stops it. The browser then sends its own ordinary **click** for the press; if repeats happened, that click is **eaten** (`eat`, for 350 ms, and only real clicks, `isTrusted`, not the ones this code made), so you don't get one extra.
- The long-press **context menu** is turned off on these buttons, since phones show one when you hold.
