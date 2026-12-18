/* ================= v3.150: 16-bit music and sound effects =================
   Everything is synthesized with Web Audio: SNES-style instruments run through an echo bus,
   a small sequencer plays original tracks built from chord charts and melodies, and short
   synthesized effects answer menus, hits, spells, chests and more. Settings live under Options › Sound. */
const SND = (() => {
  const LS = 'sndOpts';
  let O = { music: 50, sfx: 70, mute: false };
  try {
    Object.assign(O, JSON.parse(localStorage.getItem(LS) || '{}'));
  } catch (_) {
    errNote(_, 80);
  }
  const save = () => {
    try {
      localStorage.setItem(LS, JSON.stringify(O));
    } catch (_) {
      errNote(_, 81);
    }
  };
  let ctx = null,
    bus = null;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = s => {
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(s);
    if (!m) return null;
    return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  };
  /* ---- the mixing desk: music and effects groups, an SNES-like echo, a gentle limiter ---- */
  function makeBus(c) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 6;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.2;
    const master = c.createGain();
    master.gain.value = 0.9;
    master.connect(comp);
    comp.connect(c.destination);
    const music = c.createGain(),
      sfx = c.createGain();
    music.connect(master);
    sfx.connect(master);
    const echoIn = c.createGain();
    echoIn.gain.value = 1;
    const dl = c.createDelay(1);
    dl.delayTime.value = 0.24;
    const fb = c.createGain();
    fb.gain.value = 0.34;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    const wet = c.createGain();
    wet.gain.value = 0.32;
    echoIn.connect(dl);
    dl.connect(lp);
    lp.connect(fb);
    fb.connect(dl);
    lp.connect(wet);
    wet.connect(music);
    const sfxEcho = c.createGain();
    sfxEcho.gain.value = 0.18;
    sfxEcho.connect(dl);
    const noise = c.createBuffer(1, c.sampleRate * 1, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const pw = duty => {
      const n = 32,
        re = new Float32Array(n),
        im = new Float32Array(n);
      for (let k = 1; k < n; k++) {
        im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
      }
      return c.createPeriodicWave(re, im);
    };
    return { c, master, music, sfx, echoIn, sfxEcho, noise, pulse25: pw(0.25), pulse12: pw(0.125) };
  }
  function applyVol() {
    if (!bus) return;
    const t = bus.c.currentTime,
      m = O.mute ? 0 : O.music / 100,
      s = O.mute ? 0 : O.sfx / 100;
    bus.music.gain.setTargetAtTime(m * m * 0.6, t, 0.05);
    bus.sfx.gain.setTargetAtTime(s * s, t, 0.05);
  }
  /* ---- instruments ---- */
  function env(g, t, a, peak, d, sus, rel, end) {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(peak * sus, t + a, d);
    g.gain.setTargetAtTime(0, end, rel);
  }
  function osc(B, type, f, t, end, dest, detune) {
    const o = B.c.createOscillator();
    if (type === 'p25') o.setPeriodicWave(B.pulse25);
    else if (type === 'p12') o.setPeriodicWave(B.pulse12);
    else o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (detune) o.detune.value = detune;
    o.connect(dest);
    o.start(t);
    o.stop(end);
    return o;
  }
  function vib(B, o, t, rate, depth, delay) {
    const l = B.c.createOscillator(),
      g = B.c.createGain();
    l.frequency.value = rate;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(depth, t + delay);
    l.connect(g);
    g.connect(o.frequency);
    l.start(t);
    return l;
  }
  const INST = {
    flute(B, t, f, dur, v, out, send) {
      const end = t + dur,
        g = B.c.createGain();
      env(g, t, 0.05, 0.22 * v, 0.2, 0.8, 0.08, end);
      const lp = B.c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3200;
      g.connect(lp);
      lp.connect(out);
      lp.connect(send);
      const o1 = osc(B, 'sine', f, t, end + 0.5, g),
        o2 = osc(B, 'triangle', f * 2, t, end + 0.5, g);
      const l = vib(B, o1, t, 5.2, f * 0.012, 0.18);
      l.stop(end + 0.5);
      const l2 = vib(B, o2, t, 5.2, f * 0.024, 0.18);
      l2.stop(end + 0.5);
    },
    brass(B, t, f, dur, v, out, send) {
      const end = t + dur,
        g = B.c.createGain();
      env(g, t, 0.03, 0.16 * v, 0.25, 0.75, 0.07, end);
      const lp = B.c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 2;
      lp.frequency.setValueAtTime(500, t);
      lp.frequency.linearRampToValueAtTime(2600, t + 0.06);
      lp.frequency.setTargetAtTime(1400, t + 0.06, 0.2);
      g.connect(lp);
      lp.connect(out);
      lp.connect(send);
      const a = osc(B, 'sawtooth', f, t, end + 0.4, g, -6),
        b = osc(B, 'sawtooth', f, t, end + 0.4, g, 6);
      if (dur > 0.25) {
        vib(B, a, t, 5.5, f * 0.01, 0.2).stop(end + 0.4);
      }
    },
    /* v3.150.3: overdriven electric guitar: two detuned saws pushed through a soft-clip, then a cabinet-like filter */
    guitar(B, t, f, dur, v, out, send, e) {
      const c = B.c,
        end = t + dur;
      if (!B.drive) {
        const n = 1024,
          cv = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const x = (i / (n - 1)) * 2 - 1;
          cv[i] = Math.tanh(x * 4.5) / Math.tanh(4.5);
        }
        B.drive = cv;
      }
      const pre = c.createGain();
      pre.gain.value = 0.9;
      const ws = c.createWaveShaper();
      ws.curve = B.drive;
      ws.oversample = '2x';
      const hp = c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 120;
      const cab = c.createBiquadFilter();
      cab.type = 'lowpass';
      cab.frequency.value = 3200;
      cab.Q.value = 0.9;
      const mid = c.createBiquadFilter();
      mid.type = 'peaking';
      mid.frequency.value = 900;
      mid.gain.value = 4;
      mid.Q.value = 1;
      const g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.17 * v, t + 0.006);
      g.gain.setTargetAtTime(0.12 * v, t + 0.006, 0.18);
      g.gain.setTargetAtTime(0, end, 0.06);
      pre.connect(ws);
      ws.connect(hp);
      hp.connect(mid);
      mid.connect(cab);
      cab.connect(g);
      g.connect(out);
      g.connect(send);
      const a = osc(B, 'sawtooth', f, t, end + 0.35, pre, -7),
        b = osc(B, 'sawtooth', f, t, end + 0.35, pre, 7),
        sub = c.createGain();
      sub.gain.value = 0.5;
      sub.connect(pre);
      osc(B, 'square', f / 2, t, end + 0.35, sub);
      /* a little bend up into each note, and finger vibrato on the long ones */
      const bd = e && e.bend ? Math.pow(2, -e.bend / 12) : 0.985,
        bt = e && e.bend ? (dur > 0.35 ? 0.16 : 0.09) : 0.04;
      for (const o of [a, b]) {
        o.frequency.setValueAtTime(f * bd, t);
        o.frequency.exponentialRampToValueAtTime(f, t + bt);
      }
      if (dur > 0.3) {
        vib(B, a, t, 6, f * 0.014, 0.22).stop(end + 0.35);
        vib(B, b, t, 6, f * 0.014, 0.22).stop(end + 0.35);
      }
    },
    /* v3.156.1: pan flute: an airy sine with a breathy chiff at the start of each note, a little scoop up into pitch, and a slow vibrato */
    panflute(B, t, f, dur, v, out, send) {
      const c = B.c,
        end = t + dur,
        g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.2 * v, t + 0.06);
      g.gain.setTargetAtTime(0.16 * v, t + 0.06, 0.3);
      g.gain.setTargetAtTime(0, end, 0.12);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3600;
      g.connect(lp);
      lp.connect(out);
      lp.connect(send);
      const o = osc(B, 'sine', f, t, end + 0.7, g);
      o.frequency.setValueAtTime(f * 0.97, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.07);
      const h2 = c.createGain();
      h2.gain.value = 0.12;
      h2.connect(g);
      const o2 = osc(B, 'sine', f * 2, t, end + 0.7, h2);
      o2.frequency.setValueAtTime(f * 1.94, t);
      o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.07);
      if (dur > 0.3) {
        vib(B, o, t, 4.6, f * 0.01, 0.3).stop(end + 0.7);
        vib(B, o2, t, 4.6, f * 0.02, 0.3).stop(end + 0.7);
      }
      const s = c.createBufferSource();
      s.buffer = B.noise;
      s.loop = true;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f * 2;
      bp.Q.value = 2.5;
      const ng = c.createGain();
      ng.gain.setValueAtTime(0, t);
      ng.gain.linearRampToValueAtTime(0.12 * v, t + 0.02);
      ng.gain.setTargetAtTime(0.025 * v, t + 0.02, 0.06);
      ng.gain.setTargetAtTime(0, end, 0.1);
      s.connect(bp);
      bp.connect(ng);
      ng.connect(out);
      ng.connect(send);
      s.start(t, Math.random() * 0.5);
      s.stop(end + 0.6);
    },
    /* v3.155: five-string banjo: a bright, short twang off a drum head */
    banjo(B, t, f, dur, v, out, send) {
      const c = B.c,
        end = t + 0.9,
        g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.34 * v, t + 0.002);
      g.gain.setTargetAtTime(0.09 * v, t + 0.002, 0.07);
      g.gain.setTargetAtTime(0, t + 0.12, 0.22);
      const bp = c.createBiquadFilter();
      bp.type = 'peaking';
      bp.frequency.value = 2400;
      bp.gain.value = 8;
      bp.Q.value = 1.2;
      const hp = c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 260;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(6500, t);
      lp.frequency.setTargetAtTime(2200, t, 0.08);
      g.connect(hp);
      hp.connect(bp);
      bp.connect(lp);
      lp.connect(out);
      lp.connect(send);
      for (const [ty, lv] of [
        ['sawtooth', 0.6],
        ['square', 0.35],
      ]) {
        const q = c.createGain();
        q.gain.value = lv;
        q.connect(g);
        const o = osc(B, ty, f, t, end, q);
        o.frequency.setValueAtTime(f * 1.012, t);
        o.frequency.exponentialRampToValueAtTime(f, t + 0.025);
      }
      const s = c.createBufferSource();
      s.buffer = B.noise;
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.08 * v, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.012);
      const nh = c.createBiquadFilter();
      nh.type = 'highpass';
      nh.frequency.value = 3000;
      s.connect(nh);
      nh.connect(ng);
      ng.connect(out);
      s.start(t, Math.random() * 0.5);
      s.stop(t + 0.02);
    },
    pulse(B, t, f, dur, v, out, send) {
      const end = t + dur,
        g = B.c.createGain();
      env(g, t, 0.008, 0.11 * v, 0.15, 0.6, 0.05, end);
      g.connect(out);
      g.connect(send);
      const o = osc(B, 'p25', f, t, end + 0.3, g);
      if (dur > 0.3) vib(B, o, t, 6, f * 0.008, 0.15).stop(end + 0.3);
    },
    pluck(B, t, f, dur, v, out, send) {
      const end = t + Math.max(dur, 0.5),
        g = B.c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.24 * v, t + 0.004);
      g.gain.setTargetAtTime(0, t + 0.004, 0.22);
      const lp = B.c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(4000, t);
      lp.frequency.setTargetAtTime(900, t, 0.15);
      g.connect(lp);
      lp.connect(out);
      lp.connect(send);
      osc(B, 'triangle', f, t, end + 0.6, g);
      osc(
        B,
        'p25',
        f,
        t,
        end + 0.6,
        (() => {
          const q = B.c.createGain();
          q.gain.value = 0.25;
          q.connect(g);
          return q;
        })()
      );
    },
    click(B, t, f, dur, v, out, send) {
      const g = B.c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.12 * Math.min(1.5, v), t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.05);
      g.connect(out);
      osc(B, 'square', v > 1.1 ? 2200 : 1500, t, t + 0.06, g);
    },
    piano(B, t, f, dur, v, out, send) {
      const end = t + Math.min(2.4, dur + 1.2),
        g = B.c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.15 * v, t + 0.004);
      g.gain.setTargetAtTime(0.05 * v, t + 0.004, 0.12);
      g.gain.setTargetAtTime(0, t + dur, 0.18);
      const lp = B.c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(9000, f * 9), t);
      lp.frequency.setTargetAtTime(f * 3, t, 0.25);
      g.connect(lp);
      lp.connect(out);
      lp.connect(send);
      osc(B, 'triangle', f, t, end, g);
      const h = B.c.createGain();
      h.gain.value = 0.35;
      h.connect(g);
      osc(B, 'sine', f * 2, t, end, h);
      const h2 = B.c.createGain();
      h2.gain.value = 0.12;
      h2.connect(g);
      osc(B, 'square', f, t, t + 0.08, h2);
    },
    harp(B, t, f, dur, v, out, send) {
      const end = t + 1.2,
        g = B.c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.13 * v, t + 0.003);
      g.gain.setTargetAtTime(0, t + 0.003, 0.35);
      g.connect(out);
      g.connect(send);
      osc(B, 'triangle', f, t, end, g);
      const h = B.c.createGain();
      h.gain.value = 0.3;
      h.connect(g);
      osc(B, 'sine', f * 2, t, end, h);
    },
    musicbox(B, t, f, dur, v, out, send) {
      const end = t + 1.8,
        g = B.c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.16 * v, t + 0.002);
      g.gain.setTargetAtTime(0, t + 0.002, 0.5);
      g.connect(out);
      g.connect(send);
      osc(B, 'sine', f, t, end, g);
      const h = B.c.createGain();
      h.gain.value = 0.22;
      h.connect(g);
      osc(B, 'sine', f * 3, t, end, h);
      const h2 = B.c.createGain();
      h2.gain.value = 0.08;
      h2.connect(g);
      osc(B, 'sine', f * 5.04, t, t + 0.4, h2);
    },
    accordion(B, t, f, dur, v, out, send) {
      const end = t + dur,
        g = B.c.createGain();
      env(g, t, 0.04, 0.1 * v, 0.3, 0.85, 0.06, end);
      const lp = B.c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1900;
      g.connect(lp);
      lp.connect(out);
      lp.connect(send);
      osc(B, 'square', f, t, end + 0.3, g, -8);
      osc(B, 'square', f, t, end + 0.3, g, 9);
      const tr = B.c.createOscillator(),
        tg = B.c.createGain();
      tr.frequency.value = 6;
      tg.gain.value = 0.02 * v;
      tr.connect(tg);
      tg.connect(g.gain);
      tr.start(t);
      tr.stop(end + 0.3);
    },
    strings(B, t, f, dur, v, out, send) {
      const end = t + dur,
        g = B.c.createGain();
      env(g, t, 0.22, 0.07 * v, 0.4, 0.9, 0.25, end);
      const lp = B.c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1500;
      g.connect(lp);
      lp.connect(out);
      lp.connect(send);
      osc(B, 'sawtooth', f, t, end + 1, g, -9);
      osc(B, 'sawtooth', f, t, end + 1, g, 8);
    },
    bass(B, t, f, dur, v, out) {
      const end = t + dur,
        g = B.c.createGain();
      env(g, t, 0.006, 0.32 * v, 0.12, 0.7, 0.04, end);
      const lp = B.c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      g.connect(lp);
      lp.connect(out);
      osc(B, 'triangle', f, t, end + 0.2, g);
      const q = B.c.createGain();
      q.gain.value = 0.18;
      q.connect(g);
      osc(B, 'square', f, t, end + 0.2, q);
    },
    kick(B, t, _f, _d, v, out) {
      const g = B.c.createGain();
      g.gain.setValueAtTime(0.6 * v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      g.connect(out);
      const ck = B.c.createOscillator(),
        cg = B.c.createGain();
      ck.type = 'square';
      ck.frequency.value = 1800;
      cg.gain.setValueAtTime(0.06 * v, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.012);
      ck.connect(cg);
      cg.connect(out);
      ck.start(t);
      ck.stop(t + 0.02);
      const o = B.c.createOscillator();
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      o.connect(g);
      o.start(t);
      o.stop(t + 0.3);
    },
    snare(B, t, _f, _d, v, out, send) {
      const s = B.c.createBufferSource();
      s.buffer = B.noise;
      const bp = B.c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1800;
      bp.Q.value = 0.8;
      const g = B.c.createGain();
      g.gain.setValueAtTime(0.32 * v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      s.connect(bp);
      bp.connect(g);
      g.connect(out);
      g.connect(send);
      s.start(t, Math.random() * 0.5);
      s.stop(t + 0.18);
      const o = B.c.createOscillator(),
        og = B.c.createGain();
      o.frequency.setValueAtTime(220, t);
      o.frequency.exponentialRampToValueAtTime(140, t + 0.06);
      og.gain.setValueAtTime(0.18 * v, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      o.connect(og);
      og.connect(out);
      o.start(t);
      o.stop(t + 0.1);
    },
    tom(B, t, f, _d, v, out, send) {
      const g = B.c.createGain();
      g.gain.setValueAtTime(0.5 * v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      g.connect(out);
      g.connect(send);
      const o = B.c.createOscillator();
      o.frequency.setValueAtTime(f * 1.6, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.1);
      o.connect(g);
      o.start(t);
      o.stop(t + 0.34);
      const s = B.c.createBufferSource();
      s.buffer = B.noise;
      const lp = B.c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1200;
      const ng = B.c.createGain();
      ng.gain.setValueAtTime(0.12 * v, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      s.connect(lp);
      lp.connect(ng);
      ng.connect(out);
      s.start(t, Math.random() * 0.5);
      s.stop(t + 0.1);
    },
    crash(B, t, _f, _d, v, out, send) {
      const s = B.c.createBufferSource();
      s.buffer = B.noise;
      s.loop = true;
      const hp = B.c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 4500;
      const g = B.c.createGain();
      g.gain.setValueAtTime(0.2 * v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      s.connect(hp);
      hp.connect(g);
      g.connect(out);
      g.connect(send);
      s.start(t, Math.random() * 0.5);
      s.stop(t + 1.45);
    },
    hat(B, t, _f, _d, v, out) {
      const s = B.c.createBufferSource();
      s.buffer = B.noise;
      const hp = B.c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7000;
      const g = B.c.createGain();
      g.gain.setValueAtTime(0.12 * v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      s.connect(hp);
      hp.connect(g);
      g.connect(out);
      s.start(t, Math.random() * 0.5);
      s.stop(t + 0.06);
    },
    timp(B, t, f, _d, v, out, send) {
      const g = B.c.createGain();
      g.gain.setValueAtTime(0.4 * v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      g.connect(out);
      g.connect(send);
      const o = B.c.createOscillator();
      o.frequency.setValueAtTime(f * 1.05, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.08);
      o.connect(g);
      o.start(t);
      o.stop(t + 1);
    },
  };
  /* ---- the songbook: chord charts plus melodies, eight eighth-note slots a bar ('-' holds, '.' rests) ---- */
  const CHT = {
    '': [0, 4, 7],
    m: [0, 3, 7],
    '7': [0, 4, 7, 10],
    m7: [0, 3, 7, 10],
    M7: [0, 4, 7, 11],
    dim: [0, 3, 6],
    sus: [0, 5, 7],
  };
  const CH = s => {
    const m = /^([A-G][#b]?)(m7|M7|dim|sus|m|7)?$/.exec(s) || /^([A-G][#b]?)(m?)(7?)$/.exec(s);
    const q = m[2] || '',
      r = midi(m[1] + '2') % 12;
    return { r, minor: q === 'm' || q === 'm7' || q === 'dim', sev: /7/.test(q), tones: CHT[q] || CHT[''] };
  };
  const SONGS = {
    title: {
      bpm: 84,
      lead: 'brass',
      harm: ['pad', 'arp'],
      bass: 'long',
      drums: 'timp',
      chords: 'D Bm G A D F#m G A',
      mel: [
        'A4 - - D5 - - F#5 -',
        'F#5 - E5 - D5 - B4 -',
        'B4 - - D5 - - G5 -',
        'E5 - - - - - . .',
        'A4 - - D5 - - A5 -',
        'A5 - G5 - F#5 - C#5 -',
        'D5 - E5 - F#5 - G5 -',
        'A5 - - - - - . .',
      ],
    },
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
        'E5 - D5 B4 G4 - B4 -',
        'C5 - - B4 A4 - G4 -',
        'D5 - B4 G4 A4 B4 G5 -',
        'F#5 - E5 D5 A4 - D5 -',
        'E5 - - D5 C5 - B4 A4',
        'A4 - - - - - . .',
        'B4 - E5 - G5 - F#5 E5',
        'E5 - - D5 C5 - D5 E5',
        'D5 - B4 - G4 - B4 D5',
        'A4 - - B4 A4 - F#4 -',
        'G4 - A4 B4 C5 - E5 -',
        'D5 - - C5 B4 - A4 -',
        'G4 - - - B4 - D5 -',
        'G5 - - - - - . .',
      ],
    },
    night: {
      bpm: 76,
      lead: 'flute',
      harm: ['pad'],
      bass: 'long',
      drums: 'none',
      chords: 'Am F C G Am F E E',
      mel: [
        'E5 - - - C5 - D5 -',
        'C5 - A4 - - - G4 -',
        'G4 - C5 - E5 - D5 -',
        'D5 - - - B4 - - -',
        'A4 - C5 - E5 - A5 -',
        'G5 - F5 - - - E5 -',
        'E5 - D5 - C5 - B4 -',
        'G#4 - - - - - . .',
      ],
    },
    town: {
      bpm: 108,
      lead: 'pluck',
      harm: ['stab'],
      bass: 'oom',
      drums: 'march',
      chords: 'F Bb C F Dm Gm C F',
      mel: [
        'C5 . A4 . F4 A4 C5 F5',
        'D5 - Bb4 - D5 - F5 -',
        'E5 - C5 - G4 - Bb4 -',
        'A4 - - - F4 - . .',
        'D5 . F5 . A5 - F5 D5',
        'Bb4 - D5 - G5 - Bb4 -',
        'C5 - E5 - G5 - E5 C5',
        'F5 - - - - - . .',
      ],
    },
    /* v3.155: Bobby's Acres, now a laid-back banjo tune: melody and forward rolls on banjo, upright bass, brushes */
    homestead: {
      bpm: 70,
      lead: 'panflute',
      harm: ['arp', 'pad'],
      bass: 'oom',
      drums: 'none',
      chords: 'G G C G G D G G C C G Em G D G G',
      mel: [
        'D5 - B4 - G4 - B4 D5',
        'E5 - D5 B4 - - . .',
        'E5 - G5 - E5 - C5 -',
        'D5 - B4 - G4 - - .',
        'B4 - D5 - G5 - F#5 G5',
        'A5 - F#5 - D5 - . .',
        'G5 - D5 - B4 - A4 G4',
        'G4 - - - - - . .',
        'E5 - - G5 E5 - C5 -',
        'E5 - D5 C5 - - . .',
        'D5 - B4 G4 B4 - D5 -',
        'E5 - G5 - E5 - B4 -',
        'D5 - G5 - B5 - G5 -',
        'A5 - G5 F#5 E5 - D5 -',
        'B4 - D5 - G4 - A4 B4',
        'G4 - - - - - . .',
      ],
    },
    dungeon: {
      bpm: 84,
      lead: 'pulse',
      harm: ['pad'],
      bass: 'long',
      drums: 'heart',
      chords: 'Dm Dm Bb A Dm Gm A A',
      mel: [
        'D5 - - - F5 - E5 -',
        'D5 - - - A4 - - -',
        'Bb4 - - - D5 - C5 -',
        'A4 - - - C#5 - - -',
        'F5 - - - E5 - D5 -',
        'G5 - - - Bb4 - - -',
        'A4 - C#5 - E5 - G5 -',
        'F5 - E5 - C#5 - . .',
      ],
    },
    battle: {
      bpm: 150,
      lead: 'guitar',
      harm: ['stab'],
      bass: 'drive',
      drums: 'battle2',
      drumVol: 1.35,
      chords: 'Em C D B Em C Am B',
      mel: [
        'E5 - - B4 E5 - G5 -',
        'G5 - E5 - C5 - E5 -',
        'F#5 - - D5 A4 - D5 -',
        'D#5 - - - B4 - - -',
        'E5 - G5 - B5 - A5 G5',
        'G5 - E5 - C5 - G5 -',
        'A5 - G5 - E5 - C5 -',
        'B4 - D#5 - F#5 - B5 -',
      ],
    },
    boss: {
      bpm: 158,
      lead: 'guitar',
      harm: ['pad', 'stab'],
      bass: 'drive',
      drums: 'battle2',
      drumVol: 1.35,
      chords: 'Cm Ab Bb G Cm Fm G G',
      mel: [
        'C5 - Eb5 - G5 - - C6',
        'Ab5 - G5 - Eb5 - C5 -',
        'Bb4 - D5 - F5 - - Bb5',
        'B4 - - - D5 - G5 -',
        'C6 - Bb5 - G5 - Eb5 -',
        'F5 - Ab5 - C6 - Ab5 -',
        'G5 - F5 - D5 - B4 -',
        'G4 - - - - - . .',
      ],
    },
    /* v3.151: the airship's song: a Texas blues shuffle in E, guitar out front, two choruses of licks with string bends ('^' bends up a whole step) */
    skyride: {
      bpm: 132,
      swing: true,
      lead: 'guitar',
      harm: ['chop'],
      bass: 'boogie',
      drums: 'shuffle',
      chords: 'E7 E7 E7 E7 A7 A7 E7 E7 B7 A7 E7 B7 E7 E7 E7 E7 A7 A7 E7 E7 B7 A7 E7 B7',
      mel: [
        'E5^ - G5^ - E5 D5^ B4 -',
        'G4 A4^ B4 D5^ E5^ - - .',
        'B5^ - A5^ G5 E5^ - G5~ E5',
        'D5 E5^ - - - - . .',
        'A5^ - G5^ E5 G5~ - A5^ -',
        'C#5~ - E5^ - G5^ - E5 -',
        'B4^ D5 E5^ G5 E5^ D5 B4~ G4',
        'E4^ - - - G4 G#4~ B4^ -',
        'F#5^ - A5^ - B5^ - A5 F#5^',
        'G5^ - E5 - C#5~ - A4^ -',
        'E5^ G5 E5 D5^ B4 G4 E4^ -',
        'B4^ - D#5~ - F#5^ - A5^ B5^',
        'E6^ - D6^ B5 D6^ - B5~ G5',
        'A5^ Bb5 B5~ - G5^ E5 D5^ E5',
        'G5^ - E5 - G5~ A5^ Bb5 B5~',
        'E6^ - - - - - D6^ B5^',
        'A5^ - C#6~ - E6^ - C#6 A5^',
        'G5^ - E5 - C#5~ E5 G5^ A5^',
        'B5^ - G5^ E5 D5^ B4 D5 E5^',
        'G5^ - E5^ - - - . .',
        'D#5~ F#5^ A5^ B5^ - - A5^ F#5',
        'E5^ G5 A5^ - C#5~ E5 G5^ -',
        'E5^ - D5^ B4 D5^ - E5^ -',
        'B5^ - A5^ - F#5^ - D#5~ -',
      ],
    },
    /* v3.156: Vesh's night job: tiptoeing pizzicato bass, a creeping plucked melody with chromatic slips, low eerie strings, ticking hats */
    sneak: {
      bpm: 104,
      swing: true,
      lead: 'pluck',
      harm: ['pad'],
      bass: 'tiptoe',
      drums: 'sneak',
      drumVol: 0.8,
      chords: 'Dm Dm Bb A Dm Gm Eb A',
      mel: [
        'D5 . F5 . E5 . C#5 .',
        'D5 . . . A4 . Bb4 B4',
        'C5 . D5 . F5 - E5 .',
        'C#5 . . . E5 . G5 .',
        'F5 . E5 . Eb5 . D5 .',
        'Bb4 . . . D5 . G5 .',
        'G5 . F5 . Eb5 . Bb4 .',
        'A4 . C#5 . E5 . . .',
      ],
    },
    camp: {
      bpm: 66,
      lead: 'musicbox',
      harm: ['pad'],
      bass: 'long',
      drums: 'none',
      chords: 'F Dm Bb C F Am Bb C',
      mel: [
        'A5 - - - C6 - A5 -',
        'F5 - - - A5 - - -',
        'Bb5 - - - D6 - Bb5 -',
        'G5 - - - - - . .',
        'A5 - - - F5 - C5 -',
        'E5 - - - A5 - - -',
        'D5 - F5 - Bb5 - A5 -',
        'G5 - - - - - . .',
      ],
    },
    /* v3.151.3: a short, punchy victory fanfare: three fast bars, a snare roll into a final crash, about five seconds */
    victory: {
      bpm: 168,
      lead: 'guitar',
      harm: ['stab'],
      bass: 'long',
      drums: 'fanfare',
      drumVol: 1.3,
      loop: false,
      chords: 'C G C',
      mel: ['C5 C5 E5 G5 C6 - G5 C6', 'B5 - D6 - G5 - B5 D6', 'C6 - - - - - . .'],
    },
    /* v3.167: four more battle themes and four more victory fanfares; a battle picks one at random (never the same twice in a row) */
    bt_gale: {
      bpm: 160,
      lead: 'guitar',
      harm: ['stab'],
      bass: 'drive',
      drums: 'battle2',
      drumVol: 1.35,
      chords: 'Dm Bb C A Dm Bb Gm A',
      mel: [
        'D5 - A4 D5 F5 - E5 D5',
        'F5 - D5 - Bb4 - D5 F5',
        'G5 - E5 - C5 - E5 G5',
        'A5 - - E5 C#5 - A4 -',
        'D6 - A5 - F5 - D5 F5',
        'Bb5 - A5 - F5 - D5 -',
        'G5 - Bb5 - D6 - Bb5 G5',
        'A5 - C#6 - E6 - - .',
      ],
    },
    bt_brass: {
      bpm: 152,
      lead: 'brass',
      harm: ['pad', 'stab'],
      bass: 'drive',
      drums: 'battle',
      drumVol: 1.25,
      chords: 'Gm Eb F D Gm Cm D D',
      mel: [
        'G4 - Bb4 - D5 - - G5',
        'G5 - F5 - Eb5 - Bb4 -',
        'C5 - F5 - A5 - - C6',
        'A5 - - - F#5 - D5 -',
        'D5 G5 Bb5 - A5 G5 F5 G5',
        'Eb5 - G5 - C6 - Bb5 G5',
        'A5 - F#5 - D5 - F#5 A5',
        'D6 - - - . . D5 F#5',
      ],
    },
    bt_chip: {
      bpm: 172,
      lead: 'pulse',
      harm: ['arp'],
      bass: 'drive',
      drums: 'battle',
      drumVol: 1.2,
      chords: 'Am G F E Am G F E',
      mel: [
        'A5 E5 C5 E5 A5 E5 C6 B5',
        'G5 D5 B4 D5 G5 D5 B5 A5',
        'F5 C5 A4 C5 F5 C5 A5 G5',
        'E5 B4 G#4 B4 E5 G#5 B5 -',
        'C6 - B5 A5 E5 - A5 B5',
        'B5 - A5 G5 D5 - G5 A5',
        'A5 - G5 F5 C5 - F5 G#5',
        'B5 - - G#5 E5 - . .',
      ],
    },
    bt_thunder: {
      bpm: 136,
      lead: 'guitar',
      harm: ['pad', 'chop'],
      bass: 'drive',
      drums: 'battle2',
      drumVol: 1.4,
      chords: 'F#m D E C# F#m D Bm C#',
      mel: [
        'F#5^ - - E5 F#5 - A5 -',
        'A5^ - F#5 - D5 - E5 F#5',
        'G#5^ - - E5 B4 - E5 -',
        'F5~ - - - C#5 - - .',
        'C#6^ - B5 A5 F#5 - A5 B5',
        'A5 - F#5 - D5 F#5 A5 D6',
        'B5^ - A5 - F#5 - D5 B4',
        'C#5 - F5~ - G#5^ - C#6 -',
      ],
    },
    vic_brass: {
      bpm: 160,
      lead: 'brass',
      harm: ['stab'],
      bass: 'long',
      drums: 'fanfare',
      drumVol: 1.3,
      loop: false,
      chords: 'F C F',
      mel: ['C5 C5 C5 F5 - A5 C6 -', 'Bb5 A5 G5 - E5 - G5 C6', 'F6 - - - - - . .'],
    },
    vic_rip: {
      bpm: 176,
      lead: 'guitar',
      harm: ['stab'],
      bass: 'long',
      drums: 'fanfare',
      drumVol: 1.35,
      loop: false,
      chords: 'A E A',
      mel: ['A4 C#5 E5 A5 C#6 E6 C#6 A5', 'B5^ - G#5 E5 B5 - D6 E6', 'A6^ - - - - - . .'],
    },
    vic_chip: {
      bpm: 180,
      lead: 'pulse',
      harm: ['arp'],
      bass: 'long',
      drums: 'fanfare',
      drumVol: 1.2,
      loop: false,
      chords: 'G D G',
      mel: ['G5 G5 . G5 B5 . D6 .', 'F#6 - E6 - D6 - A5 -', 'G6 - - - - - . .'],
    },
    vic_flute: {
      bpm: 144,
      lead: 'flute',
      harm: ['arp', 'pad'],
      bass: 'long',
      drums: 'fanfare',
      drumVol: 1.15,
      loop: false,
      chords: 'D A D',
      mel: ['D5 F#5 A5 D6 - A5 D6 F#6', 'E6 - C#6 - A5 - E6 -', 'D6 - - - - - . .'],
    },
    defeat: {
      bpm: 70,
      lead: 'strings',
      harm: ['pad'],
      bass: 'long',
      drums: 'none',
      loop: false,
      chords: 'Am F Dm E',
      mel: ['E5 - - - C5 - - -', 'A4 - - - C5 - - -', 'F4 - - - A4 - - -', 'G#4 - - - - - - -'],
    },
  };
  /* v3.151.2: battle drums: driving kick, a hard backbeat, sixteenth hats with accents, a crash every four bars and tom fills */
  const DRUMS = {
    sneak: {
      kick: [
        [0, 0.6],
        [8, 0.6],
      ],
      hat: [
        [2, 0.5],
        [6, 0.4],
        [10, 0.5],
        [14, 0.4],
      ],
    },
    brush: {
      kick: [
        [0, 0.7],
        [8, 0.7],
      ],
      snare: [
        [4, 0.45],
        [12, 0.45],
      ],
      hat: [
        [0, 0.5],
        [2, 0.35],
        [4, 0.5],
        [6, 0.35],
        [8, 0.5],
        [10, 0.35],
        [12, 0.5],
        [14, 0.35],
      ],
    },
    fanfare: bi =>
      bi === 0
        ? {
            kick: [0, 8],
            snare: [
              [4, 1],
              [12, 1],
            ],
            crash: [0],
          }
        : bi === 1
          ? {
              kick: [0, 8],
              snare: [
                [4, 1],
                [8, 0.6],
                [10, 0.7],
                [12, 0.8],
                [13, 0.85],
                [14, 0.9],
                [15, 1],
              ],
            }
          : { kick: [0], crash: [0], timp: [0] },
    battle2: bi => {
      const bar = bi % 4,
        P = {
          kick: [0, 3, 6, 8, 10, 11, 14],
          snare: [
            [4, 1.15],
            [12, 1.15],
          ],
          hat: [...Array(16).keys()].map(s => [s, s % 4 === 0 ? 1.1 : s % 2 ? 0.45 : 0.75]),
        };
      if (bar === 0) P.crash = [0];
      if (bar === 3) {
        P.snare = [
          [4, 1.15],
          [10, 0.7],
          [11, 0.8],
        ];
        P.tom = [
          [12, 1, 50],
          [13, 0.95, 47],
          [14, 1, 43],
          [15, 1.05, 40],
        ];
        P.kick = [0, 3, 6, 8];
        P.hat = P.hat.filter(([s]) => s < 12);
      }
      return P;
    },
    shuffle: { kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    light: { kick: [0, 8], hat: [4, 12] },
    march: { kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    battle: { kick: [0, 6, 8, 11], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    heart: { kick: [0, 3] },
    timp: { timp: [0] },
    none: {},
  };
  function build(name) {
    const S0 = SONGS[name],
      ev = [],
      chords = S0.chords.split(' ').map(CH),
      bars = chords.length;
    chords.forEach((c, bi) => {
      const b0 = bi * 4,
        tones = c.tones || [0, c.minor ? 3 : 4, 7],
        r3 = 48 + c.r,
        r2 = 36 + c.r;
      /* rhythm guitar chops on the off-beats of 2 and 4: root, third and flat seven */
      /* banjo forward roll under the tune: chord tones with the high G drone string */
      if (S0.harm.includes('roll')) {
        const tn = [0, c.minor ? 3 : 4, 7].map(k => {
          let m = 55 + ((((c.r + k - 55) % 12) + 12) % 12);
          return m;
        });
        [tn[0], tn[1], 67, tn[2], tn[1], 67, tn[2] + 12 > 79 ? tn[2] : tn[2], 67].forEach((m, si) =>
          ev.push({ b: b0 + si * 0.5, i: 'banjo', m, d: 0.5, v: 0.5 })
        );
      }
      if (S0.harm.includes('chop'))
        for (const at of [1.5, 3.5])
          for (const k of [0, c.minor ? 3 : 4, 10]) {
            let m = 52 + ((((c.r + k - 52) % 12) + 12) % 12);
            ev.push({ b: b0 + at, i: 'guitar', m, d: 0.28, v: 0.32 });
          }
      /* lead */
      const toks = S0.mel[bi % S0.mel.length].split(/\s+/);
      let cur = null;
      toks.forEach((tk, si) => {
        const at = b0 + si * 0.5;
        if (tk === '-') {
          if (cur) cur.d += 0.5;
          return;
        }
        cur = null;
        if (tk === '.') return;
        const acc = tk.endsWith('!');
        if (acc) tk = tk.slice(0, -1);
        const bend = tk.endsWith('^') ? 2 : tk.endsWith('~') ? 1 : 0;
        const m = midi(bend ? tk.slice(0, -1) : tk);
        if (m == null) return;
        cur = { b: at, i: S0.lead, m, d: 0.5, v: acc ? 1.45 : 1, bend, part: 'lead' };
        ev.push(cur);
      });
      /* v3.226: extra written parts (a harmony line, a hand-written bass) */
      (S0.tracks || []).forEach(tr => {
        const tk2 = (tr.mel[bi % tr.mel.length] || '').split(/\s+/);
        let cu = null;
        tk2.forEach((tk, si) => {
          const at = b0 + si * 0.5;
          if (tk === '-') {
            if (cu) cu.d += 0.5;
            return;
          }
          cu = null;
          if (tk === '.' || !tk) return;
          const acc = tk.endsWith('!');
          if (acc) tk = tk.slice(0, -1);
          const m = midi(tk);
          if (m == null) return;
          cu = { b: at, i: tr.i, m, d: 0.5, v: (tr.v || 1) * (acc ? 1.45 : 1), part: tr.part || 'harm2' };
          ev.push(cu);
        });
      });
      /* harmony */
      for (const hm of S0.harm) {
        if (hm === 'pad') for (const k of tones) ev.push({ b: b0, i: 'strings', m: 60 + c.r + k, d: 4, v: 0.9 });
        if (hm === 'arp') {
          const seq = [0, 1, 2, 1, 0, 1, 2, 1];
          seq.forEach((q, si) => {
            let m = 60 + c.r + tones[q];
            if (m > 72) m -= 12;
            ev.push({ b: b0 + si * 0.5, i: 'harp', m: m + (si >= 4 && q === 2 ? 0 : 0), d: 0.5, v: 0.8 });
          });
        }
        if (hm === 'stab')
          for (const at of [1, 3])
            for (const k of tones) {
              let m = 60 + c.r + k;
              if (m > 71) m -= 12;
              ev.push({ b: b0 + at, i: 'pulse', m, d: 0.22, v: 0.45 });
            }
      }
      /* bass */
      const fifth = r2 + 7;
      if (S0.bass === 'long') ev.push({ b: b0, i: 'bass', m: r2, d: 3.9, v: 1 });
      if (S0.bass === 'walk')
        [
          [0, r2],
          [1, fifth],
          [2, r2 + 12],
          [3, fifth],
        ].forEach(([q, m]) => ev.push({ b: b0 + q, i: 'bass', m, d: 0.9, v: 0.9 }));
      if (S0.bass === 'oom')
        [
          [0, r2],
          [2, fifth],
        ].forEach(([q, m]) => ev.push({ b: b0 + q, i: 'bass', m, d: 0.8, v: 1 }));
      if (S0.bass === 'boogie')
        [0, 4, 7, 9, 10, 9, 7, 4].forEach((k, q) =>
          ev.push({ b: b0 + q * 0.5, i: 'bass', m: r2 + k, d: 0.45, v: 0.95 })
        );
      if (S0.bass === 'tiptoe')
        [
          [0, 0],
          [1, 12],
          [2, 7],
          [3, 6],
        ].forEach(([q, k]) => ev.push({ b: b0 + q, i: 'bass', m: r2 + k, d: 0.22, v: 0.9 }));
      if (S0.bass === 'drive')
        for (let k = 0; k < 8; k++) ev.push({ b: b0 + k * 0.5, i: 'bass', m: k % 2 ? r2 + 12 : r2, d: 0.42, v: 0.9 });
      /* drums */
      const D0 = DRUMS[S0.drums],
        D = typeof D0 === 'function' ? D0(bi) : D0 || {},
        dv = S0.drumVol || 1;
      for (const [inst, steps] of Object.entries(D))
        for (const st0 of steps) {
          const st = typeof st0 === 'number' ? st0 : st0[0],
            acc = typeof st0 === 'number' ? 1 : st0[1];
          ev.push({
            b: b0 + st / 4,
            i: inst,
            m: inst === 'timp' ? r2 : inst === 'tom' ? st0[2] || 45 : 0,
            d: 0.2,
            v: (inst === 'kick' && S0.drums === 'heart' ? 0.7 : 1) * acc * (inst === 'hat' ? 1 : dv),
          });
        }
    });
    /* pads: voice each chord tone between G3 and F#4 */
    for (const e of ev)
      if (e.i === 'strings' && !e.part) {
        e.m = 55 + ((((e.m - 55) % 12) + 12) % 12);
      }
    if (S0.vol) {
      const DR = new Set(['kick', 'snare', 'hat', 'tom', 'crash', 'timp', 'click']);
      for (const e of ev) {
        const k =
          e.part === 'lead'
            ? 'lead'
            : e.part === 'harm2'
              ? 'harm2'
              : e.part === 'bass' || e.i === 'bass'
                ? 'bass'
                : DR.has(e.i)
                  ? 'drums'
                  : 'harm';
        const v = S0.vol[k];
        if (v != null) e.v *= v;
      }
    }
    if (S0.swing)
      for (const e of ev) {
        const bt = Math.floor(e.b + 1e-6),
          fr = e.b - bt;
        if (Math.abs(fr - 0.5) < 1e-6) {
          e.b = bt + 2 / 3;
          e.d = Math.max(0.2, e.d - 0.17);
        }
      }
    ev.sort((a, b) => a.b - b.b);
    return { ev, len: bars * 4, spb: 60 / S0.bpm, loop: S0.loop !== false };
  }
  const BUILT = {};
  const song = n => BUILT[n] || (BUILT[n] = build(n));
  function playEv(B, e, t, spb, out, send) {
    const f = mtof(e.m || 60);
    try {
      INST[e.i](B, t, f, e.d * spb, e.v, out, send, e);
    } catch (_) {
      errNote(_, 82);
    }
  }
  /* ---- the player: schedules a little ahead, loops, and cross-fades between songs ---- */
  let cur = null,
    want = null,
    override = null,
    overrideUntil = 0;
  function startSong(name) {
    if (!bus) return;
    const c = bus.c,
      t = c.currentTime;
    if (cur) {
      const g = cur.g;
      g.gain.setTargetAtTime(0, t, 0.25);
      setTimeout(() => {
        try {
          g.disconnect();
        } catch (_) {
          errNote(_, 83);
        }
      }, 1500);
      cur = null;
    }
    if (!name) return;
    const s = song(name),
      g = c.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(1, t + 0.05, 0.15);
    g.connect(bus.music);
    const send = c.createGain();
    send.gain.value = 0.55;
    g.connect(send);
    send.connect(bus.echoIn);
    cur = { name, s, g, send, start: t + 0.12, idx: 0, loopN: 0, done: false };
  }
  function pump() {
    if (!bus || !cur || cur.done) return;
    const c = bus.c,
      ahead = c.currentTime + 0.25,
      { s } = cur;
    for (let guard = 0; guard < 400; guard++) {
      const e = s.ev[cur.idx];
      if (!e) {
        cur.done = true;
        break;
      }
      const t = cur.start + (cur.loopN * s.len + e.b) * s.spb;
      if (t > ahead) break;
      if (t >= c.currentTime - 0.05) playEv(bus, e, t, s.spb, cur.g, cur.send);
      cur.idx++;
      if (cur.idx >= s.ev.length) {
        if (!s.loop) {
          cur.done = true;
          break;
        }
        cur.idx = 0;
        cur.loopN++;
      }
    }
  }
  /* ---- sound effects ---- */
  function tone(type, f0, f1, dur, vol, when, echo) {
    const c = bus.c,
      t = c.currentTime + (when || 0),
      g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    g.connect(bus.sfx);
    if (echo) g.connect(bus.sfxEcho);
    const o = c.createOscillator();
    if (type === 'p25') o.setPeriodicWave(bus.pulse25);
    else o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    o.connect(g);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function noise(dur, ftype, f0, f1, vol, when, q) {
    const c = bus.c,
      t = c.currentTime + (when || 0),
      s = c.createBufferSource();
    s.buffer = bus.noise;
    const fl = c.createBiquadFilter();
    fl.type = ftype;
    fl.frequency.setValueAtTime(f0, t);
    if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    if (q) fl.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(fl);
    fl.connect(g);
    g.connect(bus.sfx);
    s.start(t, Math.random() * 0.4);
    s.stop(t + dur + 0.02);
  }
  const arp = (notes, step, type, vol, len) =>
    notes.forEach((n, i) => tone(type || 'p25', mtof(n), 0, len || 0.18, vol || 0.12, i * step, true));
  const FX = {
    tick() {
      tone('p25', 1320, 0, 0.035, 0.05);
    },
    confirm() {
      tone('p25', 990, 0, 0.05, 0.06);
      tone('p25', 1480, 0, 0.07, 0.06, 0.045);
    },
    back() {
      tone('p25', 880, 0, 0.05, 0.05);
      tone('p25', 587, 0, 0.07, 0.05, 0.045);
    },
    buy() {
      tone('square', 1760, 0, 0.06, 0.06);
      tone('square', 2637, 0, 0.18, 0.06, 0.06, true);
    },
    sell() {
      tone('square', 1320, 0, 0.06, 0.06);
      tone('square', 1976, 0, 0.15, 0.06, 0.05, true);
    },
    hit() {
      noise(0.12, 'lowpass', 2400, 400, 0.35);
      tone('square', 180, 70, 0.09, 0.18);
    },
    crit() {
      noise(0.2, 'lowpass', 4000, 500, 0.45);
      tone('square', 220, 60, 0.16, 0.22);
      tone('triangle', 2200, 1800, 0.12, 0.08, 0.02, true);
    },
    miss() {
      noise(0.18, 'bandpass', 800, 3000, 0.12, 0, 1.5);
    },
    heal() {
      arp([72, 76, 79, 84, 88], 0.06, 'sine', 0.09, 0.35);
      noise(0.5, 'highpass', 6000, 9000, 0.03, 0.05);
    },
    boom() {
      noise(0.6, 'lowpass', 900, 60, 0.5);
      tone('sine', 90, 35, 0.5, 0.35);
    },
    summon() {
      tone('sawtooth', 80, 320, 1.0, 0.08, 0, true);
      arp([48, 55, 60, 64, 67], 0.12, 'triangle', 0.1, 0.8);
    },
    encounter() {
      noise(0.5, 'bandpass', 300, 4000, 0.25, 0, 1.2);
      arp([64, 67, 71, 76], 0.05, 'p25', 0.07, 0.12);
    },
    chest() {
      arp([67, 72, 76, 79, 84], 0.08, 'p25', 0.08, 0.25);
      tone('triangle', mtof(84), 0, 0.6, 0.06, 0.4, true);
    },
    door() {
      tone('sine', 120, 70, 0.18, 0.25);
      noise(0.12, 'lowpass', 600, 200, 0.15);
    },
    levelup() {
      arp([60, 64, 67, 72, 64, 67, 72, 76, 79, 84], 0.07, 'p25', 0.08, 0.2);
    },
    splash() {
      noise(0.45, 'lowpass', 2500, 300, 0.3);
      noise(0.25, 'highpass', 3000, 6000, 0.08, 0.05);
    },
    bite() {
      tone('sine', 1568, 0, 0.08, 0.12);
      tone('sine', 1568, 0, 0.08, 0.12, 0.12);
    },
    catch() {
      arp([72, 76, 79, 84], 0.07, 'p25', 0.09, 0.22);
    },
    cast(col) {
      col = (col || '').toLowerCase();
      const r = parseInt(col.slice(1, 3), 16) || 128,
        b = parseInt(col.slice(5, 7), 16) || 128;
      const gg = parseInt(col.slice(3, 5), 16) || 128;
      if (r > 200 && gg > 200 && b < 120) {
        FX.zap();
        return;
      }
      if (r > 200 && b < 120) {
        noise(0.55, 'bandpass', 600, 2200, 0.22, 0, 1);
        tone('sawtooth', 110, 220, 0.4, 0.06, 0, true);
      } /* fire */ else if (b > 200 && r < 170) {
        arp([96, 91, 98, 94], 0.05, 'sine', 0.07, 0.3);
        noise(0.3, 'highpass', 5000, 8000, 0.05);
      } /* ice / water */ else if (r > 200 && b > 200) {
        arp([84, 88, 91, 96], 0.05, 'triangle', 0.07, 0.35);
      } /* holy */ else {
        tone('triangle', 440, 1760, 0.35, 0.07, 0, true);
        noise(0.3, 'highpass', 4000, 7000, 0.04, 0.05);
      }
    },
    /* v3.156.2: a thunderclap: a sharp crack, a deep bass boom with rolling rumble, and a crash cymbal ringing out */
    thunder(light) {
      const c = bus.c,
        t = c.currentTime;
      noise(0.07, 'highpass', 2500, 0, light ? 0.35 : 0.55); /* the crack */
      {
        const s = c.createBufferSource();
        s.buffer = bus.noise;
        s.loop = true;
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 4800;
        const pk = c.createBiquadFilter();
        pk.type = 'peaking';
        pk.frequency.value = 8000;
        pk.gain.value = 6;
        const g = c.createGain();
        const v = light ? 0.12 : 0.22;
        g.gain.setValueAtTime(v, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + (light ? 0.7 : 1.8));
        s.connect(hp);
        hp.connect(pk);
        pk.connect(g);
        g.connect(bus.sfx);
        g.connect(bus.sfxEcho);
        s.start(t, Math.random() * 0.5);
        s.stop(t + 1.9);
      } /* crash cymbal */
      if (light) return;
      {
        const o = c.createOscillator(),
          g = c.createGain();
        o.frequency.setValueAtTime(62, t);
        o.frequency.exponentialRampToValueAtTime(32, t + 1.1);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.55, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
        o.connect(g);
        g.connect(bus.sfx);
        o.start(t);
        o.stop(t + 1.35);
      } /* bass boom */
      {
        const s = c.createBufferSource();
        s.buffer = bus.noise;
        s.loop = true;
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(420, t);
        lp.frequency.exponentialRampToValueAtTime(70, t + 1.8);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.5, t + 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, t + 2);
        const tr = c.createOscillator(),
          tg = c.createGain();
        tr.frequency.value = 7;
        tg.gain.value = 0.15;
        tr.connect(tg);
        tg.connect(g.gain);
        s.connect(lp);
        lp.connect(g);
        g.connect(bus.sfx);
        s.start(t, Math.random() * 0.5);
        s.stop(t + 2.05);
        tr.start(t);
        tr.stop(t + 2.05);
      }
    } /* rolling rumble */,
    zap() {
      const c = bus.c,
        t = c.currentTime,
        o = c.createOscillator(),
        g = c.createGain(),
        tr = c.createOscillator(),
        tg = c.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(90, t);
      o.frequency.linearRampToValueAtTime(180, t + 0.45);
      tr.frequency.value = 34;
      tg.gain.value = 0.05;
      tr.connect(tg);
      tg.connect(g.gain);
      g.gain.setValueAtTime(0.06, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      o.connect(g);
      g.connect(bus.sfx);
      o.start(t);
      o.stop(t + 0.6);
      tr.start(t);
      tr.stop(t + 0.6);
      for (let k = 0; k < 6; k++) noise(0.025, 'highpass', 5000, 0, 0.12, k * 0.07 + 0.05);
    },
    /* v3.150.1: walking into a fight: two bright stings with the white flashes, a glassy shatter as the screen breaks up,
       a swirling dive while it pixelates to black, and a deep hit as the battle opens */
    transition() {
      const c = bus.c,
        T0 = c.currentTime;
      /* v3.150.2: all air: a whoosh = noise through a moving band filter, swelling and panning */
      const whoosh = (t0, dur, f0, fpk, f1, vol, q, pan0, pan1, swirl) => {
        const t = T0 + t0,
          s = c.createBufferSource();
        s.buffer = bus.noise;
        s.loop = true;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = q;
        bp.frequency.setValueAtTime(f0, t);
        bp.frequency.exponentialRampToValueAtTime(fpk, t + dur * 0.55);
        bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.5);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        const p = c.createStereoPanner ? c.createStereoPanner() : null;
        s.connect(bp);
        bp.connect(g);
        if (p) {
          p.pan.setValueAtTime(pan0, t);
          p.pan.linearRampToValueAtTime(pan1, t + dur);
          if (swirl) {
            const l = c.createOscillator(),
              lg = c.createGain();
            l.frequency.setValueAtTime(2, t);
            l.frequency.linearRampToValueAtTime(9, t + dur);
            lg.gain.value = 0.7;
            l.connect(lg);
            lg.connect(p.pan);
            l.start(t);
            l.stop(t + dur + 0.05);
          }
          g.connect(p);
          p.connect(bus.sfx);
          p.connect(bus.sfxEcho);
        } else {
          g.connect(bus.sfx);
          g.connect(bus.sfxEcho);
        }
        s.start(t, Math.random() * 0.5);
        s.stop(t + dur + 0.05);
      };
      whoosh(0, 0.2, 500, 4200, 1800, 0.5, 1.2, -0.6, 0.6, false); /* with the first flash */
      whoosh(0.17, 0.2, 600, 5200, 2000, 0.5, 1.2, 0.6, -0.6, false); /* with the second flash */
      whoosh(0.32, 0.74, 240, 3800, 140, 0.85, 1.4, 0, 0, true); /* the big swirling rush into the dark */
      whoosh(0.32, 0.74, 120, 700, 60, 0.5, 0.8, 0, 0, false); /* its low body */
      noise(0.45, 'lowpass', 500, 50, 0.3, 1.02);
      tone('sine', 90, 40, 0.45, 0.22, 1.02);
    },
  };
  let lastFx = {};
  function fx(name, arg) {
    if (!bus || O.mute || !O.sfx || !FX[name]) return;
    const now = performance.now();
    if (now - (lastFx[name] || 0) < (name === 'thunder' ? 70 : 45)) return;
    lastFx[name] = now;
    try {
      FX[name](arg);
    } catch (_) {
      errNote(_, 84);
    }
  }
  /* ---- start up on the first tap (browsers keep audio silent until then) ---- */
  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      bus = makeBus(ctx);
      applyVol();
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  ['pointerdown', 'keydown', 'touchend'].forEach(ev =>
    document.addEventListener(ev, wake, { capture: true, passive: true })
  );
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });
  setInterval(() => {
    if (!bus) return;
    const now = performance.now();
    let w = override && now < overrideUntil ? override : want;
    if (override && now >= overrideUntil) override = null;
    if (O.mute || !O.music) w = null;
    if ((cur && cur.name) !== w && !(cur && !w && cur.done)) {
      startSong(w);
    }
    pump();
  }, 60);
  return {
    fx,
    O,
    save: () => {
      save();
      applyVol();
    },
    music(name) {
      want = name;
    },
    /* v3.225: songs written at the piano */
    define(k, d) {
      SONGS[k] = d;
      delete BUILT[k];
    },
    has: k => !!SONGS[k],
    songDef: k => SONGS[k] && JSON.parse(JSON.stringify(SONGS[k])),
    drumPat(k, bi) {
      const D0 = DRUMS[k],
        D = typeof D0 === 'function' ? D0(bi) : D0 || {},
        o = {};
      for (const [i, st] of Object.entries(D))
        o[i] = st.map(x => (typeof x === 'number' ? [x, 1] : [x[0], x[1], x[2]]));
      return o;
    },
    defDrums(k, bars) {
      DRUMS[k] = bi => bars[bi % bars.length] || {};
      for (const n in BUILT) if (SONGS[n] && SONGS[n].drums === k) delete BUILT[n];
    },
    note(i, m, d) {
      if (!bus) return;
      try {
        playEv(bus, { i, m, d: d || 0.6, v: 1 }, bus.c.currentTime + 0.01, 0.5, bus.music, bus.echoIn);
      } catch (_) {
        errNote(_, 85);
      }
    },
    pos() {
      if (!bus || !cur) return null;
      const b = (bus.c.currentTime - cur.start) / cur.s.spb;
      return { name: cur.name, beat: b < 0 ? -1 : b % cur.s.len };
    },
    jingle(name, ms) {
      override = name;
      overrideUntil = performance.now() + (ms || 4000);
    },
    get playing() {
      return cur && cur.name;
    },
    /* render a song offline (used to check levels and to make preview files) */
    async render(name, secs) {
      const sr = 44100,
        oc = new OfflineAudioContext(2, sr * secs, sr),
        B = makeBus(oc);
      B.music.gain.value = 0.6 * 0.25;
      B.sfx.gain.value = 1;
      const s = song(name),
        g = oc.createGain();
      g.connect(B.music);
      const send = oc.createGain();
      send.gain.value = 0.55;
      g.connect(send);
      send.connect(B.echoIn);
      for (let n = 0; ; n++) {
        let any = false;
        for (const e of s.ev) {
          const t = 0.05 + (n * s.len + e.b) * s.spb;
          if (t < secs - 0.2) {
            any = true;
            playEv(B, e, t, s.spb, g, send);
          }
        }
        if (!any || !s.loop) break;
      }
      const buf = await oc.startRendering();
      return buf;
    },
    async renderFx(name, secs, arg) {
      const sr = 44100,
        oc = new OfflineAudioContext(2, sr * secs, sr),
        B = makeBus(oc);
      B.music.gain.value = 0;
      B.sfx.gain.value = 0.7 * 0.7;
      const old = bus;
      bus = B;
      try {
        FX[name](arg);
      } finally {
        bus = old;
      }
      return oc.startRendering();
    },
    songs: Object.keys(SONGS),
  };
})();
// #region which song fits where the party is
/* which song fits where the party is */
function sndPick() {
  try {
    if (typeof titleOv !== 'undefined' && !titleOv.hidden) return 'title';
    if (S.scene === 'trans' && performance.now() - sndTrans < 1600) return null;
    if (S.flags && S.flags.solo && S.scene !== 'battle') return 'sneak';
    if (S.scene === 'battle') {
      const boss = (S.foes || []).some(f => {
        const m = MON[f.kind] || {};
        return f.kind === 'wyrm' || m.boss || m.big;
      });
      return boss ? 'boss' : S.btSong || 'battle';
    }
    if (S.scene === 'map' && S.flags && S.flags.ship && S.flags.ship.boarded) return 'skyride';
    if (S.scene === 'map' || S.scene === 'fish') return isNight() ? 'night' : 'overworld';
    if (S.scene === 'castle' && IM) {
      const id = IM.id,
        M = MAPS[id] || {};
      if (id === 'farm' || M.parent === 'farm' || /^farm/.test(id)) return 'homestead';
      if (M.dungeon) return 'dungeon';
      return 'town';
    }
    return SND.playing || null;
  } catch (e) {
    return null;
  }
}
setInterval(() => {
  if (S && !(S.scene === 'battle' && S.over)) SND.music(sndPick());
}, 400);
// #endregion
// #region hooks into the game
/* ---- hooks into the game ---- */
hook(
  'pop',
  'v3.150: hooks into the game',
  p0 =>
    function (x, y, text, cls) {
      const r = p0.apply(this, arguments);
      if (S.scene === 'battle') {
        const c = cls || '';
        if (c === 'miss') SND.fx('miss');
        else if (/crit/.test(c)) SND.fx('crit');
        else if (!c && /^\d/.test(String(text))) SND.fx('hit');
      }
      return r;
    }
);
hook(
  'castPose',
  'v3.150: hooks into the game',
  cp =>
    function (h, col, ms) {
      SND.fx('cast', col);
      return cp.apply(this, arguments);
    }
);
hook(
  'summonIntro',
  'v3.150: hooks into the game',
  si =>
    function (col) {
      SND.fx('summon');
      return si.apply(this, arguments);
    }
);
{
  let lastBolt = 0;
  const bf = boltFx;
  boltFx = function () {
    if (S.scene === 'battle') {
      const now = performance.now();
      SND.fx('thunder', now - lastBolt < 260);
      lastBolt = now;
    }
    return bf.apply(this, arguments);
  };
}
hook(
  'healFx',
  'v3.150: hooks into the game',
  hf =>
    function (h) {
      SND.fx('heal');
      return hf.apply(this, arguments);
    }
);
hook(
  'shake',
  'v3.150: hooks into the game',
  sk =>
    function () {
      if (S.scene === 'battle') SND.fx('boom');
      return sk.apply(this, arguments);
    }
);
let sndTrans = 0;
hook(
  'startBattle',
  'v3.150: hooks into the game',
  sb =>
    function () {
      if (performance.now() - sndTrans > 2000) SND.fx('encounter');
      return sb.apply(this, arguments);
    }
);
hook(
  'encounter',
  'v3.150: hooks into the game',
  en =>
    function () {
      sndTrans = performance.now();
      SND.fx('transition');
      return en.apply(this, arguments);
    }
);
hook(
  'dungeonEncounter',
  'v3.150: hooks into the game',
  de =>
    function () {
      sndTrans = performance.now();
      SND.fx('transition');
      return de.apply(this, arguments);
    }
);
let sndLv = false;
hook(
  'gainExp',
  'v3.150: hooks into the game',
  ge =>
    function (h, n, ups) {
      const l0 = h.lv;
      const r = ge.apply(this, arguments);
      if (h.lv > l0) sndLv = true;
      return r;
    }
);
hook(
  'showOver',
  'v3.150: hooks into the game',
  so =>
    function (win) {
      SND.jingle(win ? 'victory' : 'defeat', win ? 5200 : 6000);
      SND.music(null);
      if (win && sndLv) setTimeout(() => SND.fx('levelup'), 1900);
      sndLv = false;
      return so.apply(this, arguments);
    }
);
hook(
  'enterInterior',
  'v3.150: hooks into the game',
  ei =>
    function () {
      if (S.scene === 'castle' || S.scene === 'map') SND.fx('door');
      return ei.apply(this, arguments);
    }
);
hook(
  'fishCast',
  'v3.150: hooks into the game',
  fc =>
    function (x) {
      const r = fc.apply(this, arguments);
      setTimeout(() => SND.fx('splash'), 450);
      return r;
    }
);
{
  let fs = null;
  setInterval(() => {
    const F = S && S.fishing,
      st = F && F.state;
    if (st !== fs) {
      if (st === 'bite') SND.fx('bite');
      if (st === 'land') SND.fx('catch');
      fs = st;
    }
  }, 80);
}
hook(
  'campScene',
  'v3.150: hooks into the game',
  cs =>
    function (ms) {
      SND.jingle('camp', Math.max(ms || 0, 7200) + 400);
      return cs.apply(this, arguments);
    }
);
// #endregion
// #region menus: a tick for buttons, a lower blip for Back, coins when gold changes hands
/* menus: a tick for buttons, a lower blip for Back, coins when gold changes hands */
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('button,a.btn');
    if (!b || b.disabled) return;
    const g0 = S && S.gil,
      txt = (b.textContent || '').trim();
    const back =
      /^(back|close|cancel|✕|×)/i.test(txt) ||
      /Close$/.test(b.id || '') ||
      b.dataset.o === 'close' ||
      b.classList.contains('x');
    setTimeout(() => {
      const g1 = S && S.gil;
      if (g1 < g0) SND.fx('buy');
      else if (g1 > g0) SND.fx('sell');
      else SND.fx(back ? 'back' : 'tick');
    }, 0);
  },
  true
);

// #endregion
// #region v3.153: hold your thumb on an enemy in battle and every hero you control…
/* v3.153: hold your thumb on an enemy in battle and every hero you control Fights that enemy as soon as their turn comes */
{
  const HF = { on: false, id: null, x: 0, y: 0, t0: 0, said: false, foe: null };
  const pt = e => {
    const { fx, fy } = stageXY(e);
    return { x: fx * W, y: fy * H };
  };
  document.addEventListener(
    'pointerdown',
    e => {
      if (S.scene !== 'battle' || S.over || !e.isPrimary) return;
      if (e.target.closest('button,.sheet:not([hidden])')) return;
      const r = cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      const p = pt(e),
        i = foeAt(p.x, p.y);
      if (i < 0) return;
      Object.assign(HF, { on: true, id: e.pointerId, x: p.x, y: p.y, t0: performance.now(), foe: S.foes[i] });
    },
    { capture: true }
  );
  {
    window.__HF = HF;
  }
  document.addEventListener(
    'pointermove',
    e => {
      if (!HF.on || e.pointerId !== HF.id) return;
      const p = pt(e);
      HF.x = p.x;
      HF.y = p.y;
    },
    { capture: true, passive: true }
  );
  const stop = e => {
    if (HF.on && (!e || e.pointerId === HF.id)) HF.on = false;
  };
  ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, stop, { capture: true }));
  window.addEventListener('blur', () => stop());
  setInterval(() => {
    if (!HF.on) return;
    if (S.scene !== 'battle' || S.over) {
      HF.on = false;
      return;
    }
    if (performance.now() - HF.t0 < 280) return;
    const i = foeAt(HF.x, HF.y);
    if (i < 0) return;
    const foe = S.foes[i];
    if (!foe || foe.dead) return;
    HF.foe = foe;
    const m = S.menu,
      h = m && m.hero;
    if (!h || h.ko || h.stone) return;
    if (m.view !== 'root' && !(m.view === 'foe' && m.pending && m.pending.kind === 'fight')) return;
    const fb = cmdEl.querySelector('button.opt[data-a="fight"]');
    if (m.view === 'root' && (!fb || fb.disabled)) return;
    if (!tRing.hidden) closeRing();
    queueHero(h, 'fight', null, null, foe);
    try {
      navigator.vibrate && navigator.vibrate(12);
    } catch (_) {
      errNote(_, 86);
    }
    if (!HF.said) {
      HF.said = true;
      say(`Holding on the ${foe.label || 'enemy'}: everyone fights it.`);
    }
  }, 80);
  {
    const sb = startBattle;
    startBattle = function () {
      HF.on = false;
      HF.said = false;
      return sb.apply(this, arguments);
    };
  }
}

// #endregion
// #region v3.154: Customize: pick the floor for each Hero's Diner
/* v3.154: Customize: pick the floor for each Hero's Diner */
const DFLOORS = {
  wood: { n: 'Original oak boards', d: 'The plank floor the diner came with.', cost: 0 },
  A: { n: 'Classic checker', d: 'Black and white diner tiles.', cost: 800 },
  B: { n: 'Cherry checker', d: 'Red and cream tiles.', cost: 800 },
  C: { n: 'Terracotta', d: 'Warm clay tiles with pale grout.', cost: 900 },
  D: { n: 'Herringbone oak', d: 'Zig-zag wooden parquet.', cost: 1200 },
  E: { n: 'Harlequin', d: 'Teal and cream diamonds.', cost: 1000 },
  F: { n: 'Flagstone', d: 'Gray stone slabs.', cost: 1000 },
};
function dFloorPaint(k, tx, ty, f) {
  if (k === 'A' || k === 'B') {
    const a = k === 'A' ? ['#1e1e24', '#ecebe4'] : ['#b8323a', '#f2e6cf'];
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) f(a[(x + y) % 2], x * 8, y * 8, 8, 8);
    f('rgba(0,0,0,.12)', 0, 0, 16, 1);
    return true;
  }
  if (k === 'C') {
    f('#d9cdb8', 0, 0, 16, 16);
    for (let y = 0; y < 2; y++)
      for (let x = 0; x < 2; x++) {
        f((tx + ty + x + y) % 3 ? '#b8643c' : '#a85a34', x * 8 + 1, y * 8 + 1, 7, 7);
        f('#c87850', x * 8 + 1, y * 8 + 1, 7, 1);
      }
    return true;
  }
  if (k === 'D') {
    f('#8a5a30', 0, 0, 16, 16);
    for (let i = 0; i < 4; i++) {
      const o = i * 4,
        c = (i + tx) % 2 ? '#b07a44' : '#a06c3a';
      for (let j = 0; j < 8; j++) {
        f(c, (o + j) % 16, j, 1, 1);
        f(c, (o + j + 1) % 16, j, 1, 1);
        f(c, (o + 16 - j) % 16, 8 + j, 1, 1);
        f(c, (o + 15 - j) % 16, 8 + j, 1, 1);
      }
    }
    for (let y = 0; y < 16; y += 4) f('rgba(60,30,10,.25)', 0, y, 16, 1);
    return true;
  }
  if (k === 'E') {
    f('#efe4c8', 0, 0, 16, 16);
    const c = (tx + ty) % 2 ? '#2a8a82' : '#1f6e68';
    for (let j = 0; j < 8; j++) {
      f(c, 8 - j, j, j * 2, 1);
      f(c, 1 + j, 8 + j, 14 - j * 2, 1);
    }
    return true;
  }
  if (k === 'F') {
    f('#5e6066', 0, 0, 16, 16);
    const sh = ['#9a9ca2', '#8a8c92', '#a6a8ae'];
    f(sh[(tx + ty) % 3], 1, 1, tx % 2 ? 9 : 14, 6);
    if (tx % 2) f(sh[(tx + ty + 1) % 3], 11, 1, 4, 6);
    f(sh[(tx + 2 * ty) % 3], 1, 8, 6, 7);
    f(sh[(tx + ty + 2) % 3], 8, 8, 7, 7);
    return true;
  }
  return false;
}
function dinerFloorTile(tx, ty, f) {
  const D = IM && IM.dinerTown && dinerOf(IM.dinerTown);
  return !!(D && D.floor && D.floor !== 'wood' && dFloorPaint(D.floor, tx, ty, f));
}
hook(
  'drawExtraTile',
  'v3.150: v3.154: Customize: pick the floor for each…',
  deF =>
    function (t, tx, ty, f, ch) {
      if (t === 'u' && IM && IM.dinerTown && dinerFloorTile(tx, ty, f)) return;
      return deF(t, tx, ty, f, ch);
    }
);
const dFloorPrev = {};
function dFloorImg(k) {
  if (dFloorPrev[k]) return dFloorPrev[k];
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 32;
  const x = c.getContext('2d');
  for (let ty = 0; ty < 2; ty++)
    for (let tx = 0; tx < 3; tx++) {
      const f = (col, a, b, w, h) => {
        x.fillStyle = col;
        x.fillRect(tx * 16 + a, ty * 16 + b, w, h);
      };
      if (!dFloorPaint(k, tx, ty, f)) {
        f('#a8743e', 0, 0, 16, 16);
        for (const y of [0, 4, 8, 12]) f('#8a5a2e', 0, y + 3, 16, 1);
        f('#6a4422', (tx * 5 + ty * 7) % 16, 0, 1, 16);
      }
    }
  return (dFloorPrev[k] = c.toDataURL());
}
function dinerDecor(t, D) {
  const cur = D.floor || 'wood',
    own = new Set(['wood', ...(D.floors || [])]);
  return (
    '<p class="lab">Floor</p>' +
    Object.entries(DFLOORS)
      .map(([k, o]) => {
        const on = k === cur,
          have = own.has(k);
        const btn = on
          ? '<span class="dfl-on">Installed</span>'
          : `<button type="button" class="btn sm" data-dfloor="${k}"${!have && S.gil < o.cost ? ' disabled' : ''}>${have ? 'Install' : `Buy · ${fmtG(o.cost)}`}</button>`;
        return `<div class="srow dfl${on ? ' sel' : ''}"><img class="dflimg" src="${dFloorImg(k)}" alt=""><div class="sinfo"><b>${esc(o.n)}</b><small>${esc(o.d)}${have && !on && k !== 'wood' ? ' Owned.' : ''}</small></div><div class="sbuy">${btn}</div></div>`;
      })
      .join('') +
    '<p class="tip">Each floor is bought once per diner, and you can switch back and forth for free after that.</p>'
  );
}
hook(
  'drawDiner',
  'v3.150: v3.154: Customize: pick the floor for each…',
  dd =>
    function () {
      dd();
      if (!DUI || DUI.all || DUI.larder || DUI.tab !== 'decor') return;
      const t = DUI.t,
        D = dinerOf(t);
      if (!D) return;
      $('dMsg').textContent = DUI.note || `Choose how the ${MAPS[t].name} diner looks.`;
      $('dList').innerHTML = dinerDecor(t, D);
    }
);
dOv.addEventListener('click', e => {
  const b = e.target.closest('[data-dfloor]');
  if (!b) return;
  const t = DUI.t,
    D = dinerOf(t),
    k = b.dataset.dfloor,
    o = DFLOORS[k];
  if (!D || !o) return;
  const own = new Set(['wood', ...(D.floors || [])]);
  if (!own.has(k)) {
    if (S.gil < o.cost) return;
    S.gil -= o.cost;
    D.floors = [...(D.floors || []), k];
    if (typeof finRec === 'function') {
    }
  }
  D.floor = k;
  DUI.note = `${o.n} installed in the ${MAPS[t].name} diner.`;
  saveGame();
  if (IM && IM.dinerTown === t) {
    IM.grid = IM.build();
    CASTLE = IM.grid;
    drawCastleTex();
  }
  drawDiner();
  renderMenu();
});

// #endregion
// #region v3.157: the aviary sign runs the aviary: breeders kept, sending extras,…
/* v3.157: the aviary sign runs the aviary: breeders kept, sending extras, buying pairs */
function harpSign() {
  const R = harpies(),
    k = harpKeep(),
    can = S.gil >= HARP_PAIR && R.n < HARP_CAP - 1,
    per = Math.max(1, Math.floor(k * 0.25));
  return askChoice(
    `Harpy Aviary · ${R.n} of ${HARP_CAP} harpies · keeping ${k} breeders.${R.auto ? ` Each morning anything over ${k} goes to the larder as Harpy Wing, about ${per} a day once the cages hold ${k}.` : ' Extras are staying in the cages.'}${R.got ? ` ${R.got} sent so far.` : ''}`,
    [
      `Keep more breeders (+2 → ${Math.min(HARP_KEEP_MAX, k + 2)})`,
      `Keep more breeders (+10 → ${Math.min(HARP_KEEP_MAX, k + 10)})`,
      `Keep fewer breeders (−2 → ${Math.max(2, k - 2)})`,
      `Keep fewer breeders (−10 → ${Math.max(2, k - 10)})`,
      R.auto ? 'Stop sending extras' : `Send extras over ${k} each morning`,
      can ? `Buy a breeding pair · ${fmtG(HARP_PAIR)}` : `Buy a breeding pair · ${fmtG(HARP_PAIR)} (can’t now)`,
      'Done',
    ]
  ).then(c => {
    const set = n => {
      R.keep = Math.max(2, Math.min(HARP_KEEP_MAX, n));
      saveGame();
      return harpSign();
    };
    if (c === 0) return set(k + 2);
    if (c === 1) return set(k + 10);
    if (c === 2) return set(k - 2);
    if (c === 3) return set(k - 10);
    if (c === 4) {
      R.auto = !R.auto;
      saveGame();
      return harpSign();
    }
    if (c === 5) {
      if (can) harpyBuy();
      return harpSign();
    }
  });
}

// #endregion
// #region v3.158: manage the animals straight from the Homestead ledger: Coop, Barn,…
/* v3.158: manage the animals straight from the Homestead ledger: Coop, Barn, Rabbitry and Aviary each get a Manage panel */
let lmNote = '';
function lmRefresh() {
  if (IM && ['farm', 'coop', 'barn', 'rabbitry', 'aviary'].includes(IM.id) && MAPS[IM.id]) NPCS = MAPS[IM.id].npcs;
}
function lmPanel(tab) {
  const F = farm(),
    B = F.built,
    A = F.animals,
    b = (lab, act, dis) =>
      `<button type="button" class="btn sm" data-lm="${act}"${dis ? ' disabled' : ''}>${lab}</button>`;
  const row = (n, info, btns) =>
    `<div class="lmrow"><div class="lmhd"><b>${esc(n)}</b> <small>${info}</small></div>${btns ? `<div class="lmbtns">${btns}</div>` : ''}</div>`;
  const ani = k => {
    const a = ANIMALS[k],
      home = B[a.home],
      cap = a.home === 'coop' ? COOP_CAP : BARN_CAP,
      n = A[k] || 0,
      room = cap - n,
      ten = Math.min(10, Math.max(1, room));
    if (!home) return row(a.n, `Needs a ${BUILD[a.home].n}`, '');
    return row(
      a.n,
      `${n} of ${cap} · buy ${fmtG(a.cost)} · Bobby pays ${fmtG(Math.round(a.cost * 0.6))}`,
      b(`Buy 1`, `ani:${k}:1`, room < 1 || S.gil < a.cost) +
        b(`Buy ${ten}`, `ani:${k}:${ten}`, room < 1 || S.gil < a.cost * ten) +
        b('Sell 1', `sell:${k}:1`, n < 1) +
        b('Sell 10', `sell:${k}:10`, n < 10)
    );
  };
  let h = '';
  if (tab === 'coop') h = ani('chicken');
  else if (tab === 'barn') h = ani('cow') + ani('sheep');
  else if (tab === 'rabbit') {
    if (!B.rabbitry) return '';
    const R = rabbits(),
      k = rabKeep();
    h =
      row(
        'Breeders kept',
        `${k} (2 to ${RAB_KEEP_MAX}) · about ${Math.floor(k * 0.5)} Hare Haunch a day`,
        b('−10', 'rk:-10', k <= 2) +
          b('−2', 'rk:-2', k <= 2) +
          b('+2', 'rk:2', k >= RAB_KEEP_MAX) +
          b('+10', 'rk:10', k >= RAB_KEEP_MAX)
      ) +
      row(
        'Sending extras',
        R.auto ? `On: everything over ${k} goes to the larder each morning` : 'Off: the hutches fill up',
        b(R.auto ? 'Stop sending' : 'Send extras', 'rauto')
      ) +
      row(
        'Rabbits',
        `${R.n} of ${RAB_CAP}`,
        b(`Buy a pair · ${fmtG(RAB_PAIR)}`, 'rbuy', S.gil < RAB_PAIR || R.n >= RAB_CAP - 1)
      );
  } else if (tab === 'aviary') {
    if (!B.aviary) return '';
    const R = harpies(),
      k = harpKeep();
    h =
      row(
        'Breeders kept',
        `${k} (2 to ${HARP_KEEP_MAX}) · about ${Math.max(1, Math.floor(k * 0.25))} Harpy Wing a day`,
        b('−10', 'hk:-10', k <= 2) +
          b('−2', 'hk:-2', k <= 2) +
          b('+2', 'hk:2', k >= HARP_KEEP_MAX) +
          b('+10', 'hk:10', k >= HARP_KEEP_MAX)
      ) +
      row(
        'Sending extras',
        R.auto ? `On: everything over ${k} goes to the larder each morning` : 'Off: the cages fill up',
        b(R.auto ? 'Stop sending' : 'Send extras', 'hauto')
      ) +
      row(
        'Harpies',
        `${R.n} of ${HARP_CAP}`,
        b(`Buy a pair · ${fmtG(HARP_PAIR)}`, 'hbuy', S.gil < HARP_PAIR || R.n >= HARP_CAP - 1)
      );
  } else return '';
  return `<details class="repsec lmpanel" open><summary><span class="lab">Manage</span><span class="repcnt">${fmtG(S.gil)} on hand</span></summary>${lmNote ? `<p class="lmnote">${esc(lmNote)}</p>` : ''}<div class="slist">${h}</div></details>`;
}
hook(
  'drawLedger',
  'v3.150: v3.158: manage the animals straight from the…',
  dl2 =>
    function () {
      dl2();
      try {
        const p = lmPanel(lTab);
        if (p) $('lBody').insertAdjacentHTML('afterbegin', p);
      } catch (e) {
        console.warn(e);
      }
    }
);
lOv.addEventListener(
  'click',
  e => {
    const bt = e.target.closest('[data-lm]');
    if (!bt || bt.disabled) return;
    e.stopPropagation();
    const F = farm(),
      [act, k, nq] = bt.dataset.lm.split(':'),
      n = +nq || 0;
    if (act === 'ani') {
      const a = ANIMALS[k],
        room = (a.home === 'coop' ? COOP_CAP : BARN_CAP) - (F.animals[k] || 0),
        q = Math.min(n, room);
      if (q > 0 && S.gil >= a.cost * q) {
        S.gil -= a.cost * q;
        F.animals[k] = (F.animals[k] || 0) + q;
        lmNote = `Bought ${q} ${a.n.toLowerCase()}${q > 1 && k !== 'sheep' ? 's' : ''}.`;
      }
    } else if (act === 'sell') {
      const a = ANIMALS[k],
        q = Math.min(n, F.animals[k] || 0);
      if (q > 0) {
        F.animals[k] -= q;
        const g = Math.round(a.cost * 0.6) * q;
        S.gil += g;
        F.earned = (F.earned || 0) + g;
        lmNote = `Sold ${q} ${a.n.toLowerCase()}${q > 1 && k !== 'sheep' ? 's' : ''} to Bobby for ${fmtG(g)}.`;
      }
    } else if (act === 'rk') {
      const R = rabbits();
      R.keep = Math.max(2, Math.min(RAB_KEEP_MAX, rabKeep() + +k));
      lmNote = `The rabbitry will keep ${R.keep} breeders.`;
    } else if (act === 'rauto') {
      const R = rabbits();
      R.auto = !R.auto;
      lmNote = R.auto
        ? 'Extra rabbits will go to the larder each morning.'
        : 'The rabbits will be left to fill the hutches.';
    } else if (act === 'rbuy') {
      const R = rabbits();
      if (S.gil >= RAB_PAIR && R.n < RAB_CAP - 1) {
        S.gil -= RAB_PAIR;
        R.n = Math.min(RAB_CAP, R.n + 2);
        lmNote = 'A pair of rabbits hops into the rabbitry.';
      }
    } else if (act === 'hk') {
      const R = harpies();
      R.keep = Math.max(2, Math.min(HARP_KEEP_MAX, harpKeep() + +k));
      lmNote = `The aviary will keep ${R.keep} breeders.`;
    } else if (act === 'hauto') {
      const R = harpies();
      R.auto = !R.auto;
      lmNote = R.auto
        ? 'Extra harpies will go to the larder each morning.'
        : 'The harpies will be left to fill the cages.';
    } else if (act === 'hbuy') {
      if (harpyBuy()) lmNote = 'A pair of harpies screeches its way into the aviary.';
    }
    lmRefresh();
    saveGame();
    renderMenu();
    const sc = $('lBody').scrollTop;
    drawLedger();
    $('lBody').scrollTop = sc;
  },
  true
);
hook(
  'openLedger',
  'v3.150: v3.158: manage the animals straight from the…',
  ol =>
    function () {
      lmNote = '';
      return ol.apply(this, arguments);
    }
);
// #endregion
