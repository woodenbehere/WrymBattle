---
title: The songwriter's piano
summary: Write your own songs: pick chords, the band and the tempo, let the game compose a tune or write the melody on a note grid, and keep up to ten songs in a songbook that pianists and the band can play.
shots: songwriter inn_town
---
Version 3.225 added a piano you can write songs on: at the inn when the pianist is off duty, and at home once you own one. A song is the same kind of chord-chart song the game's own music uses (see [[music-engine|The music engine]]), so the full band plays it. [[audio/2720-the-songwriter-s-piano-grown-up.js]] later grew this into a much bigger editor; much of this file is still used under it.

A song you write is stored in `S.flags.songs` as:

```js
{ id, name, bpm, lead, harm, bass, drums, swing, chords: ['C', 'Am', 'F', 'G', …], mel: [[…8 slots…], …] }
```

where each melody slot is a MIDI note number, `-1` (hold the note before) or `null` (silence).

@@ ^
**The menus' choices**: twelve lead instruments (with friendlier names: `pluck` is "Lute", `pulse` "Chiptune"), the backing styles, bass patterns and drum patterns from the music engine, the twelve chord roots, and three chord qualities (major, minor, seven). The melody grid runs from C4 (60) to C6 (84), and the songbook holds ten songs.

@@ "const pcSongs ="
`pcSongs()` returns the songbook, creating it if needed. `pcNew()` makes a fresh song: "Untitled Tune", 100 bpm, piano over an arpeggio with oom-pah bass and light drums, and the most famous chord loop there is: C, Am, F, G, twice. Its id is the current time in base 36, which is unique enough for one player.

`pcRoot` finds a chord's root (accepting either spelling of each black key), and `pcTones` the pitch classes of its notes (root, third, fifth, and a flat seventh for a seven chord). `pcName(60)` is `'C4'`.

@@ pcCompose
**`pcCompose(sg)`: the tune-writer.** Writes a melody that fits the chords, with simple rules a person might use:

- The **key** is the first chord's: major or natural minor, as a list of the seven pitch classes in the scale.
- `near(m, set)` finds the note in the grid's range closest to `m` whose pitch class is in `set`.
- `RH` is six **rhythm patterns** for a bar (1 = a note starts in that slot). Two are picked, `A` and `B`, and the bars alternate between them, so the tune has a repeating shape. Each note in a pattern is kept 88% of the time, for variety.

@@ pcCompose / return sg.chords.map
For each bar and each slot:

- No note starting here: most of the time (82%) the previous note is held (`-1`), otherwise it's a breath (silence).
- On a **strong beat** (slots 0 and 4, the first and third beats), the note is the **chord tone** nearest to where the tune was, nudged up or down by up to three semitones at random. Landing on chord tones on the strong beats is what makes a melody sound like it belongs with its chords.
- Between strong beats, the tune **steps**: up or down one or two (sometimes three) semitones, then nudged to the nearest note in the scale.
- On the last bar's third beat, it lands on the key's home note.
- Notes are kept inside the grid, and pulled toward the middle of it (an octave down from very high, an octave up from low).

The last bar ends with the home note held and a rest, so the tune sounds finished. The first bar always starts with a note.

@@ pcDef
**`pcDef(sg)`** turns a written song into the music engine's format, composing a melody first if it hasn't got one: the melody slots become note names, `-` and `.`. `pcKey` names it `my_` plus its id, and `pcRegister()` gives every song in the songbook to `SND.define`, so the engine can play them.

@@ "const pcOv = document.createElement('div');"
**The sheet** is an HTML panel built once, with its own small stylesheet: the song's name and a play button; eight chord buttons, one per bar, and a picker (root and quality) that opens under the one you tap; "the band" (a tempo slider and choices for melody instrument, backing, bass, drums and straight or swing feel); buttons to compose a new tune or edit the melody; the melody grid; and the songbook.

