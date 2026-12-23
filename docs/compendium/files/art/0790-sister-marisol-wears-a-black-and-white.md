---
title: Sister Marisol and the Seraph of the Tide
summary: The chapel's nun, and Ilse's promotion: a night at the Coralhaven inn, a vision in the chapel, and five questions from the Seraph.
shots: map_chapel map_coralhaven
---
Despite the file's name (its first change was Sister Marisol's black-and-white habit), this is mostly a **story** file: how Ilse, the cleric, is promoted to High Cleric. Once she's level 20 and has learned Grand Mend, a night at the Coralhaven inn can bring a vision: she wakes alone in the Chapel of the Tide, where the Seraph asks her five questions. Answer them all as a healer would, and she's promoted.

@@ ^
**Sister Marisol's sprite**: a villager palette (`VPAL`) with a black veil, white wimple, dark habit, a gold cross and black shoes, and a 12-pixel letter map.

@@ CHAPEL_DAY
**The chapel by day.** Two people: Sister Marisol at the altar and a fisherman lighting a candle. What Marisol says depends on Ilse: if she's already promoted, the Sister notices "a light about you"; if she's ready (level 20 and knows `curaga`, Grand Mend), she suggests a night at the inn; otherwise she tells the old story of the Seraph who calls on healers.

@@ CHAPEL_VISION
**The chapel in the vision**: just the Seraph at the altar, drawn as a monster (`mon: 'seraph'`, the hand-drawn design from [[art/monsters/2490-hand-drawn-monsters-part-5.js]]) with a glow. Talking to her starts the trial.

@@ seraphTalk
**`seraphTalk()`: the trial.** `seraphBusy` stops it starting twice if the player taps again. `say2` wraps `showDialog` in a promise so the conversation can be written as a sequence of `await`s.

The Seraph explains the three duties of a High Cleric (mend, shelter, speak true), then asks the five questions in `SERAPH_TRIALS` ([[data/0760-seraph-trials.js]]) with `askChoice`. Each question has one right answer (`ok`). A wrong answer gets the Seraph's explanation for that choice (`why`) and a kind "not yet", and Ilse wakes without the promotion. Each right answer but the last gets a one-line affirmation.

After all five, the Seraph gives her blessing. `finally` makes sure `seraphBusy` is cleared even if something goes wrong.

@@ seraphWake
**`seraphWake(passed)`: morning.** The screen fades to warm white over 1.4 s. The vision ends, the party is put back in Coralhaven by the inn, time moves to morning, and everyone is fully healed. Passing promotes Ilse (and records the night); failing counts the attempt, saves, and shows her waking at the inn wondering if it was a dream.

`inCoralhaven()` is the town, its inn's ground floor and its guest rooms. When the inns became places you walk into, sleeping happened upstairs, which the check for the dream didn't count as Coralhaven, so the dream (and Ilse's promotion to High Cleric) could no longer happen. Fixed in v3.272.

@@ "const ir7 = innRest;"
**The call.** `innRest` is wrapped in the older hook style. After a normal rest, if the party was in Coralhaven, actually paid (gold went down), isn't split up (`solo`), is still in Coralhaven, and Ilse is ready (`whiteReady`), the vision begins.

@@ seraphCall
**`seraphCall()`**: Ilse dreams of bells under the sea; the screen fades to deep blue; time is set to 2 AM at night; the vision flag goes on; and Ilse wakes alone in the chapel. The game saves, so the vision survives closing the app.

@@ "'leaveCastle',"
During the vision the chapel doors won't open: leaving is blocked with a message drawing Ilse back to the altar.

@@ "layer('tickClock'"
And time stands still in the vision: this clock layer lets the clock tick (so anything else hooked on the tick still runs) but then puts the time back.
