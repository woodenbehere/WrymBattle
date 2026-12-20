---
title: The songwriter's piano, grown up
summary: A real song editor: undo and redo, copy and paste bars, 4 to 16 bars and AABA form, seven chord types, transpose, harmony and bass lines, accents, a mixer, live keys with recording, loop-a-bar, a metronome; plus song codes to share, sheet music, a gramophone, home music, busking for tips and the bard.
shots: songwriter inn_town map_farmhouse
---
Version 3.226 turned the simple piano of [[audio/2700-the-songwriter-s-piano.js]] into a full editor. Rather than hooking every function, it **replaces** several of the first version's functions outright (`pcCompose`, `pcDef`, `pcSync`, `pcDraw`, `pcGrid`, `pcOpen`, `pianoMenu`) by assigning new ones, and rebuilds the sheet's HTML. Everything about how songs are stored and played (the chord-chart format of [[music-engine|The music engine]]) stays the same; songs simply carry more parts.

A grown-up song adds to the first version's fields:

| Field | Holds |
|---|---|
| `h2` | a **harmony** part: its instrument (`i`, or `'none'`) and its notes (`mel`) |
| `bline` | a hand-written **bass line** (when bass is set to Custom) |
| `dpat` | custom **drums** (from the drum-lane file) |
| `acc` | **accents**, per part: `{ 'bar,slot': 1 }` |
| `vol`, `mute` | the **mixer**: a level and a mute per part (melody, harmony, backing, bass, drums) |
| `form` | `'straight'` or `'aaba'` |

@@ ^
**More chords.** `PC_Q2` adds Minor 7, Major 7, Diminished and Suspended to major, minor and seven, with `PC_CHT` giving their notes (the same table the music engine uses). `pcSplit('F#m7')` returns the root's index and the quality, accepting either spelling of each black key; `pcT2` gives a chord's pitch classes.

@@ "const PC_TR = {"
**The three editable parts** (`PC_TR`): melody and harmony from C4 to C6, bass from C2 to C4, each with the instrument it plays on. "Custom (your edits)" is added to the bass choices. `PC_MIX` lists the mixer's channels.

`pcMidi` parses a note name like the engine's `midi`; `pcBlank(n)` makes `n` empty bars.

@@ pcFix
**`pcFix(sg)`** brings a song saved by the first version up to date, filling in every new field with a default (no harmony, no accents, all channels at full volume, straight form) and composing a melody if it has none. It's called on every song loaded, so old saves keep working. `pcNewSong()` is a fresh song, fixed.