@@ "const PC = { sg: null"
`PC` is the open piano's state: the song being edited, whether the melody grid is showing, which bar's chord is selected, whether it's playing, a revision counter and the animation frame.

`pcOpts` fills a `<select>` with options. **`pcSync()`** is called after every change: if the song is playing, it registers the changed song under a new key (`pc_prev` plus the revision), and the music loop switches to it, so you hear changes straight away.

@@ pcDraw
**`pcDraw()`** fills the sheet from the song: name, tempo, the band's choices, the chord buttons (the selected one highlighted, with its root and quality picker open), the play button, the songbook list with Load and Tear-out buttons and a count of songs, and the grid.

@@ pcGrid
**`pcGrid(beat)`: the melody grid**, drawn on a canvas: one column per eighth-note slot (16 pixels), one row per semitone from C6 at the top to C4 at the bottom (12 pixels).

- A little **piano keyboard** down the left edge, black keys shorter, with each C labelled.
- Rows for black keys are slightly darker, like a piano roll.
- In each bar, the rows of that chord's notes are faintly tinted gold: a guide to which notes fit. Bars are separated by a line and labelled with their chord; beats by fainter lines.
- **Notes**: each note start is a bright gold block with a lighter left edge; held slots continue it in a darker gold, so a held note reads as one long bar.
- While playing, the current slot is highlighted in green.

@@ pcCell
**`pcCell(s, m)`: tapping the grid** at slot `s`, pitch `m`. `pitchAt(i)` finds the note sounding at a slot (walking back over held slots). Then:

- tap a note's **start**: remove it and its held tail;
- tap **inside a held note** at its pitch: cut it off there;
- tap the square **right after** a note, at the same pitch: hold it one slot longer;
- anywhere else: place a new note (cutting off a held note that was running into the next slot).

Each placement plays the note so you hear it. Then the song is re-synced and the grid redrawn.

@@ "/* v3.225.1: only a clean tap places a note; a drag scrolls */"
**Tap or scroll?** The grid scrolls sideways, and a finger dragging to scroll shouldn't place notes. So a tap only counts if the finger moved less than 6 pixels and lifted within 0.6 s; then a custom `pctap` event is sent. The handler turns the screen position into a grid slot and pitch (scaling from the canvas's on-screen size to its real size). Tapping the keyboard on the left just plays that note.

@@ "$('pcCh').onclick"
**The chord buttons** select a bar (tap again to deselect). The picker changes the selected bar's root or quality, plays the new chord on the harp so you hear it, and re-syncs. "Done" closes the picker.

The band's selects change the song (choosing a new melody instrument plays a C on it), as does the swing setting.

@@ pcOpen
**`pcOpen()`** opens the sheet with the current song (or a new one) and starts an animation loop that, while your song is playing, asks `SND.pos()` which beat it's on, highlights that slot on the grid and lights up the bar's chord button.

`pcClose()` stops playback and closes it.

@@ "layer('tickClock', 'any@15382'"
**While the piano is open**, the world clock stops, and `sndPick` plays your song if you pressed play (and nothing otherwise).

@@ pianoMenu
**Finding a piano.** `pianoMenu(where)` offers to write a song or play one from your songbook. Playing one makes it the requested song for this place (marked `mine`), and Vesh (the thief, `thief()`) sits down and plays it to the room.

The inn's piano tile opens this menu when the pianist isn't playing (outside the evening). At home, any furniture that's a piano does the same.

@@ "'sndPick',"
**Your song keeps playing** wherever you started it, until you leave that map (or Vesh goes out alone).

@@ "'pianoRequest',"
**The pianist knows your songs too.** With songs in your songbook, the inn pianist asks "the usual tunes, or one of yours?", and will play one of yours from your sheet music, with a compliment.

@@ "pcRegister();"
Your songs are registered with the music engine at start-up, and again 1.5 s later, once the saved game has loaded.
