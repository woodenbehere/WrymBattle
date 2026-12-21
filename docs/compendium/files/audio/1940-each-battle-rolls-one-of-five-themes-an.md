---
title: Five battle themes, five fanfares
summary: Each battle picks one of five battle themes and each win one of five victory fanfares, never the same one twice in a row.
---
Hearing the same battle theme hundreds of times wears thin, so version 3.167 rolls one of five each time.

@@ ^
The two lists of song names, from the songbook in [[audio/1830-16-bit-music-and-sound-effects.js]].

`sndRoll(L, last)` picks at random from the list **without** the one played last time, so the same theme never plays twice in a row.

@@ rollBattleSong
**`rollBattleSong`** (a step before every battle starts): each new battle rolls its theme into `S.btSong`, which `sndPick` plays (unless it's a boss fight, which always gets the boss theme).

@@ "let lastV = ''"
**Fanfares.** `SND.jingle` is wrapped: whenever the game asks for the `'victory'` jingle, one of the five fanfares is rolled instead (again never the last one), and it's given at least 5.6 seconds to play.