@@ "pcCompose = function (sg)"
**The tune-writer**, rewritten to understand every chord type: the same rules as before (chord tones on strong beats, scale steps between, two alternating rhythms, home at the end; see the first version's page), but using `pcSplit` and `pcT2` so minor sevenths, diminished and suspended chords give the right chord tones, and keeping notes between D4 and A5. It's almost a copy of the original (listed under Optimizations & corrections).

@@ pcBassOf
**`pcBassOf(sg)`: the bass written out.** For each bar, writes the notes each bass style would play (long, walking, oom-pah, boogie, tiptoe, driving) as an editable eight-slot bar, exactly matching what the music engine plays for that style. When you first edit the bass, this becomes your starting point.

@@ "const pcArr ="
`pcArr(sg, part)` returns a part's bars: the melody (composing one if needed), the harmony (empty bars if none yet), or the bass (your line if custom, otherwise the style written out).

@@ "const pcOrder ="
**`pcOrder(sg, o)`: the order bars play in.** Normally 1, 2, 3, …. With **AABA form** (and an even number of bars, at least 4), the first half (A) plays, plays again, then the second half (B), then A once more: the shape of countless popular songs, from four or eight written bars. When looping a bar, only that bar plays.

`pcTok` turns one bar back into the engine's text format, adding `!` to accented notes.

@@ "pcDef = function (sg, o)"
**`pcDef(sg, o)`: a song for the engine.** Bars are laid out in play order. The harmony becomes an extra track at 75% volume; a custom bass becomes a written bass track (and the engine's own bass pattern is turned off). The drums become a drum pattern of their own (`pcd_` plus the song's id), bar by bar; with the **metronome** on, a click is added on every beat, louder on beat one. The mixer's levels (or zero for muted parts) go into `vol`.

@@ "pcOv.innerHTML = `<style>"
**The new sheet**: a fresh layout for the panel: name, play, undo and redo; chords with a bigger picker (copy, paste, duplicate); length (4, 8, 12 or 16 bars), form, key, transpose; the band including a harmony instrument; the mixer; the parts grid with a tab for each part; a two-octave keyboard; the songbook, song codes and sheet music.

@@ "Object.assign(PC, { tr: 'mel'"
**Undo and redo.** `PC` gains the part being edited (`tr`), undo and redo stacks, a snapshot of the song, a clipboard for bars, the looped bar, and metronome and record switches.

**`pcSync(o)`**, after every change: if the song differs from the last snapshot, the snapshot goes on the undo stack (at most 80 steps) and the redo stack is cleared, the usual undo rules. Then, if playing, the song is re-registered so you hear the change. (`nosnap` skips the undo step for changes like pressing play.)

`pcFresh()` starts a fresh undo history (after loading a song). `pcKeyName()` names the key from the first chord, like "Key of A minor".

@@ "pcDraw = function ()"
**`pcDraw()`** fills in the new sheet: every control from the song; undo and redo enabled only when there's something to undo; the loop and metronome buttons; the chord buttons (selected and looped bars marked); the chord picker with all seven qualities; the mixer sliders; the play button (showing "1 · 2 · 3 · 4" during the count-in); the part tabs and a tip for the chosen part; the record button; the songbook, each song with its length and buttons to load, set as home music, copy its code or tear it out; and the sheet music you own, each with "Start from this".

@@ "const PCD = ["
**The parts grid.** The chosen part's piano roll on top (25 rows, two octaves), the six drum lanes beneath (as in [[audio/2710-the-drum-track-shows-under-the-melody-an.js]]).

@@ "pcGrid = function (beat)"
**`pcGrid(beat)`** draws it: the keyboard down the side, chord-tone rows tinted in each bar, the looped bar tinted green, bar and beat lines. Each part has its own colours (gold melody, blue harmony, orange bass).

@@ "ghost of the melody behind the other parts"
While editing the harmony, the melody is drawn faintly behind it, so you can write a line that fits around it. Then the part's notes (accented ones brighter), the drum hits, and the playing position.

@@ pcPut
**`pcPut(part, s, m)`: tapping a note** at slot `s`, pitch `m`, on any part. Editing the bass for the first time writes out the current style's bass line and switches the bass to custom. Then, as in the first version: tap a note's start once to **accent** it (it plays louder) and again to remove it; tap inside a held note to cut it there; tap the square after a note to hold it; anywhere else places a note. Each new note or accent plays so you hear it.

@@ pcKeys
**Live keys**: a two-octave keyboard for the chosen part, drawn on a canvas: white keys with each C labelled, then black keys drawn over the gaps between the right pairs of white keys. The key just played lights up gold for 160 ms.

@@ "$('pcKeys').addEventListener('pointerdown'"
**Playing the keys.** A tap finds the white key under the finger; in the top 60% (where black keys are), a tap near the right or left edge of a white key plays the black key there instead. The note plays on the part's instrument.

**Recording**: while the song plays with Record on, the note is also written into the part at the slot the music is on now (`SND.pos()` gives the beat; × 2 for eighth-note slots, wrapped to the song's length and mapped through the play order, so recording works in AABA form or while looping a bar). The song is re-registered only when the loop comes round (`PC.dirty`), so the music doesn't restart under your fingers.

@@ "const pcEdit ="
**Controls.** `pcEdit(f)` wraps a control's action so it's followed by `pcSync` and `pcDraw`: every edit goes into the undo history and is heard.

**Play**: stops if playing. With the metronome on, it counts in: four clicks a beat apart, then playback starts just before the next downbeat. **Undo** and **redo** swap the song with a saved snapshot.

@@ pcTranspose
**Transpose** moves every chord's root and every note of every part up or down a semitone, folding any note that would leave its part's range back by an octave.

@@ pcSetLen
**Length**: growing a song repeats its existing bars to fill the new ones (so a 4-bar song grown to 8 plays the 4 bars twice, ready to change); shrinking drops bars from the end and any accents in them. **Form** switches between straight and AABA.

@@ "$('pcCh').onclick"
Selecting a chord bar while looping moves the loop to that bar. The picker sets the root and quality and plays the new chord on the harp.

@@ "const pcBarOf ="
**Copy, paste and duplicate bars.** `pcBarOf` copies everything in a bar (its chord, the notes of all three parts, its drums and its accents) as a deep copy; `pcBarTo` writes such a copy into another bar. Copy puts the selected bar on the clipboard; paste writes it over the selected bar; duplicate copies the selected bar into the next one.

@@ "$('pcAutoH').onclick"
**Auto-harmony** writes a harmony line from the melody: each note gets the note **two scale steps above it** in the song's key (a third above, the most common harmony), or a sixth below if that would go off the top of the grid. Notes outside the scale just move up four semitones. If no harmony instrument was chosen, flute (or strings, if the melody is already flute) is picked.

@@ pcEncode
**Song codes.** `pcEncode(sg)` turns a song into text you can paste into a message: `DDSONG1:` followed by the song as JSON, encoded in Base64 (`btoa`). `unescape(encodeURIComponent(…))` makes non-English characters in the name survive Base64.

@@ pcDecode
**`pcDecode(t)`** reads a code back, defensively: it finds the code anywhere in the text (ignoring spaces and line breaks), decodes it, and checks it's a sensible song: 1 to 16 bars, every chord recognisable. The song gets a new id, a tempo between 60 and 180, a name of at most 28 letters and a known instrument, and is brought up to date with `pcFix`. Anything wrong returns `null`, and the player is told the code doesn't look right.

The Copy button copies a code (falling back to the older `execCommand` where the clipboard API isn't allowed); Load plays a pasted song straight away.

@@ pcSheets
**Sheet music.** You start with the sheet music for two of the game's songs (the town and homestead themes) and can collect the rest. **`pcFromSheet(k)`** turns one of the game's own songs into a song you can edit: its chords (padded to 4, 8, 12 or 16 bars and simplified to the chord types the piano knows), its melody converted slot by slot into note numbers folded into the grid's range (bends and accents dropped), and its instrument, backing, bass, drums and swing where the piano offers them. It's named "(my take)".

**`pcGiveSheet()`** gives you a random sheet you don't have yet, if any are left.

@@ "pcOpen = function ()"
**Opening the piano** now also resets the record switch, count-in and undo history. Its animation loop lights up the playing bar through the play order, and applies recorded notes each time the music loops back to the start.

@@ "'pcClose',"
Closing the piano applies any recorded notes still waiting and stops recording.

@@ "FURN.gramophone = {"
**A gramophone** for the farmhouse, 2,500 gold from the catalogue: its furniture entry, its pixel sprite (a brass horn on a wooden case), and its isometric drawing (`FURN_ISO`, a box, a turntable, a column and the brass horn).

@@ gramoMenu
**`gramoMenu()`**: wind it up and choose a song from your songbook, or lift the needle.

@@ "const gramoHere ="
**Music at home.** `gramoHere()` checks the gramophone is actually placed in the farmhouse. Then `sndPick` plays: the gramophone's record in the farmhouse; otherwise, on the farm or in the farmhouse, your chosen **home song** (set from the songbook) in place of the usual homestead, night, town or overworld music, but not in place of anything special like battle music.

@@ buskScore
**Busking.** **`buskScore(sg)`** rates a song out of about 16, rewarding a melody that's neither too sparse nor too busy (between a quarter and three quarters of the slots), several different chords, drums, bass and backing, a harmony part, accents, a comfortable tempo, at least 8 bars, AABA form, and fancier chords.

@@ busk
**`busk()`**: play one of your songs at an inn's piano, once a day per inn. Tips are about 15 + 9 × the score (plus a random 0–4 on the score and 0–20 on the tips), 30% more in Highmere and Coralhaven. The crowd's reaction depends on the score, from a dog howling along to "ENCORE!". A good performance sometimes earns a new page of sheet music. The song keeps playing in the inn, and the night is written to the journal's game log.

@@ "pianoMenu = function (where)"
The piano menu gains **Play for tips** at inns.

@@ bardPatch
**The bard sells sheet music**, 60 gold a page, alongside his usual chat. Every inn's bard is patched, whether built by `innNpcs` or listed directly in the map.

@@ "for (const s of pcSongs()) pcFix(s);"
Finally, every saved song is brought up to date and registered with the music engine.
