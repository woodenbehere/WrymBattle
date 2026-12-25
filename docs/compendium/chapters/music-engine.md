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

```try
id: music-write-a-tune
title: Write a tune for the game's band
kind: music
show: SND.CHT, SND.CH
ideas: Change `chords` to `'Am F C G'` for a sadder tune | Swap `lead: 'flute'` for `'brass'` or `'harp'` | Change `bpm` to 160 | Set `harm: ['pad']` for held chords, or `['stab']` for short ones | Add `m7` to a chord name: `'Dm7 G7 CM7 C'`
---
// A new song in the same shape as the game's own (SONGS in the same file).
SONGS.mine = {
  bpm: 112,
  lead: 'flute',
  harm: ['arp'],
  bass: 'walk',
  drums: 'light',
  chords: 'C G Am F',
  mel: [
    'E5 - D5 C5 D5 - G4 -',
    'B4 - - A4 B4 - D5 -',
    'C5 - B4 A4 E5 - - -',
    'F5 - E5 D5 C5 - . .',
  ],
};
const song = build('mine'); // the game's own builder: chart and melody in, a list of notes out
notes(song.ev, song.spb);

// Record the game's instruments playing it, so Play can play it back.
const B = makeBus(soundDesk());
for (const e of song.ev) playEv(B, e, 0.1 + e.b * song.spb, song.spb, B.music, B.echoIn);
print(`${song.ev.length} notes, ${song.len} beats, ${Math.round(song.len * song.spb)} seconds`);
```

## Building: from chart to notes

`build(name)` turns a song into a flat list of **events**, each `{ b, i, m, d, v }`: the beat it starts on, the instrument, the MIDI note, the length in beats, and the volume. For each bar:

1. The chord is parsed into its root and its tones.
2. Accompaniment patterns add their notes (banjo rolls, guitar chops, pads, arpeggios, stabs).
3. The melody string is read slot by slot; `-` extends the current note.
4. Extra written tracks are read the same way.
5. The bass pattern adds its notes from the chord's root, an octave or two down.
6. The drum pattern adds its hits.

