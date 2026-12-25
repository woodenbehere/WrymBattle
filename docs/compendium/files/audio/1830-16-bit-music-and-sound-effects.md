---
title: 16-bit music and sound effects
summary: SND, the game's whole sound system: the mixing desk with its echo, twenty synthesised instruments, the songbook, the song builder, the scheduler, the sound effects, choosing the right song, and hooks that make the game audible.
shots: songwriter
---
This one file is the game's sound chip. Everything is synthesised with Web Audio: instruments made of oscillators and filters, an echo like a Super Nintendo's, a sequencer that plays songs written as chord charts and melodies, and short effects for menus, hits, spells and chests. Read [[audio-basics|Sound from nothing]] and [[music-engine|The music engine]] first: this page walks through the code.

Everything inside `SND` is private to it (it's built by a function that runs once and returns only what the rest of the game needs), so the anchors below are inside that function.

@@ SND
**Options.** `O` holds the music and effects volumes (0–100) and mute, saved in `localStorage` under `sndOpts` and loaded at once, so your settings survive restarts.

`ctx` (the audio context) and `bus` (the mixing desk) stay `null` until the first tap: browsers don't allow sound before the player interacts.

`mtof` turns a MIDI note number into a frequency (A4 = 69 = 440 Hz; each 12 notes doubles it). `midi('F#5')` parses a note name: letter, an optional sharp or flat, and the octave.

@@ "function makeBus(c)"
**`makeBus(c)`: the mixing desk.** Built once per audio context (and again for offline rendering).

- A **compressor** at the very end (threshold −10 dB, ratio 4:1, fast attack) acts as a limiter, so many sounds at once never clip.
- A **master** gain into it, and separate **music** and **sfx** gains into the master: the two volume sliders.
- **The echo**: `echoIn` → a 240 ms **delay** → a 2400 Hz **low-pass** filter → back into the delay at 34% (`fb`, the feedback), and out to the music at 32% (`wet`). Each repeat is quieter and duller than the last: the classic SNES echo. Effects can send a little into it (`sfxEcho`, 18%).
- **Noise**: one second of random values, shared by every drum and hiss.
- **Pulse waves**: `pw(duty, level)` builds a custom wave from its first 31 harmonics, each `2 / (kπ) × sin(kπ × duty)` strong: the formula for a pulse wave. They go in the **cosine** list (`re`), which lines them up into a flat-topped pulse (until v3.267 they were in the sine list, which gave a pair of spikes with the same harmonics). The browser's habit of rescaling every wave to its own peak is turned off (`disableNormalization`), and `level` sets the loudness. 25% and 12.5% pulses give the thin, nasal sound of 8-bit consoles.

@@ "function applyVol()"
**`applyVol()`** sets the music and effects levels from the sliders. Each is **squared** (50% becomes 25%) because hearing is roughly logarithmic, so a squared slider feels even. Music is scaled down a further 40% so it sits under the effects. `setTargetAtTime` glides to the new level over ~50 ms, so moving a slider doesn't click.

@@ "function env(g, t, a, peak, d, sus, rel, end)"
**Instrument helpers.**

- `env(g, …)`: an ADSR envelope on gain node `g`: from silence, a straight ramp up to `peak` over the attack `a`, a glide down toward `peak × sus` (decay time `d`), and at `end` a glide to silence (release `rel`).
- `osc(B, type, f, t, end, dest, detune)`: start an oscillator of a type (including the two pulse waves) at frequency `f`, from `t` to `end`, connected to `dest`, optionally detuned in cents.
- `vib(B, o, t, rate, depth, delay)`: vibrato. A slow oscillator (`rate` Hz) is connected, through a gain, to another oscillator's **frequency**, so it wobbles the pitch by up to `depth` Hz. The gain ramps up over `delay` seconds, so vibrato fades in on a held note like a real player's.

@@ "const INST = {"
**`INST`: the instruments.** Each is a function `(B, t, f, dur, v, out, send)`: play frequency `f` at time `t` for `dur` seconds at volume `v`, into `out` (the song's gain) and `send` (the echo).

**`flute`**: a sine plus a triangle an octave up, soft attack, through a 3200 Hz low-pass, both with vibrato (the upper one twice as deep). Notes ring 0.5 s past their end, under the release.

@@ "    brass(B, t, f, dur, v, out, send)"
**`brass`**: two sawtooths detuned −6 and +6 cents, so they beat against each other for a full, ensemble sound. The low-pass filter starts at 500 Hz, leaps to 2600 Hz in 60 ms, then settles at 1400 Hz: the bright "blat" at the start of a brass note. Notes longer than a quarter second get vibrato.

@@ "    guitar(B, t, f, dur, v, out, send, e)"
**`guitar`** (v3.150.3): an overdriven electric guitar. The **drive curve** is made once: 1024 points of `tanh(4.5x)`, which flattens the peaks of anything that passes through it, adding growl. Two sawtooths (±7 cents) and a sub-octave square feed the waveshaper, then a 120 Hz high-pass (removes mud), a 900 Hz mid boost and a 3200 Hz low-pass, which together imitate a guitar cabinet. A sharp attack and a quick settle; bends (`e.bend`) slide the pitch up a semitone or two.

@@ "    panflute(B, t, f, dur, v, out, send)"
**`panflute`** (v3.156.1): an airy sine with a breathy chiff (a burst of filtered noise) at the start of each note and a little scoop up into pitch.

@@ "    banjo(B, t, f, dur, v, out, send)"
**`banjo`**: a sawtooth and a quieter square that start 1.2% sharp and drop into pitch within 25 ms (the "twang"), with a 12 ms burst of high-passed noise for the pick. The volume spikes in 2 ms and falls away fast. Filters thin out the low end (260 Hz high-pass), add a nasal 2400 Hz boost, and darken the tone from 6500 to 2200 Hz as it rings: the banjo roll accompaniment.

@@ "    pulse(B, t, f, dur, v, out, send)"
**`pulse`**: a plain 25% pulse wave with a quick envelope, the chiptune voice, used for chord stabs; held notes get a little vibrato. **`pluck`**: a triangle and a quieter pulse with a 4 ms attack and a quick fade, through a filter that closes from 4000 to 900 Hz: a plucked string. **`click`**: a 50 ms square blip, 1500 Hz, or 2200 Hz when accented: a metronome-like tick.

@@ "    piano(B, t, f, dur, v, out, send)"
**`piano`**: a triangle wave, a sine an octave above at 35%, and a square wave for just the first 80 ms at 12% (the hammer). The volume jumps up in 4 ms, decays quickly to a third, and fades after the note ends. The low-pass filter starts at nine times the note's frequency and closes to three times it over a quarter second, so the tone darkens as it rings, like a piano string. Notes ring up to 1.2 s past their end (2.4 s at most).

@@ "    harp(B, t, f, dur, v, out, send)"
**`harp`**: a triangle with a sine an octave up, an instant attack and a long fade (about a third of a second to fall, ringing 1.2 s): the arpeggios. **`musicbox`**: three sines at the note, three times it and just over five times it (5.04, slightly out of tune with the true harmonic), which gives the metallic shimmer of a music-box tine; it rings for 1.8 s. **`accordion`**: two square waves detuned −8 and +9 cents through a 1900 Hz low-pass, with a 6 Hz tremolo: the reedy wobble of an accordion.

@@ "    strings(B, t, f, dur, v, out, send)"
**`strings`**: two sawtooths detuned −9 and +8 cents through a 1500 Hz low-pass with a slow attack, ringing a second past the note: pads for held chords. **`bass`**: a triangle with a quieter square for edge, through a 900 Hz low-pass.

@@ "    kick(B, t, _f, _d, v, out)"
**The drums.** **`kick`**: a sine dropping from 150 Hz to 42 Hz in 0.12 s and fading over 0.3 s (the boom), plus a 12 ms 1800 Hz square click (the beater). It ignores the note it's given.

@@ "    snare(B, t, _f, _d, v, out, send)"
**`snare`**: noise through a band-pass at 1800 Hz, fading over 0.16 s (the rattle of the wires), started at a random point in the noise buffer so no two hits sound identical; plus a short tone dropping from 220 to 140 Hz (the drum's body).

@@ "    tom(B, t, f, _d, v, out, send)"
**`tom`**: a pitched boom like the kick, starting 60% above the note given and dropping to it in 0.1 s, plus a short thud of low-passed noise, for fills. **`crash`**: noise above 4500 Hz fading over 1.4 s. **`hat`**: noise above 7000 Hz, gone in 50 ms. **`timp`**: a timpani at the chord's root, starting 5% sharp and settling in 80 ms, ringing nearly a second.

@@ "const CHT = {"
**Chords.** `CHT` lists the notes of each chord type, in semitones above the root: major (0, 4, 7), minor (0, 3, 7), the sevenths, diminished and suspended. `CH(s)` parses a chord name like `F#m7` into its root (0–11), whether it's minor, whether it has a seventh, and its tones.

@@ "const SONGS = {"
**`SONGS`: the songbook.** Each song is a chord chart and a melody (see [[music-engine|The music engine]] for the format). The songs: `title`, `overworld`, `night`, `town`, `homestead`, `dungeon`, `battle`, `boss`, `skyride` (the airship), `sneak` (Vesh's night work), `camp`, `fishpond` and `fishsea` (fishing at Willow Pond and at sea, v3.275), `chess` (v3.281), `victory`, four more battle themes (`bt_gale`, `bt_brass`, `bt_chip`, `bt_thunder`), four more victory fanfares (`vic_brass`, `vic_rip`, `vic_chip`, `vic_flute`) and `defeat`.

The title theme, for example, is a slow (84 bpm) brass melody over string pads, a long bass and timpani, in D major.

**The chess tune** (`chess`, A minor, 84 bpm, 32 bars) is written as a game. The flute is White and plays the first two bars; the plucked strings, an octave down, are Black and answer with the next two. In the second eight bars they play at once, then take turns again in C major, and come together for the last eight. Black's part is a `tracks` line that rests while White has the move.

**The two fishing tunes** show how much the accompaniment changes a mood. Both run at 92 bpm for 24 bars. `fishpond` is in D major, *swung*, with an oom-pah bass and brushes, and plucked strings answer when the pan flute rests: a lazy afternoon. `fishsea` is in D minor, and its melody groups each bar's eight eighths as 3 + 3 + 2, which rocks like a boat over held strings.

@@ "const DRUMS = {"
**`DRUMS`: drum patterns.** Each lists, for each drum, the sixteenth-note steps (0–15) it hits on, optionally with an accent (`[step, volume]`) or, for toms, a pitch. Battle patterns (v3.151.2) have a driving kick, a hard backbeat on 4 and 12, sixteenth hats with accents, a crash every four bars and tom fills; a pattern can also be a function of the bar number, so it can change every few bars. Simple ones: `light` (kick on 1 and 3, hats on the off-beats), `march`, `shuffle`, `heart` (a heartbeat kick), `timp`, `none`. `clock` (chess) is a soft tick on each beat, every other one quieter: tick, tock. `swell` (fishing at sea) is a soft cymbal every fourth bar, like a wave breaking, over a low rocking drum.

@@ "function build(name)"
**`build(name)`: from chart to notes.** Walks the chords bar by bar (`b0` is the bar's first beat; `r3` and `r2` are the chord's root in two octaves) and adds events `{ b, i, m, d, v }`:

- **Banjo roll** (`roll`): an eight-note forward roll of the chord's tones with the banjo's high G drone string (MIDI 67) every third note, all folded into one octave.
- **Guitar chops** (`chop`): root, third and flat seventh on the off-beats of 2 and 4.
- **The melody**: each bar's string is split into eight slots, half a beat each. `-` lengthens the current note; `.` rests; `!` accents (×1.45); `^`/`~` bends.
- **Extra written tracks** (v3.226), read the same way with their own instrument.
- **Harmony**: pads (held chord tones), arpeggios (harp: root, third, fifth, third, twice per bar, kept below C5), stabs (short pulse chords on beats 2 and 4).
- **Bass**, from the root two octaves down: long, walking, oom-pah, boogie, tiptoe or driving eighths.
- **Drums**: each hit becomes an event at its sixteenth (`st / 4` beats into the bar); timpani play the root.

@@ "/* pads: voice each chord tone"
**Finishing the song.** Pad notes are folded into the octave from G3 up, so chords stay in one place on the keyboard. If the song sets `vol`, each event's volume is scaled by its part (lead, harmony, second harmony, bass, drums). With `swing`, every note on an off-beat eighth moves from half to two thirds of the way through the beat and is shortened to match. Events are sorted by time, and the song's length (`len`, in beats) and seconds per beat (`spb`) returned.

@@ "const BUILT = {};"
`song(n)` builds a song once and caches it. `playEv` plays one event: the note's frequency, its instrument and its length in seconds; a failure is logged rather than stopping the music.

@@ "function startSong(name)"
**`startSong(name)`: switching songs.** The current song's gain glides to silence (about a quarter second) and is disconnected 1.5 s later, when it's surely finished. The new song gets its own gain that fades in, connected to the music bus and, at 55%, to the echo. `start` is when its first beat falls (just over 0.1 s from now); `idx` the next event to schedule; `loopN` how many times it has looped.

@@ "function pump()"
**`pump()`: the scheduler.** Schedules every event that starts within the next 0.25 s. An event's time is the song's start plus (loops × song length + its beat) × seconds per beat. Events already more than 50 ms late are skipped rather than played late. At the end of the list it loops (or stops, for a song that doesn't loop, like a fanfare). `guard` caps the work at 400 events per call, so a mistake can't freeze the page.

@@ "function tone(type, f0, f1, dur, vol, when, echo)"
**Effect helpers.** `tone` plays a tone that starts at `f0` and slides exponentially to `f1`, with a 5 ms attack and an exponential fade over `dur`, optionally into the echo. `noise` plays a burst of the shared noise through a filter that sweeps from `f0` to `f1`.

@@ "const FX_TAKE = {"
**`FX_TAKE`: a sound for each chess piece taken (v3.282).** Each is a small picture in sound:

- **Pawn:** two short triangle tones that drop, with a click of noise: wood on wood.
- **Knight:** four of those in a galloping rhythm, high and low hooves by turns, then six wobbling pulse tones for the whinny.
- **Bishop:** a bell. A bell's overtones aren't whole multiples of its note, so it rings at 1, 2, 2.4, 3 and 4.2 times 392 Hz, the higher ones dying away sooner.
- **Rook:** a low thump, a rush of low noise, and four stones landing one after another.
- **Queen:** eight glassy notes falling, then a thud.

Every frequency is multiplied by `k`: 1 for a piece you take, 0.72 (about a fourth lower) for one you lose.

@@ "const FX = {"
**`FX`: the sound effects**, each a short recipe of tones and noise: `tick` (menu), `confirm`, `back`, `buy`, `sell`, `hit`, `crit`, `miss`, `heal`, `boom`, `summon`, `encounter`, `chest`, `door`, `levelup`, `splash`, `bite`, `catch`, `cast`, `thunder`, `zap` and `transition`. The chess ones (v3.282) are `chTake`, `chCrown`, `chCheck`, `chMate` and `chStale`. Most of them take `at`, a delay in seconds, so that one move's sounds follow each other. Check uses a tritone, the most restless interval there is; the stalemate chord is a suspended one, which never settles into major or minor.

For example `confirm` is a 990 Hz pulse blip and then, 45 ms later, a 1480 Hz one: up a fifth, which sounds like "yes". `back` goes down instead. `hit` is a burst of low-passed noise sweeping down from 2400 Hz with a square tone dropping from 180 to 70 Hz. `crit` is the same, harder, with a high glint on top.

@@ "function fx(name, arg)"
**`fx(name, arg)`** plays an effect, unless sound is muted, effects are at zero, or the same effect played within the last 45 ms (70 ms for thunder): this stops a burst of hits from stacking into one loud roar.

@@ "function wake()"
**Waking up.** On the first tap, key or touch anywhere, the audio context and bus are created (or a suspended context resumed). The context is suspended whenever the app is hidden and resumed when it's shown, so nothing plays in the background.

@@ "  every("
**The music loop**, every 60 ms (a timer on the main loop's clock, `every`; the audio is suspended anyway while the page is hidden, when the loop stops): work out which song should play: a jingle (`override`) until its time runs out, otherwise the wanted song, or nothing when muted. If that's not what's playing, switch (unless the current song has simply finished and nothing new is wanted). Then `pump()`.

@@ "  return {"
**What the rest of the game can use:**

- `fx(name)`: play an effect; `O` and `save()`: the options.
- `sfxOut()`: the audio context and the sound-effects channel (`{ c, out }`), for other files that synthesise their own sounds (the dungeon drip, [[dungeons/2420-dungeons-that-feel-like-dungeons.js]]) so they share the one context and follow the effects volume.
- `music(name)`: ask for a song (the loop switches to it).
- `jingle(name, ms)`: play a song for a while, then go back.
- `define`, `has`, `songDef`, `drumPat`, `defDrums`: add or read songs and drum patterns (the songwriter uses these).
- `note(i, m, d)`: play a single note now (the piano keys).
- `pos()`: which beat the current song is on (to light up notes as they play).
- `playing`: the current song's name.
- `render` and `renderFx`: play a song or effect into an **offline** audio context, faster than real time, and return the recording. Used for checking levels and making preview files, never during play.
- `songs`: the list of song names.

@@ sndPick
**`sndPick()`**: on the homestead, the gramophone's record in the farmhouse, or your chosen home song in place of the usual homestead, night, town or overworld tune (v3.226); otherwise the scene's song (`sndPickScene`, below). Everything that used to be a hook on `sndPick` is now written into these two (v3.262).

@@ sndPickScene
**`sndPickScene()`: which song fits.** In order: while the songwriter's piano is open, only what it plays; a song you requested at an inn (yours or the pianist's) while you stay and it's still evening; the chess tune at any chessboard; the sneaking theme in an inn; the homestead theme at the archery range; the campfire tune at poker night; the town tune at volleyball; the title screen; nothing during the first 1.6 s of a scene transition (so the encounter sound has the stage); while fishing, the pond's tune or the sea's (`school.pond` tells which); the sneaking theme when Vesh is alone; in battle, the boss theme against a dragon, boss or big monster, otherwise this battle's rolled theme (`S.btSong`) or the standard battle theme; the airship theme when aboard the ship; night or overworld music on the map; inside, the homestead theme on the farm and its buildings, dungeon music in dungeons, otherwise the town theme. If none applies, whatever is playing carries on.

Every 400 ms (`every`) the game asks for the song `sndPick` chooses (except after a battle has ended, while the fanfare plays).

@@ "'pop',"
**Hooks that make the game audible.** These wrap existing functions to add sound, without changing what they do:

- `pop` (floating battle numbers): a miss sound, a critical sound, or a hit sound for plain damage numbers.
- `castPose`: the cast sound, tinted by the spell's colour. `summonIntro`: the summon sound.

@@ "let lastBolt = 0;"
- `boltFx`: thunder, with a softer variant when bolts come within 260 ms of each other.
- `healFx`: the heal chime. `shake` in battle: a boom.

@@ "let sndTrans = 0;"
- `encounter` and `dungeonEncounter`: the whoosh into battle, remembered in `sndTrans`; `startBattle` plays the encounter sting only if no transition sound just played.
- `gainExp` notes whether anyone levelled up; `showOver` plays the victory or defeat jingle and, after a win with a level-up, the level-up sound 1.9 s later.
- `enterInterior`: a door sound. `fishCast`: a splash 0.45 s after casting. A small watcher (every 80 ms) plays the bite and catch sounds when the fishing state changes. `campScene`: the camp tune as a jingle for the length of the scene.

@@ "document.addEventListener("
**Menu sounds.** One click listener for the whole page, in the capture phase so it hears every button. After the click has been handled (`setTimeout(…, 0)`), it checks whether gold went down (buy sound), up (sell sound), or neither: then a "back" blip for buttons that close or cancel (recognised by their text, id or class), otherwise a tick.
