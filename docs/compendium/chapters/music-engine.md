---
title: The music engine
summary: Songs are written as chord charts and melody strings; a builder turns them into a list of notes with harmony, bass and drums; a scheduler plays them, loops them and cross-fades between them.
shots: songwriter
---
All the game's music comes from one object, **`SND`**, built in [[audio/1830-16-bit-music-and-sound-effects.js]]. Read [[audio-basics|Sound from nothing]] first for the building blocks.

## A song is a chord chart and a melody

Here is the start of the overworld theme:

```js
overworld: {
  bpm: 116,
  lead: 'flute',
  harm: ['arp'],
  bass: 'walk',
  drums: 'light',
  chords: 'G D Em C G D C D Em C G D C D G G',
  mel: [
    'D5 - B4 G4 A4 B4 D5 -',
    'A4 - - F#4 A4 - D5 -',
    …
  ],
},
```

- `bpm`: beats per minute. Bars have four beats.
- `chords`: one chord per bar. `G` is G major, `Em` E minor; `7`, `m7`, `M7`, `dim` and `sus` are understood too (`CHT` lists the notes in each).
- `mel`: one string per bar, **eight slots** a bar (eighth notes). A note name plays a note, `-` holds the previous note for another slot, and `.` is a rest. `!` after a note accents it; `^` and `~` bend it (the guitar uses these).
- `lead`: the instrument that plays the melody.
- `harm`: how the chords are accompanied: `pad` (held string chords), `arp` (a harp arpeggio: root, third, fifth, third, up and down), `stab` (short pulse-wave chords on beats 2 and 4), `chop` (rhythm guitar on the off-beats), `roll` (a banjo forward roll).
- `bass`: a bass pattern from the chord's root: `long` (one long note), `walk` (root, fifth, octave, fifth), `oom` (oom-pah: root and fifth), `boogie`, `tiptoe` (sneaking), `drive` (eighth-note octaves).
- `drums`: a drum pattern from `DRUMS`: hits on sixteenth-note steps 0–15 for kick, snare, hats, toms, crash or timpani.

So a whole song's accompaniment comes from a dozen chord names. Only the melody is written note by note. Some songs add `tracks`: extra written parts such as a harmony line or a hand-written bass. Others set `swing` (off-beat eighths are pushed late, to two thirds of the beat, for a shuffle feel) or `vol` (the balance of lead, harmony, bass and drums).

## Building: from chart to notes

`build(name)` turns a song into a flat list of **events**, each `{ b, i, m, d, v }`: the beat it starts on, the instrument, the MIDI note, the length in beats, and the volume. For each bar:

1. The chord is parsed into its root and its tones.
2. Accompaniment patterns add their notes (banjo rolls, guitar chops, pads, arpeggios, stabs).
3. The melody string is read slot by slot; `-` extends the current note.
4. Extra written tracks are read the same way.
5. The bass pattern adds its notes from the chord's root, an octave or two down.
6. The drum pattern adds its hits.

Then string pads are re-voiced so every chord tone sits between G3 and F♯4 (so chords don't jump around the keyboard), per-part volumes and swing are applied, and the events are sorted by time. The result is cached in `BUILT`, so a song is only built once.

## Playing: schedule a little ahead

Playing is done in small steps so it never depends on JavaScript being on time:

- Every **60 ms**, a timer decides which song *should* be playing (`want`, or a short **jingle** that temporarily overrides it), switches if needed, and calls `pump()`.
- `pump()` looks at the next events and schedules every one that starts within the next **0.25 s**, at its exact time on the audio clock. When it reaches the end of the list it starts again from the top with the loop count increased, so songs loop seamlessly.
- **Switching songs** fades the old song's gain down over about a quarter second (and disconnects it 1.5 s later) while the new one fades in: a cross-fade.

## Choosing the song

Every 400 ms, `sndPick()` decides what fits: the title theme on the title screen; a sneaking tune while Vesh is alone at night; a boss theme against a dragon, a boss or a big monster, otherwise one of several battle themes; the airship theme when flying; overworld or night music on the map; the homestead theme on the farm; dungeon music in dungeons; the town theme elsewhere. Many later features hook `sndPick` to choose their own music: poker night plays the campfire tune, a gramophone plays the songs you wrote.

Victory, defeat and the camp scene play as **jingles**: `SND.jingle('victory', 5200)` plays the victory fanfare for 5.2 seconds, then the music goes back to whatever fits.

## The mix

Everything goes through one **bus** made by `makeBus`:

- Music and sound effects each have their own gain (the two volume sliders in Options › Sound). The slider value is **squared** before use, because loudness is heard roughly logarithmically: squaring makes the slider feel even from quiet to loud.
- An **SNES-style echo**: a 240 ms delay feeding back into itself at 34%, through a low-pass filter so each repeat is duller than the last, like the echo hardware of 16-bit consoles. Music sends a good share into it; effects a little.
- A master gain and a **compressor** at the end keep the total from clipping when lots of sounds play at once.

## Effects

Sound effects (`FX`) are short recipes made from two helpers: `tone(type, f0, f1, dur, vol, when, echo)` (a tone that sweeps from `f0` to `f1`) and `noise(dur, filter, f0, f1, vol)` (filtered noise with a sweeping filter). A menu tick is one 35 ms pulse blip at 1320 Hz; "confirm" is two rising blips; "back" is two falling ones; buying is a two-note coin chime with echo; a hit is a burst of low-passed noise with a dropping square tone. `SND.fx(name)` plays one, but ignores the same effect again within 45 ms so a burst of hits doesn't become a roar.

## The songwriter

The same engine plays songs you write at a piano: `SND.define(key, song)` adds a song in exactly the format above, and `SND.defDrums` adds a drum pattern. See the songwriter's piano files in this part.