Then string pads are re-voiced so every chord tone sits between G3 and F♯4 (so chords don't jump around the keyboard), per-part volumes and swing are applied, and the events are sorted by time. The result is cached in `BUILT`, so a song is only built once.

```try
id: build-a-song
title: The game's own songs, built note by note
kind: music
show: SND.build
inputs: Title = 'title' | Overworld = 'overworld' | Chess = 'chess' | Pond fishing = 'fishpond' | Sea fishing = 'fishsea' | Town = 'town' | Battle = 'battle' | Sneaking = 'sneak' | Victory = 'victory'
time: 6
ideas: In `build`, change the arpeggio so it only goes up | Make every bass note an octave higher: `r2 = 48 + c.r` | Play twice as fast: `spb: 30 / S0.bpm`
---
const s = build(input);
const bars = Math.min(8, s.len / 4), ev = s.ev.filter(e => e.b < bars * 4);
notes(ev, s.spb, { caption: `${input}: the first ${bars} bars at ${SONGS[input].bpm} bpm` });
const B = makeBus(soundDesk());
for (const e of ev) playEv(B, e, 0.1 + e.b * s.spb, s.spb, B.music, B.echoIn);
table(Object.entries(ev.reduce((n, e) => ((n[e.i] = (n[e.i] || 0) + 1), n), {})), ['Instrument', 'Notes']);
```

```try
id: drum-patterns
title: Drum patterns on sixteen steps
kind: music
show: SND.DRUMS
inputs: Light = 'light' | Brush = 'brush' | Shuffle = 'shuffle' | March = 'march' | Battle = 'battle' | Heartbeat = 'heart' | Sneak = 'sneak' | Chess clock = 'clock' | Sea swell = 'swell'
ideas: Add a snare on every off-beat in `light`: `[2, 0.3], [6, 0.3], [10, 0.3], [14, 0.3]` | Make a pattern of your own and add it to the inputs by name | Change a step's second number (its accent) from 0.6 to 1
---
SONGS.beat = { bpm: 110, lead: 'flute', harm: [], bass: 'long', drums: input, chords: 'C C F G', mel: ['. . . . . . . .'] };
const s = build('beat');
notes(s.ev, s.spb, { caption: 'Four bars of "' + input + '" (each bar is 16 steps)' });
const B = makeBus(soundDesk());
for (const e of s.ev) playEv(B, e, 0.1 + e.b * s.spb, s.spb, B.music, B.echoIn);
```

## Playing: schedule a little ahead

Playing is done in small steps so it never depends on JavaScript being on time:

- Every **60 ms**, a timer decides which song *should* be playing (`want`, or a short **jingle** that temporarily overrides it), switches if needed, and calls `pump()`.
- `pump()` looks at the next events and schedules every one that starts within the next **0.25 s**, at its exact time on the audio clock. When it reaches the end of the list it starts again from the top with the loop count increased, so songs loop seamlessly.
- **Switching songs** fades the old song's gain down over about a quarter second (and disconnects it 1.5 s later) while the new one fades in: a cross-fade.

```try
id: swing
title: Swing: pushing the off-beats late
kind: music
pull: SND.build, SND.makeBus, SND.playEv
inputs: Straight = false | Swung = true
ideas: Raise the tempo to 140 | Write a melody with more eighth notes | Compare the piano roll of the two inputs
---
SONGS.walk = { bpm: 120, lead: 'flute', harm: ['stab'], bass: 'walk', drums: 'shuffle', swing: input, chords: 'C A7 Dm G7', mel: ['E5 D5 C5 D5 E5 E5 E5 -', 'E5 D5 C#5 D5 E5 G5 A5 -', 'F5 E5 D5 E5 F5 F5 F5 -', 'G5 F5 E5 D5 C5 - . .'] };
const s = build('walk');
notes(s.ev, s.spb, { caption: input ? 'Swung: each off-beat eighth starts two thirds of the way through the beat' : 'Straight: off-beats exactly half way' });
const B = makeBus(soundDesk());
for (const e of s.ev) playEv(B, e, 0.1 + e.b * s.spb, s.spb, B.music, B.echoIn);
```

## Choosing the song

Every 400 ms, `sndPick()` decides what fits: the title theme on the title screen; a sneaking tune while Vesh is alone at night; a boss theme against a dragon, a boss or a big monster, otherwise one of several battle themes; the airship theme when flying; overworld or night music on the map; a tune for the pond and one for the sea while fishing; a tune for the chessboard; the homestead theme on the farm; dungeon music in dungeons; the town theme elsewhere. Many later features hook `sndPick` to choose their own music: poker night plays the campfire tune, a gramophone plays the songs you wrote.

Victory, defeat and the camp scene play as **jingles**: `SND.jingle('victory', 5200)` plays the victory fanfare for 5.2 seconds, then the music goes back to whatever fits.

## The mix

Everything goes through one **bus** made by `makeBus`:

- Music and sound effects each have their own gain (the two volume sliders in Options › Sound). The slider value is **squared** before use, because loudness is heard roughly logarithmically: squaring makes the slider feel even from quiet to loud.
- An **SNES-style echo**: a 240 ms delay feeding back into itself at 34%, through a low-pass filter so each repeat is duller than the last, like the echo hardware of 16-bit consoles. Music sends a good share into it; effects a little.
- A master gain and a **compressor** at the end keep the total from clipping when lots of sounds play at once.

## Effects

Sound effects (`FX`) are short recipes made from two helpers: `tone(type, f0, f1, dur, vol, when, echo)` (a tone that sweeps from `f0` to `f1`) and `noise(dur, filter, f0, f1, vol)` (filtered noise with a sweeping filter). A menu tick is one 35 ms pulse blip at 1320 Hz; "confirm" is two rising blips; "back" is two falling ones; buying is a two-note coin chime with echo; a hit is a burst of low-passed noise with a dropping square tone. `SND.fx(name)` plays one, but ignores the same effect again within 45 ms so a burst of hits doesn't become a roar.

## The songwriter

!shot songwriter | The songwriter's piano: a song you write is turned into the same chord chart and melody strings as the game's own, then built and played by the same engine

The same engine plays songs you write at a piano: `SND.define(key, song)` adds a song in exactly the format above, and `SND.defDrums` adds a drum pattern. See the songwriter's piano files in this part.
