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

```try
id: note-names
title: From a note name to a frequency
kind: music
show: SND.NOTE, SND.midi, SND.mtof
ideas: Tune the whole game a little flat: change `440` to `432` in `mtof` | Play the scale in a minor key: `'C4 D4 Eb4 F4 G4 Ab4 Bb4 C5'` | Change `'triangle'` to `'square'`, `'sawtooth'` or `'sine'`
---
const scale = 'C4 D4 E4 F4 G4 A4 B4 C5'.split(' ');
table(scale.map(n => [n, midi(n), mtof(midi(n)).toFixed(2) + ' Hz']), ['Note', 'MIDI number', 'Frequency']);
// play it with the game's own oscillator and envelope helpers
const B = makeBus(soundDesk());
scale.forEach((n, i) => {
  const t = 0.1 + i * 0.3, g = B.c.createGain();
  g.connect(B.music);
  env(g, t, 0.01, 0.25, 0.15, 0.5, 0.05, t + 0.25);
  osc(B, 'triangle', mtof(midi(n)), t, t + 0.6, g);
});
print('Each step up is the 12th root of 2 (about 1.0595) times the last; twelve steps double the frequency.');
```

## Envelopes: the shape of a note

A note isn't just on or off. Its volume over time is its **envelope**, usually described as ADSR:

- **Attack**: how fast it rises to full volume (a pluck is instant; a flute swells).
- **Decay**: how fast it falls back to
- **Sustain**: the level it holds while the note lasts,
- **Release**: how fast it fades when the note ends.

Web Audio can schedule these changes ahead of time on a gain node: `linearRampToValueAtTime` (a straight ramp), `exponentialRampToValueAtTime` (a natural-sounding fade), and `setTargetAtTime` (glide toward a value, fast at first then slower, like a capacitor charging). The game's `env()` helper writes an ADSR envelope with those three calls.

Filters can have envelopes too: the brass instrument starts its filter low and sweeps it up in 60 ms, which gives the "blat" at the start of a brass note.

```try
id: envelope
title: The shape of a note: env()
kind: music
show: SND.env
inputs: A short pluck = [0.005, 0.08, 0.2] | A held flute note = [0.05, 0.2, 0.8] | A slow pad = [0.4, 0.6, 0.9]
ideas: Make the release longer: change the last argument of `setTargetAtTime(0, end, rel)` | Change `linearRampToValueAtTime` to `exponentialRampToValueAtTime` (it can't start from 0, so change the first value to `0.0001` too) | Set `sus` to 1 for an organ-like note that doesn't fade
---
const [attack, decay, sustain] = input;
const B = makeBus(soundDesk());
const g = B.c.createGain();
g.connect(B.music);
const t = 0.05, end = 0.8;
env(g, t, attack, 0.3, decay, sustain, 0.08, end);
osc(B, 'sawtooth', 220, t, end + 0.6, g);
const pts = curve(g.gain, 0, 1.4, 141);
chart({ labels: pts.map(([s]) => (s * 1000).toFixed(0)), series: [{ name: 'gain (volume)', values: pts.map(p => p[1]) }], x: 'milliseconds', y: 'gain', min: 0 });
print('Attack: rise to the peak. Decay: fall towards the sustain level. Release: fade to silence after the note ends at ' + end * 1000 + ' ms.');
```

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

Try the example below to see how the two pulse waves are made, and hear them.

Square waves are 50% on, 50% off. Changing that ratio (the **duty cycle**) gives the thinner, nasal pulse waves of old consoles. The game builds 25% and 12.5% pulses with `createPeriodicWave`, which describes a wave by its harmonics: a pulse of duty `d` has harmonic `k` at strength `2 / (kπ) × sin(kπd)`, given as **cosines** so that they all peak together and add up to a flat-topped pulse. Menu ticks and confirm blips use these.

```try
id: pulse-waves
title: Pulse waves: the 8-bit sound
kind: music
show: SND.makeBus
ideas: In `pw`, put the numbers in `im[k]` (sines) instead of `re[k]`: the pulse turns into spikes, yet sounds almost the same, because the ear mostly hears how strong each harmonic is | Add a 50% pulse (a square wave): copy `pulse25: pw(0.25, 0.716)` as `pulse50: pw(0.5, 0.7)` and draw it | Use fewer harmonics: change `n = 32` to `n = 6` and watch the corners soften
---
const B = makeBus(soundDesk());
const shape = w => {
  const { re, im } = waveOf(w); // the harmonics pw() worked out: re for cosines, im for sines
  const ys = [];
  for (let k = 0; k < 120; k++) {
    let y = 0;
    for (let h = 1; h < im.length; h++) y += re[h] * Math.cos((2 * Math.PI * h * k) / 120) + im[h] * Math.sin((2 * Math.PI * h * k) / 120);
    ys.push(y);
  }
  return ys;
};
chart({ labels: Array.from({ length: 120 }, (_, k) => (k % 30 ? '' : (k / 120).toFixed(2))), series: [{ name: '25% pulse', values: shape(B.pulse25) }, { name: '12.5% pulse', values: shape(B.pulse12) }], x: 'one cycle', y: 'level' });
// hear them one after the other
[B.pulse25, B.pulse12].forEach((w, i) => {
  const t = 0.1 + i * 0.7, g = B.c.createGain(), o = B.c.createOscillator();
  g.connect(B.music);
  env(g, t, 0.01, 0.2, 0.1, 0.8, 0.05, t + 0.5);
  o.setPeriodicWave(w);
  o.frequency.setValueAtTime(330, t);
  o.connect(g);
  o.start(t);
  o.stop(t + 0.7);
});
print('High for a quarter (or an eighth) of the cycle, low for the rest. The ripples are there because only 31 harmonics are added up; a perfect pulse needs infinitely many.');
```

```try
id: sound-effects
title: Sound effects from two building blocks
kind: music
show: SND.tone, SND.noise
inputs: Menu = ['tick', 'confirm', 'back', 'buy'] | Battle = ['hit', 'crit', 'miss', 'heal'] | Chess = ['chTake:p', 'chTake:n', 'chTake:b', 'chTake:r', 'chTake:q', 'chCrown', 'chCheck', 'chStale'] | Everything = Object.keys(FX)
ideas: Make every effect deeper: multiply `f0` and `f1` by 0.5 in `tone` | Give `noise` a longer tail: change `0.0008` to `0.05` | Remove `exponentialRampToValueAtTime` from `tone` and hear the clicks
---
bus = makeBus(soundDesk());
const names = input.filter(n => FX[n.split(':')[0]]);
names.forEach((n, i) => {
  bus.c.currentTime = 0.1 + i * 0.9; // each effect starts "now", so move now along
  const [fx, pc] = n.split(':'); // chess: which piece was taken
  FX[fx](pc && { pc });
});
print('Effects, 0.9 s apart: ' + names.join(', '));
```

## Browsers start silent

Browsers don't let a page make sound until the user has touched it. The game creates its audio context on the first tap or key press (`wake()`), and suspends it while the app is hidden, so it never plays in the background.
