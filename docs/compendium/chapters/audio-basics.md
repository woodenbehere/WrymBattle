---
title: Sound from nothing: Web Audio basics
summary: There are no sound files. Every note and effect is made live by oscillators, noise, filters and envelopes, wired together like a synthesiser.
shots: songwriter
---
Just as there are no image files, there are **no audio files**. Every tune and every "blip", "boom" and "splash" is synthesised while you play, using the browser's **Web Audio API**. This chapter explains the handful of building blocks; [[music-engine|The music engine]] explains how they're put together into songs.

## A graph of nodes

Web Audio works like a synthesiser with patch cables. You create **nodes** and connect them; sound flows from sources, through effects, to the speakers (`destination`).

| Node | What it does | Used for |
|---|---|---|
| `OscillatorNode` | Makes a steady tone at a frequency, in a shape: `sine` (pure, soft), `triangle` (soft but brighter), `square` (hollow, buzzy: the classic chiptune), `sawtooth` (bright, brassy), or a custom wave | every pitched note |
| `AudioBufferSourceNode` playing **noise** | Random values: a hiss with every frequency in it | drums, hits, splashes, wind |
| `GainNode` | Changes the volume | envelopes, mixing, the volume sliders |
| `BiquadFilterNode` | Removes frequencies: `lowpass` keeps the lows (muffles), `highpass` the highs (thins), `bandpass` a band in the middle, `peaking` boosts a band | taming harsh waves, shaping drums |
| `DelayNode` | Plays the sound again a moment later | the echo |
| `WaveShaperNode` | Bends the waveform through a curve | the guitar's overdrive |
| `DynamicsCompressorNode` | Turns loud moments down so nothing clips | the master limiter |

## Pitch

Notes are numbered the MIDI way: middle C is 60, each semitone is +1, and A above middle C (`A4`, 69) is 440 Hz. A note's frequency is

```js
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
```

so every 12 notes doubles the frequency (one octave). Songs are written with note names like `F#5`; `midi('F#5')` turns that into 78.

## Envelopes: the shape of a note

A note isn't just on or off. Its volume over time is its **envelope**, usually described as ADSR:

- **Attack**: how fast it rises to full volume (a pluck is instant; a flute swells).
- **Decay**: how fast it falls back to
- **Sustain**: the level it holds while the note lasts,
- **Release**: how fast it fades when the note ends.

Web Audio can schedule these changes ahead of time on a gain node: `linearRampToValueAtTime` (a straight ramp), `exponentialRampToValueAtTime` (a natural-sounding fade), and `setTargetAtTime` (glide toward a value, fast at first then slower, like a capacitor charging). The game's `env()` helper writes an ADSR envelope with those three calls.

Filters can have envelopes too: the brass instrument starts its filter low and sweeps it up in 60 ms, which gives the "blat" at the start of a brass note.

## Timing is scheduled, not played "now"

Every Web Audio call takes a **time** on the audio clock (`ctx.currentTime`, in seconds). Starting an oscillator at `t` and stopping it at `t + 0.5` is exact to the sample, even if JavaScript is busy at that moment. The game's sequencer uses this: a timer wakes up every 60 ms and schedules all the notes due in the next quarter second. If the page stutters, the music doesn't.

## Making instruments from parts

Each instrument in the game is a small recipe of these parts. A few examples from [[audio/1830-16-bit-music-and-sound-effects.js]]:

- **Flute**: a sine wave plus a quieter triangle an octave up, a soft attack, a low-pass filter, and **vibrato** (a slow oscillator wobbling the pitch by about 1%, fading in after 0.18 s, the way a player adds vibrato to a held note).
- **Brass**: two sawtooth waves detuned by ±6 cents (hundredths of a semitone) so they beat against each other and sound thick, through a low-pass filter that sweeps open at the start of each note.
- **Piano**: a triangle wave, a sine an octave up, and a very short square-wave "hammer" click, with a filter that starts bright and darkens as the note rings: like a real string losing its high overtones.
- **Kick drum**: a sine that drops from 150 Hz to 42 Hz in an eighth of a second (the "boom"), plus a 1800 Hz click for the beater.
- **Snare**: noise through a band-pass filter at 1800 Hz (the rattle), plus a short tone dropping from 220 to 140 Hz (the drum body).
- **Electric guitar**: two detuned sawtooths and a sub-octave, pushed through a **soft-clipping** curve (`tanh`, which flattens the peaks of the wave and adds the growl), then filters that act like a guitar cabinet.

## Pulse waves: the 8-bit sound

Square waves are 50% on, 50% off. Changing that ratio (the **duty cycle**) gives the thinner, nasal pulse waves of old consoles. The game builds 25% and 12.5% pulses with `createPeriodicWave`, which describes a wave by its harmonics: a pulse of duty `d` has harmonic `k` at strength `2 / (kπ) × sin(kπd)`. Menu ticks and confirm blips use these.

## Browsers start silent

Browsers don't let a page make sound until the user has touched it. The game creates its audio context on the first tap or key press (`wake()`), and suspends it while the app is hidden, so it never plays in the background.
