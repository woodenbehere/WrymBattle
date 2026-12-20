---
title: The inn's pianist takes requests
summary: Tip the pianist 20 gold in the evening and they'll play any song from the game until you leave the inn.
shots: inn_town inn_coralhaven
---
Every inn has a pianist. Version 3.224 lets you request a song: anything "you've heard on the road", for 20 gold in the jar.

@@ ^
**`PIANO_SONGS`**: the songs the pianist knows, with a title for each: the game's own themes, from "Drakes of Dusk and Dawn" (the title theme) to "The Dragon's Wrath" (the boss theme).

`pianoEve()` is true in the evening, from 6 PM to 2 AM, when the pianist plays.

@@ pianoRequest
**`pianoRequest()`** offers the list (and says what's playing now, if you made a request). The last choice is "Never mind", or, if something you requested is playing, "Let the pianist choose", which cancels the request.

Choosing a song costs 20 gold (the pianist turns you away if you can't pay). The request is remembered with the inn it was made in (`S.pianoReq`). `SND.jingle(null, 0)` cancels any jingle in progress so the new song can start right away. A random reaction from the room ends the dialogue.

@@ "'innNpcs',"
**Talking to the pianist** now opens the request menu: the `innNpcs` hook replaces the pianist's talk in every inn's people list as it's built.

@@ "for (const id of Object.keys(MAPS))"
Some inn maps have their people listed directly in `MAPS` rather than built by `innNpcs`; their pianists get the same talk.

@@ "'sndPick',"
**Playing the request.** While a request stands, `sndPick` returns it, as long as you're still in that inn, it's still evening, and Vesh isn't out alone. Leave the inn or let the evening end and the request is cleared (but not mid-transition, so walking between rooms of the inn doesn't cancel it).
