/* ================= v3.225 – v3.226: the songwriter's piano — pick chords, backing, bass, drums and tempo, let it write a
   tune or write your own, record from the keys, and keep a songbook =================
   One file since v3.260. It grew over three releases (the piano, then the drum track, then the grown-up sheet with every
   part editable), each of which replaced most of the one before; the replaced versions have been removed. */
const PC_LEADS = [
  ['piano', 'Piano'],
  ['flute', 'Flute'],
  ['panflute', 'Pan Flute'],
  ['musicbox', 'Music Box'],
  ['harp', 'Harp'],
  ['pluck', 'Lute'],
  ['guitar', 'Guitar'],
  ['banjo', 'Banjo'],
  ['accordion', 'Accordion'],
  ['brass', 'Brass'],
  ['strings', 'Strings'],
  ['pulse', 'Chiptune'],
];
const PC_HARM = [
  ['none', 'None'],
  ['pad', 'Strings pad'],
  ['arp', 'Arpeggio'],
  ['stab', 'Stabs'],
  ['chop', 'Rhythm guitar'],
  ['roll', 'Banjo roll'],
];
const PC_BASS = [
  ['none', 'None'],
  ['long', 'Long notes'],
  ['walk', 'Walking'],
  ['oom', 'Oom-pah'],
  ['boogie', 'Boogie'],
  ['tiptoe', 'Tiptoe'],
  ['drive', 'Driving'],
];
const PC_DRUMS = [
  ['none', 'None'],
  ['light', 'Light'],
  ['brush', 'Brushes'],
  ['march', 'March'],
  ['shuffle', 'Shuffle'],
  ['heart', 'Heartbeat'],
  ['sneak', 'Sneaky'],
  ['battle', 'Battle'],
  ['battle2', 'Battle II'],
  ['timp', 'Timpani'],
];
const PC_ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const PC_MAX = 10; /* songs in the songbook */
const pcSongs = () => (S.flags.songs = S.flags.songs || []);
const pcNew = () => ({
  id: Date.now().toString(36),
  name: 'Untitled Tune',
  bpm: 100,
  lead: 'piano',
  harm: 'arp',
  bass: 'oom',
  drums: 'light',
  swing: false,
  chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G'],
  mel: null,
});
const PC_NOTE = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
  pcName = m => PC_NOTE[m % 12] + (Math.floor(m / 12) - 1);
// #region your songs as the band's tunes
/* each song in the songbook becomes a tune the music engine can play, named my_<id> (pcDef, below, writes it out) */
const pcKey = sg => 'my_' + sg.id;
function pcRegister() {
  for (const sg of pcSongs())
    try {
      SND.define(pcKey(sg), pcDef(sg));
    } catch (e) {
      errNote(e, 125);
    }
}
// #endregion
// #region the sheet
/* ---- the sheet ---- */
const pcOv = document.createElement('div');
pcOv.className = 'sheet';
pcOv.id = 'pcOv';
pcOv.hidden = true;
pcOv.setAttribute('role', 'dialog');
pcOv.setAttribute('aria-label', 'Write a song');
$('nameOv').parentNode.appendChild(pcOv);
const PC = { sg: null, edit: false, sel: -1, playing: false, rev: 0, raf: 0 };
const pcOpts = (el, L, v) => {
  el.innerHTML = L.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
};
/* the parts grid's squares: 16 pixels a step across, 12 a note up */
const PCW = 16,
  PCH = 12;
function pcClose() {
  PC.playing = false;
  closeSheet(pcOv);
  cancelAnimationFrame(PC.raf);
}
// #endregion
// #region while the piano is open: the world clock stops, and the band plays your song
/* while the piano is open: the world clock stops, and the band plays your song */
{
  layer('tickClock', 'any@15382', function (tc, dt) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (!pcOv.hidden) return;
    return tc.apply(this, __A);
  });
}
hook(
  'sndPick',
  'v3.225: while the piano is open: the world clock stops…',
  sp =>
    function () {
      if (!pcOv.hidden) return PC.playing && PC.key ? PC.key : null;
      return sp();
    }
);
// #endregion
// #region where to find a piano: the inn's (when the pianist is off duty), and your…
/* where to find a piano: the inn's (when the pianist is off duty), and your own at home */
{
  layer('interact', 'inn@15388', function (ia, tx, ty) {
    if (IM && IM.inn && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === INN_TILES.piano && !pianoEve())
      return pianoMenu('The inn’s piano');
    return ia(tx, ty);
  });
}
hook(
  'homeNpcs',
  'v3.225: where to find a piano: the inn’s (when the…',
  hn =>
    function () {
      const L = hn();
      for (const n of L)
        if (n.furn === 'piano' && !n._pc) {
          n._pc = 1;
          n.talk = () => {
            pianoMenu('Your piano');
            return null;
          };
        }
      return L;
    }
);
// #endregion
// #region your songs play wherever you started them, until you leave; and the pianist…
/* your songs play wherever you started them, until you leave; and the pianist knows them too */
hook(
  'sndPick',
  'v3.225: your songs play wherever you started them…',
  sp =>
    function () {
      const R = S && S.pianoReq;
      if (R && R.mine) {
        if (S.scene === 'castle' && IM && IM.id === R.inn && !S.flags.solo) return R.k;
        if (S.scene !== 'trans') S.pianoReq = null;
      }
      return sp();
    }
);
hook(
  'pianoRequest',
  'v3.225: your songs play wherever you started them…',
  pr =>
    function () {
      const L = pcSongs();
      if (!L.length) return pr();
      pcRegister();
      return askChoice('Pianist: “The usual tunes, or one of yours? I read music, you know.”', [
        'The usual tunes',
        'One of my songs',
        'Never mind',
      ]).then(c => {
        if (c === 0) return pr();
        if (c !== 1) return;
        return askChoice('Pianist: “Hand it over, then.” Which song?', [
          ...L.map(s => s.name + ' (yours)'),
          'Never mind',
        ]).then(k => {
          if (k < 0 || k >= L.length) return;
          S.pianoReq = { k: pcKey(L[k]), inn: IM.id };
          showDialog([
            `The pianist squints at your sheet music, then breaks into “${L[k].name}”.`,
            `Pianist: ${pick(['“Not bad. Not bad at all.”', '“Who wrote this? You? Huh.”', '“I might steal this one.”'])}`,
          ]);
        });
      });
    }
);
// #endregion
/* ================= v3.226: the songwriter's piano, grown up — undo, copy and paste, 4 to 16 bars and A A B A form, more chords, transpose,
   an editable bass line and harmony line, accents, a mixer, live keys with recording, loop-a-bar, a metronome and count-in,
   home music, a gramophone, busking for tips, sheet music to collect, and song codes to share ================= */
const PC_Q2 = [
  ['', 'Major'],
  ['m', 'Minor'],
  ['7', 'Seven'],
  ['m7', 'Minor 7'],
  ['M7', 'Major 7'],
  ['dim', 'Dim'],
  ['sus', 'Sus'],
];
const PC_CHT = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  '7': [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  M7: [0, 4, 7, 11],
  dim: [0, 3, 6],
  sus: [0, 5, 7],
};
const pcSplit = c => {
  const m = /^([A-G][#b]?)(m7|M7|dim|sus|m|7)?$/.exec(c) || ['', 'C', ''];
  return [
    PC_ROOTS.indexOf(
      m[1].replace('Db', 'C#').replace('D#', 'Eb').replace('Gb', 'F#').replace('G#', 'Ab').replace('A#', 'Bb')
    ),
    m[2] || '',
  ];
};
const pcT2 = c => {
  const [r, q] = pcSplit(c);
  return (PC_CHT[q] || PC_CHT['']).map(k => (r + k) % 12);
};
const PC_TR = {
  mel: { n: 'Melody', lo: 60, hi: 84, inst: sg => sg.lead },
  h2: { n: 'Harmony', lo: 60, hi: 84, inst: sg => (sg.h2 && sg.h2.i !== 'none' ? sg.h2.i : 'flute') },
  bass: { n: 'Bass', lo: 36, hi: 60, inst: () => 'bass' },
};
PC_BASS.push(['custom', 'Custom (your edits)']);
PC_DRUMS.push(['custom', 'Custom (your edits)']);
const PC_MIX = [
  ['lead', 'Melody'],
  ['harm2', 'Harmony'],
  ['harm', 'Backing'],
  ['bass', 'Bass'],
  ['drums', 'Drums'],
];
const pcMidi = t => {
  const m = /^([A-G])([#b]?)(-?\d)/.exec(t || '');
  if (!m) return null;
  return (
    12 * (+m[3] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
  );
};
const pcBlank = n => Array.from({ length: n }, () => Array(8).fill(null));
function pcFix(sg) {
  /* bring older songs up to date */ sg.h2 = sg.h2 || { i: 'none', mel: null };
  sg.acc = sg.acc || { mel: {}, h2: {}, bass: {} };
  for (const k of ['mel', 'h2', 'bass']) sg.acc[k] = sg.acc[k] || {};
  sg.vol = sg.vol || { lead: 1, harm2: 1, harm: 1, bass: 1, drums: 1 };
  sg.mute = sg.mute || {};
  sg.form = sg.form || 'straight';
  if (!sg.mel) sg.mel = pcCompose(sg);
  return sg;
}
const pcNewSong = () => pcFix(pcNew());
// #region the tune-writer, aware of every chord shape
/* the tune-writer, aware of every chord shape */
function pcCompose(sg) {
  const R = Math.random,
    [k, q0] = pcSplit(sg.chords[0]),
    minor = /^(m|m7|dim)$/.test(q0),
    sc = (minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(x => (x + k) % 12);
  const inScale = m => sc.includes(m % 12),
    near = (m, set) => {
      let best = m,
        bd = 99;
      for (let x = 60; x <= 84; x++)
        if (set.includes(x % 12) && Math.abs(x - m) < bd) {
          bd = Math.abs(x - m);
          best = x;
        }
      return best;
    };
  const RH = [
    [1, 0, 1, 0, 1, 0, 1, 0],
    [1, 0, 0, 1, 1, 0, 1, 0],
    [1, 1, 1, 0, 1, 0, 0, 0],
    [1, 0, 1, 1, 1, 0, 1, 0],
    [1, 0, 0, 0, 1, 0, 1, 1],
    [1, 0, 1, 0, 1, 1, 1, 0],
  ];
  let pos = 72 + (R() < 0.5 ? 0 : -5);
  const A = pick(RH),
    B = pick(RH);
  return sg.chords.map((c, bi) => {
    const ct = pcT2(c),
      last = bi === sg.chords.length - 1,
      rh = last ? [1, 0, 1, 0, 1, 0, 0, 0] : (bi % 2 ? B : A).map(x => x && (R() < 0.88 ? 1 : 0)),
      bar = [];
    let cur = null;
    for (let s = 0; s < 8; s++) {
      if (!rh[s]) {
        bar.push(cur != null && R() < 0.82 ? -1 : null);
        if (bar[s] === null) cur = null;
        continue;
      }
      let m;
      if (s % 4 === 0) m = near(pos + Math.round((R() - 0.5) * 6), ct);
      else {
        const step = pick([-2, -1, 1, 2, 1, -1, 3, -3]);
        m = pos + step;
        let g = 0;
        while (!inScale(m) && g++ < 3) m += step > 0 ? 1 : -1;
      }
      if (last && s === 4) m = near(pos, [k]);
      m = Math.max(62, Math.min(81, m));
      pos = m;
      cur = m;
      bar.push(m);
    }
    if (last) {
      bar[5] = -1;
      bar[6] = -1;
      bar[7] = null;
    }
    if (bar[0] == null && bi === 0) bar[0] = near(72, ct);
    return bar;
  });
}
// #endregion
// #region the bass line each style would play, written out so you can see and edit it
/* the bass line each style would play, written out so you can see and edit it */
function pcBassOf(sg) {
  return sg.chords.map(c => {
    const r = pcSplit(c)[0],
      r2 = 36 + (r < 0 ? 0 : r),
      f = r2 + 7,
      b = Array(8).fill(null);
    switch (sg.bass) {
      case 'long':
        b.fill(-1);
        b[0] = r2;
        break;
      case 'walk':
        [r2, f, r2 + 12, f].forEach((m, i) => {
          b[i * 2] = m;
          b[i * 2 + 1] = -1;
        });
        break;
      case 'oom':
        b[0] = r2;
        b[1] = -1;
        b[4] = f;
        b[5] = -1;
        break;
      case 'boogie':
        [0, 4, 7, 9, 10, 9, 7, 4].forEach((k, i) => (b[i] = r2 + k));
        break;
      case 'tiptoe':
        [0, 12, 7, 6].forEach((k, i) => (b[i * 2] = r2 + k));
        break;
      case 'drive':
        for (let i = 0; i < 8; i++) b[i] = i % 2 ? r2 + 12 : r2;
        break;
    }
    return b;
  });
}
const pcArr = (sg, tr) =>
  tr === 'mel'
    ? (sg.mel = sg.mel || pcCompose(sg))
    : tr === 'h2'
      ? (sg.h2.mel = sg.h2.mel || pcBlank(sg.chords.length))
      : sg.bass === 'custom' && sg.bline
        ? sg.bline
        : pcBassOf(sg);
const pcOrder = (sg, o) => {
  const n = sg.chords.length;
  if (o && o.loopBar != null) return [o.loopBar];
  if (sg.form === 'aaba' && n >= 4 && n % 2 === 0) {
    const h = n / 2,
      A = [...Array(h).keys()],
      B = A.map(i => i + h);
    return [...A, ...A, ...B, ...A];
  }
  return [...Array(n).keys()];
};
const pcTok = (bar, acc, b) =>
  (bar || Array(8).fill(null))
    .map((m, s) => (m == null ? '.' : m === -1 ? '-' : pcName(m) + (acc && acc[b + ',' + s] ? '!' : '')))
    .join(' ');
function pcDef(sg, o) {
  pcFix(sg);
  const ord = pcOrder(sg, o),
    harm = sg.harm === 'none' ? [] : [sg.harm],
    tracks = [];
  if (sg.h2.i !== 'none' && sg.h2.mel)
    tracks.push({ i: sg.h2.i, mel: ord.map(b => pcTok(sg.h2.mel[b], sg.acc.h2, b)), v: 0.75, part: 'harm2' });
  let bass = sg.bass === 'none' ? '' : sg.bass;
  if (sg.bass === 'custom') {
    bass = '';
    if (sg.bline) tracks.push({ i: 'bass', mel: ord.map(b => pcTok(sg.bline[b], sg.acc.bass, b)), v: 1, part: 'bass' });
  }
  const dk = 'pcd_' + sg.id + (o ? '_p' : ''),
    bars = ord.map(b => {
      const B = sg.drums === 'custom' ? (sg.dpat || [])[b] || {} : SND.drumPat(sg.drums, b);
      const C = JSON.parse(JSON.stringify(B));
      if (o && o.met)
        C.click = [
          [0, 1.3],
          [4, 1],
          [8, 1],
          [12, 1],
        ];
      return C;
    });
  SND.defDrums(dk, bars);
  const vol = {};
  for (const [k] of PC_MIX) vol[k] = sg.mute[k] ? 0 : sg.vol[k] == null ? 1 : sg.vol[k];
  return {
    bpm: sg.bpm,
    swing: !!sg.swing,
    lead: sg.lead,
    harm,
    bass,
    drums: dk,
    chords: ord.map(b => sg.chords[b]).join(' '),
    mel: ord.map(b => pcTok(sg.mel[b], sg.acc.mel, b)),
    tracks,
    vol,
  };
}
// #endregion
// #region the new sheet
/* ---- the new sheet ---- */
pcOv.innerHTML = `<style>
#pcOv .card{max-width:760px;width:min(94vw,760px);box-sizing:border-box;max-height:95vh;overflow:auto;padding:12px}
#pcOv .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#pcOv input.nm{flex:1;min-width:130px;background:#120e16;color:#ffe9b0;border:2px solid #8a6a3a;padding:8px;font:inherit;font-size:16px}
#pcOv h3{margin:14px 0 6px;font-size:12px;letter-spacing:3px;color:#c8a878}#pcOv .tip{margin:0 0 6px}
#pcOv .tb button{padding:6px 9px}#pcOv .tb button.on{border-color:#7ae8c8;color:#7ae8c8}
#pcOv .pc-ch{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}#pcOv .pc-ch button{padding:9px 0;background:#2a2230;color:#ffe9b0;border:2px solid #6a5238;font:inherit;font-size:14px}
#pcOv .pc-ch button.on{border-color:#ffd34a;background:#3a3020}#pcOv .pc-ch button.play{box-shadow:0 0 0 2px #7ae8c8 inset}#pcOv .pc-ch button.lp{background:#1a3a34}
#pcOv .pc-pk{display:none;margin-top:6px;padding:8px;border:2px solid #6a5238;background:#191420}#pcOv .pc-pk.on{display:block}
#pcOv .pc-pk .rt{display:grid;grid-template-columns:repeat(6,1fr);gap:3px}#pcOv .pc-pk .q{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-top:6px}
#pcOv .pc-pk button{padding:8px 0;background:#2a2230;color:#ffe9b0;border:2px solid #5a4630;font:inherit}#pcOv .pc-pk button.on{border-color:#ffd34a;color:#ffd34a}
#pcOv .dials{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px 10px}#pcOv .dials label{min-width:0}#pcOv .dials select{width:100%;min-width:0}#pcOv .card{overflow-x:hidden}#pcOv .mix input{min-width:0;width:100%}#pcOv label{display:flex;flex-direction:column;font-size:12px;color:#c8a878;gap:3px}
#pcOv select{background:#120e16;color:#ffe9b0;border:2px solid #6a5238;padding:6px;font:inherit;font-size:15px}#pcOv input[type=range]{accent-color:#ffd34a;height:26px}
#pcOv .mix{display:grid;grid-template-columns:auto 1fr auto;gap:4px 8px;align-items:center;font-size:13px}#pcOv .mix button.on{border-color:#e84a4a;color:#e84a4a}
#pcOv .tabs{display:flex;gap:4px;margin-bottom:6px}#pcOv .tabs button{flex:1;padding:8px 0}#pcOv .tabs button.on{border-color:#ffd34a;color:#ffd34a;background:#3a3020}
#pcOv .pc-grid{overflow:auto;border:2px solid #6a5238;background:#120e16;max-height:52vh;touch-action:pan-x pan-y}#pcOv .pc-grid::-webkit-scrollbar{height:14px;width:12px}#pcOv .pc-grid::-webkit-scrollbar-thumb{background:#8a6a3a}
#pcOv canvas{display:block;image-rendering:pixelated}#pcOv .scr{display:flex;gap:6px;align-items:center;margin-top:6px}#pcOv .scr input{flex:1}
#pcOv #pcKeys{width:100%;height:84px;touch-action:none;margin-top:8px;border:2px solid #6a5238}
#pcOv .book{display:flex;flex-direction:column;gap:4px}#pcOv .book>div{display:flex;gap:6px;align-items:center;justify-content:space-between;padding:6px;border:1px solid #4a3a2a;flex-wrap:wrap}
#pcOv .book button.on{border-color:#7ae8c8;color:#7ae8c8}#pcOv textarea{width:100%;min-height:70px;background:#120e16;color:#ffe9b0;border:2px solid #6a5238;font:12px monospace}
</style>
<div class="card nm"><div class="shop-h"><h2>The Piano</h2><span class="tip" id="pcWhere"></span></div>
 <div class="row"><input class="nm" id="pcName" maxlength="28" aria-label="Song name"><button class="btn" id="pcPlay" type="button">▶ Play</button></div>
 <div class="row tb" style="margin-top:6px"><button class="btn sm ghost" id="pcUndo" type="button">↶ Undo</button><button class="btn sm ghost" id="pcRedo" type="button">↷ Redo</button>
  <button class="btn sm ghost" id="pcTdn" type="button">Key −</button><span class="tip" id="pcKey" style="margin:0"></span><button class="btn sm ghost" id="pcTup" type="button">Key +</button>
  <button class="btn sm ghost" id="pcLoop" type="button">⟲ Loop bar</button><button class="btn sm ghost" id="pcMet" type="button">♩ Metronome</button></div>
 <h3>SONG</h3><div class="dials"><label>Length<select id="pcLen"><option value="4">4 bars</option><option value="8">8 bars</option><option value="12">12 bars</option><option value="16">16 bars</option></select></label>
  <label>Form<select id="pcForm"><option value="straight">Straight through</option><option value="aaba">A A B A (verse, verse, bridge, verse)</option></select></label></div>
 <h3>CHORDS</h3><p class="tip">Tap a bar to change its chord, copy it or paste onto it.</p><div class="pc-ch" id="pcCh"></div>
 <div class="pc-pk" id="pcPk"><div class="rt" id="pcRt"></div><div class="q" id="pcQ"></div><div class="row" style="margin-top:6px"><button class="btn sm ghost" type="button" id="pcCopy">Copy bar</button><button class="btn sm ghost" type="button" id="pcPaste">Paste bar</button><button class="btn sm ghost" type="button" id="pcDup">Copy first half to second half</button><button class="btn sm" type="button" id="pcPkX">Done</button></div></div>
 <h3>THE BAND</h3><div class="dials">
  <label>Tempo <span id="pcBpmV"></span><input type="range" id="pcBpm" min="60" max="180" step="2"></label><label>Feel<select id="pcSwing"><option value="0">Straight</option><option value="1">Swing</option></select></label>
  <label>Melody<select id="pcLead"></select></label><label>Harmony line<select id="pcH2"></select></label>
  <label>Backing<select id="pcHarm"></select></label><label>Bass<select id="pcBass"></select></label><label>Drums<select id="pcDrums"></select></label></div>
 <h3>MIXER</h3><div class="mix" id="pcMix"></div>
 <div class="row" style="margin-top:10px"><button class="btn" id="pcGen" type="button">♪ New tune</button><button class="btn ghost" id="pcAutoH" type="button">Add harmony</button><button class="btn ghost" id="pcEd" type="button">Edit parts</button></div>
 <div id="pcGridW" hidden><h3>PARTS</h3><div class="tabs" id="pcTabs"></div>
  <p class="tip" id="pcTip"></p><div class="pc-grid" id="pcGrid"><canvas id="pcCv"></canvas></div>
  <div class="scr"><button class="btn sm" type="button" id="pcL">◀</button><input type="range" id="pcScr" min="0" max="1000" value="0" aria-label="Scroll the parts"><button class="btn sm" type="button" id="pcR">▶</button></div>
  <div class="row" style="margin-top:6px"><button class="btn sm ghost" id="pcClr" type="button">Clear this part</button><button class="btn sm ghost" id="pcRec" type="button">● Record from keys</button></div>
  <canvas id="pcKeys" width="700" height="84"></canvas></div>
 <h3>SONGBOOK</h3><div class="book" id="pcBook"></div>
 <h3>SHEET MUSIC</h3><p class="tip">Songs you’ve collected. Start a new song from one. The bard sells more, and busking crowds sometimes tip in sheet music.</p><div class="book" id="pcSheets"></div>
 <div id="pcCodeW" hidden><h3>SONG CODE</h3><p class="tip" id="pcCodeT"></p><textarea id="pcCode" spellcheck="false"></textarea><div class="row"><button class="btn sm" type="button" id="pcCodeCp">Copy</button><button class="btn sm" type="button" id="pcCodeLd">Load this code</button><button class="btn sm ghost" type="button" id="pcCodeX">Close</button></div></div>
 <div class="row" style="margin-top:12px"><button class="btn" id="pcSave" type="button">Save to songbook</button><button class="btn ghost" id="pcNew" type="button">New song</button><button class="btn ghost" id="pcImp" type="button">Paste a code</button><button class="btn ghost" id="pcX" type="button">Done ↩</button></div></div>`;
Object.assign(PC, { tr: 'mel', undo: [], redo: [], snap: '', clip: null, loopBar: null, met: false, rec: false });
const pcPrevOpts = () => ({ loopBar: PC.loopBar, met: PC.met });
function pcSync(o) {
  const sg = PC.sg,
    cur = JSON.stringify(sg);
  if (!(o && o.nosnap) && PC.snap && PC.snap !== cur) {
    PC.undo.push(PC.snap);
    if (PC.undo.length > 80) PC.undo.shift();
    PC.redo = [];
  }
  PC.snap = cur;
  PC.rev++;
  if (PC.playing) {
    const k = 'pc_prev' + PC.rev;
    try {
      SND.define(k, pcDef(sg, pcPrevOpts()));
    } catch (e) {
      console.error(e);
    }
    PC.key = k;
  }
}
const pcFresh = () => {
  PC.undo = [];
  PC.redo = [];
  PC.snap = JSON.stringify(PC.sg);
};
function pcKeyName() {
  const sg = PC.sg,
    [r, q] = pcSplit(sg.chords[0]);
  return 'Key of ' + PC_ROOTS[r < 0 ? 0 : r] + (/^(m|m7|dim)$/.test(q) ? ' minor' : ' major');
}
function pcDraw() {
  const sg = pcFix(PC.sg),
    n = sg.chords.length;
  $('pcName').value = sg.name;
  $('pcBpm').value = sg.bpm;
  $('pcBpmV').textContent = sg.bpm + ' BPM';
  $('pcSwing').value = sg.swing ? '1' : '0';
  $('pcLen').value = String(n);
  $('pcForm').value = sg.form;
  pcOpts($('pcLead'), PC_LEADS, sg.lead);
  pcOpts($('pcH2'), [['none', 'None'], ...PC_LEADS], sg.h2.i);
  pcOpts($('pcHarm'), PC_HARM, sg.harm);
  pcOpts($('pcBass'), PC_BASS, sg.bass);
  pcOpts($('pcDrums'), PC_DRUMS, sg.drums);
  $('pcKey').textContent = pcKeyName();
  $('pcUndo').disabled = !PC.undo.length;
  $('pcRedo').disabled = !PC.redo.length;
  $('pcLoop').classList.toggle('on', PC.loopBar != null);
  $('pcLoop').textContent = PC.loopBar != null ? `⟲ Looping bar ${PC.loopBar + 1}` : '⟲ Loop bar';
  $('pcMet').classList.toggle('on', PC.met);
  $('pcCh').innerHTML = sg.chords
    .map(
      (c, i) =>
        `<button type="button" data-b="${i}" class="${i === PC.sel ? 'on' : ''}${i === PC.loopBar ? ' lp' : ''}">${esc(c)}</button>`
    )
    .join('');
  const pk = $('pcPk');
  pk.classList.toggle('on', PC.sel >= 0);
  if (PC.sel >= 0) {
    const [r, q] = pcSplit(sg.chords[PC.sel]);
    $('pcRt').innerHTML = PC_ROOTS.map(
      (nm, i) => `<button type="button" data-r="${i}" class="${i === r ? 'on' : ''}">${nm}</button>`
    ).join('');
    $('pcQ').innerHTML = PC_Q2.map(
      ([k, nm]) => `<button type="button" data-q="${k}" class="${k === q ? 'on' : ''}">${nm}</button>`
    ).join('');
    $('pcPaste').disabled = !PC.clip;
    $('pcDup').disabled = n < 2;
  }
  $('pcMix').innerHTML = PC_MIX.map(
    ([k, nm]) =>
      `<span>${nm}</span><input type="range" min="0" max="150" step="5" data-mx="${k}" value="${Math.round((sg.vol[k] == null ? 1 : sg.vol[k]) * 100)}"><button class="btn sm ghost${sg.mute[k] ? ' on' : ''}" type="button" data-mu="${k}">${sg.mute[k] ? 'Muted' : 'Mute'}</button>`
  ).join('');
  $('pcPlay').textContent = PC.counting ? '1 · 2 · 3 · 4' : PC.playing ? '■ Stop' : '▶ Play';
  $('pcGridW').hidden = !PC.edit;
  $('pcEd').textContent = PC.edit ? 'Hide parts' : 'Edit parts';
  $('pcTabs').innerHTML = Object.entries(PC_TR)
    .map(
      ([k, T]) => `<button class="btn sm ghost${PC.tr === k ? ' on' : ''}" type="button" data-tr="${k}">${T.n}</button>`
    )
    .join('');
  $('pcTip').textContent =
    `${PC_TR[PC.tr].n}: tap a square to place a note, tap the square after it to hold it, tap a note once to accent it (brighter) and again to remove it. The drums are underneath: tap to add or remove a hit.${PC.tr === 'bass' && sg.bass !== 'custom' ? ' Editing the bass turns it into your own Custom bass line.' : ''}${PC.tr === 'h2' && sg.h2.i === 'none' ? ' Pick a Harmony line instrument above to hear it.' : ''}`;
  $('pcRec').classList.toggle('on', PC.rec);
  $('pcRec').textContent = PC.rec ? '● Recording…' : '● Record from keys';
  const L = pcSongs(),
    home = S.flags.homeSong;
  $('pcBook').innerHTML = L.length
    ? L.map(
        (s, i) =>
          `<div><span>${esc(s.name)} <span class="tip">· ${s.bpm} BPM · ${s.chords.length} bars</span></span><span class="row"><button class="btn sm" type="button" data-ld="${i}">Load</button><button class="btn sm ghost${home === s.id ? ' on' : ''}" type="button" data-home="${i}">${home === s.id ? '♫ Home song' : '♫ Home'}</button><button class="btn sm ghost" type="button" data-code="${i}">Code</button><button class="btn sm ghost" type="button" data-del="${i}">✕</button></span></div>`
      ).join('')
    : '<p class="tip">No songs yet. Save one and the pianist will play it on request.</p>';
  const SH = pcSheets();
  $('pcSheets').innerHTML = SH.map(k => {
    const P = PIANO_SONGS.find(s => s[0] === k);
    return P
      ? `<div><span>${esc(P[1])}</span><button class="btn sm ghost" type="button" data-sheet="${k}">Start from this</button></div>`
      : '';
  }).join('');
  $('pcWhere').textContent = `${L.length}/${PC_MAX} songs`;
  pcGrid();
  pcKeys();
}
// #endregion
// #region the parts grid: the chosen part on top, drums beneath
/* ---- the parts grid: the chosen part on top, drums beneath ---- */
const PCD = [
    ['crash', 'Crash'],
    ['hat', 'Hat'],
    ['snare', 'Snare'],
    ['tom', 'Tom'],
    ['kick', 'Kick'],
    ['timp', 'Timp'],
  ],
  PCDG = 14,
  PCROWS = 25;
const pcDrumBars = sg =>
  sg.chords.map((c, b) => (sg.drums === 'custom' ? (sg.dpat || [])[b] || {} : SND.drumPat(sg.drums, b)));
function pcGrid(beat) {
  if (!PC.edit) return;
  const sg = PC.sg,
    T = PC_TR[PC.tr],
    cv = $('pcCv'),
    n = sg.chords.length,
    cols = n * 8,
    MH = PCROWS * PCH,
    TOT = MH + PCDG + PCD.length * PCH,
    W = 40 + cols * PCW;
  if (cv.width !== W || cv.height !== TOT) {
    cv.width = W;
    cv.height = TOT;
  }
  const g = cv.getContext('2d'),
    arr = pcArr(sg, PC.tr),
    acc = sg.acc[PC.tr] || {},
    col =
      PC.tr === 'mel'
        ? ['#ffd34a', '#c8a040', '#fff3c4']
        : PC.tr === 'h2'
          ? ['#86e0ff', '#4a9ac8', '#e8f8ff']
          : ['#e8902a', '#a8601a', '#ffd0a0'];
  g.fillStyle = '#120e16';
  g.fillRect(0, 0, W, TOT);
  for (let r = 0; r < PCROWS; r++) {
    const m = T.hi - r,
      blk = [1, 3, 6, 8, 10].includes(m % 12);
    g.fillStyle = blk ? '#1a1520' : '#221c28';
    g.fillRect(40, r * PCH, cols * PCW, PCH);
    g.fillStyle = blk ? '#2a2a30' : '#e8e4dc';
    g.fillRect(0, r * PCH, blk ? 26 : 38, PCH - 1);
    if (m % 12 === 0) {
      g.fillStyle = '#8a6a3a';
      g.font = '9px monospace';
      g.fillText(pcName(m), 27, r * PCH + 9);
    }
  }
  sg.chords.forEach((c, bi) => {
    const tn = pcT2(c);
    for (let r = 0; r < PCROWS; r++)
      if (tn.includes((T.hi - r) % 12)) {
        g.fillStyle = 'rgba(255,211,74,.07)';
        g.fillRect(40 + bi * 8 * PCW, r * PCH, 8 * PCW, PCH);
      }
    if (bi === PC.loopBar) {
      g.fillStyle = 'rgba(122,232,200,.06)';
      g.fillRect(40 + bi * 8 * PCW, 0, 8 * PCW, MH);
    }
    g.fillStyle = '#8a6a3a';
    g.fillRect(40 + bi * 8 * PCW, 0, 1, TOT);
    g.fillStyle = '#ffd34a';
    g.font = '10px monospace';
    g.fillText(c, 42 + bi * 8 * PCW, 10);
  });
  for (let s = 0; s < cols; s++)
    if (s % 2 === 0) {
      g.fillStyle = 'rgba(255,255,255,.04)';
      g.fillRect(40 + s * PCW, 0, 1, MH);
    }
  /* ghost of the melody behind the other parts */ if (PC.tr !== 'mel' && PC.tr !== 'bass') {
    let cu = null;
    for (let s = 0; s < cols; s++) {
      const v = (sg.mel[Math.floor(s / 8)] || [])[s % 8];
      if (typeof v === 'number' && v >= 0) cu = v;
      else if (v !== -1) cu = null;
      if (cu != null && cu <= T.hi && cu >= T.lo) {
        g.fillStyle = 'rgba(255,211,74,.22)';
        g.fillRect(40 + s * PCW, (T.hi - cu) * PCH + 3, PCW, PCH - 6);
      }
    }
  }
  let cur = null;
  for (let s = 0; s < cols; s++) {
    const b = Math.floor(s / 8),
      v = (arr[b] || [])[s % 8];
    if (typeof v === 'number' && v >= 0) cur = v;
    else if (v !== -1) cur = null;
    if (cur != null && cur <= T.hi && cur >= T.lo) {
      const y = (T.hi - cur) * PCH,
        st = v !== -1,
        ac = st && acc[b + ',' + (s % 8)];
      g.fillStyle = st ? col[0] : col[1];
      g.fillRect(40 + s * PCW + (st ? 1 : 0), y + 1, PCW - (st ? 1 : 0), PCH - 2);
      if (st) {
        g.fillStyle = col[2];
        g.fillRect(40 + s * PCW + 1, y + 1, 3, PCH - 2);
      }
      if (ac) {
        g.strokeStyle = '#ffffff';
        g.lineWidth = 1;
        g.strokeRect(40 + s * PCW + 0.5, y + 0.5, PCW - 1, PCH - 1);
      }
    }
  }
  if (PC.tr === 'bass' && sg.bass !== 'custom') {
    g.fillStyle = 'rgba(18,14,22,.35)';
    g.fillRect(40, 0, cols * PCW, MH);
  }
  const y0 = MH + PCDG,
    sw = PCW / 2,
    DC = { crash: '#ffd34a', hat: '#86e0ff', snare: '#f4f0e6', tom: '#e8902a', kick: '#e84a4a', timp: '#b48cff' };
  g.fillStyle = '#0c0a10';
  g.fillRect(0, MH, W, PCDG);
  g.fillStyle = '#c8a878';
  g.font = '9px monospace';
  g.fillText('DRUMS', 2, MH + 10);
  PCD.forEach(([k, nm], r) => {
    const y = y0 + r * PCH;
    g.fillStyle = r % 2 ? '#1a1520' : '#221c28';
    g.fillRect(40, y, cols * PCW, PCH);
    g.fillStyle = '#0c0a10';
    g.fillRect(0, y, 40, PCH);
    g.fillStyle = '#8a6a3a';
    g.fillText(nm, 2, y + 9);
  });
  for (let st = 0; st < cols * 2; st++) {
    g.fillStyle = st % 16 === 0 ? '#8a6a3a' : st % 4 === 0 ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.04)';
    g.fillRect(40 + st * sw, y0, 1, PCD.length * PCH);
  }
  pcDrumBars(sg).forEach((B, bi) => {
    for (const [k, steps] of Object.entries(B)) {
      const r = PCD.findIndex(l => l[0] === k);
      if (r < 0) continue;
      for (const x of steps) {
        g.globalAlpha = Math.max(0.35, Math.min(1, x[1] == null ? 1 : x[1]));
        g.fillStyle = DC[k];
        g.fillRect(40 + (bi * 16 + x[0]) * sw + 1, y0 + r * PCH + 2, sw - 2, PCH - 4);
        g.globalAlpha = 1;
      }
    }
  });
  if (beat != null && beat >= 0) {
    const ord = pcOrder(sg, pcPrevOpts()),
      bi = ord[Math.floor(beat / 4) % ord.length],
      bb = beat % 4;
    g.fillStyle = 'rgba(122,232,200,.35)';
    g.fillRect(40 + (bi * 8 + Math.floor(bb * 2)) * PCW, 0, PCW, MH);
    g.fillRect(40 + (bi * 16 + Math.floor(bb * 4)) * sw, y0, sw, PCD.length * PCH);
  }
}
function pcPut(tr, s, m) {
  const sg = PC.sg;
  let arr;
  if (tr === 'bass') {
    if (sg.bass !== 'custom') {
      sg.bline = pcBassOf(sg);
      sg.bass = 'custom';
    }
    arr = sg.bline;
  } else arr = pcArr(sg, tr);
  const n = sg.chords.length,
    cols = n * 8,
    acc = sg.acc[tr],
    get = i => (arr[Math.floor(i / 8)] || [])[i % 8],
    set = (i, v) => {
      arr[Math.floor(i / 8)][i % 8] = v;
      delete acc[Math.floor(i / 8) + ',' + (i % 8)];
    };
  const pitchAt = i => {
      let j = i;
      while (j >= 0 && get(j) === -1) j--;
      return j >= 0 && typeof get(j) === 'number' ? get(j) : null;
    },
    cut = i => {
      set(i, null);
      let j = i + 1;
      while (j < cols && get(j) === -1) {
        set(j, null);
        j++;
      }
    };
  const v = get(s),
    inst = PC_TR[tr].inst(sg),
    ak = Math.floor(s / 8) + ',' + (s % 8);
  if (typeof v === 'number' && v >= 0 && v === m) {
    if (acc[ak]) cut(s);
    else {
      acc[ak] = 1;
      SND.note(inst, m, 0.4);
    }
  } else if (v === -1 && pitchAt(s) === m) cut(s);
  else if (s > 0 && pitchAt(s - 1) === m && v !== m) set(s, -1);
  else {
    set(s, m);
    SND.note(inst, m, 0.45);
  }
}
// #endregion
// #region taps: a clean tap edits, a drag scrolls
/* taps: a clean tap edits, a drag scrolls */
{
  const G = $('pcGrid');
  let T0 = null;
  G.addEventListener(
    'pointerdown',
    e => {
      T0 = { x: e.clientX, y: e.clientY, t: performance.now() };
    },
    true
  );
  G.addEventListener(
    'pointermove',
    e => {
      if (T0 && Math.hypot(e.clientX - T0.x, e.clientY - T0.y) > 6) T0 = null;
    },
    true
  );
  G.addEventListener(
    'pointercancel',
    () => {
      T0 = null;
    },
    true
  );
  G.addEventListener(
    'pointerup',
    e => {
      const t = T0;
      T0 = null;
      if (!t || performance.now() - t.t > 600 || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 6) return;
      const cv = $('pcCv'),
        r = cv.getBoundingClientRect(),
        x = ((e.clientX - r.left) * cv.width) / r.width,
        y = ((e.clientY - r.top) * cv.height) / r.height,
        sg = PC.sg,
        T = PC_TR[PC.tr],
        MH = PCROWS * PCH,
        y0 = MH + PCDG;
      if (y < MH) {
        const m = T.hi - Math.floor(y / PCH);
        if (x < 40) {
          SND.note(T.inst(sg), m, 0.5);
          return;
        }
        const s = Math.floor((x - 40) / PCW);
        if (s < 0 || s >= sg.chords.length * 8) return;
        pcPut(PC.tr, s, m);
        pcSync();
        pcDraw();
        return;
      }
      if (y < y0 || x < 40) return;
      const lane = Math.floor((y - y0) / PCH),
        step = Math.floor((x - 40) / (PCW / 2)),
        bi = Math.floor(step / 16),
        st = step % 16;
      if (lane < 0 || lane >= PCD.length || bi >= sg.chords.length) return;
      if (sg.drums !== 'custom' || !sg.dpat) {
        sg.dpat = pcDrumBars(sg).map(B => JSON.parse(JSON.stringify(B)));
        sg.drums = 'custom';
      }
      const k = PCD[lane][0],
        B = (sg.dpat[bi] = sg.dpat[bi] || {}),
        L = (B[k] = B[k] || []),
        i = L.findIndex(q => q[0] === st);
      if (i >= 0) L.splice(i, 1);
      else {
        L.push(k === 'tom' ? [st, 1, 45] : [st, 1]);
        L.sort((a, b) => a[0] - b[0]);
      }
      pcSync();
      pcDraw();
    },
    true
  );
  const R = $('pcScr'),
    mx = () => Math.max(1, G.scrollWidth - G.clientWidth);
  R.oninput = () => {
    G.scrollLeft = (R.value / 1000) * mx();
  };
  G.addEventListener('scroll', () => {
    R.value = Math.round((G.scrollLeft / mx()) * 1000);
  });
  const bar = d => {
    const w = 8 * PCW;
    G.scrollLeft = Math.max(0, Math.round((G.scrollLeft + d * w) / w) * w);
  };
  $('pcL').onclick = () => bar(-1);
  $('pcR').onclick = () => bar(1);
}
// #endregion
// #region live keys: two octaves of the chosen part; record what you play onto the beat
/* ---- live keys: two octaves of the chosen part; record what you play onto the beat ---- */
function pcKeys(hl) {
  const cv = $('pcKeys');
  if (!cv || !PC.edit) return;
  const g = cv.getContext('2d'),
    T = PC_TR[PC.tr],
    W = cv.width,
    H = cv.height,
    wk = [];
  for (let m = T.lo; m <= T.hi; m++) if (![1, 3, 6, 8, 10].includes(m % 12)) wk.push(m);
  const kw = W / wk.length;
  g.fillStyle = '#120e16';
  g.fillRect(0, 0, W, H);
  wk.forEach((m, i) => {
    g.fillStyle = m === hl ? '#ffd34a' : '#f0ece4';
    g.fillRect(i * kw + 1, 0, kw - 2, H - 2);
    if (m % 12 === 0) {
      g.fillStyle = '#8a6a3a';
      g.font = '11px monospace';
      g.fillText(pcName(m), i * kw + 4, H - 8);
    }
  });
  wk.forEach((m, i) => {
    const b = m + 1;
    if (b <= T.hi && [1, 3, 6, 8, 10].includes(b % 12)) {
      g.fillStyle = b === hl ? '#ffd34a' : '#1a1418';
      g.fillRect((i + 1) * kw - kw * 0.3, 0, kw * 0.6, H * 0.6);
    }
  });
  cv._wk = wk;
  cv._kw = kw;
}
$('pcKeys').addEventListener('pointerdown', e => {
  e.preventDefault();
  const cv = $('pcKeys'),
    r = cv.getBoundingClientRect(),
    x = ((e.clientX - r.left) * cv.width) / r.width,
    y = ((e.clientY - r.top) * cv.height) / r.height,
    T = PC_TR[PC.tr],
    kw = cv._kw,
    wk = cv._wk;
  if (!wk) return;
  const i = Math.floor(x / kw);
  let m = wk[Math.max(0, Math.min(wk.length - 1, i))];
  if (y < cv.height * 0.6) {
    const fr = x / kw - i;
    if (fr > 0.7 && m + 1 <= T.hi && [1, 3, 6, 8, 10].includes((m + 1) % 12)) m = m + 1;
    else if (fr < 0.3 && i > 0 && [1, 3, 6, 8, 10].includes((m - 1) % 12)) m = m - 1;
  }
  SND.note(T.inst(PC.sg), m, 0.5);
  pcKeys(m);
  setTimeout(() => pcKeys(), 160);
  if (PC.rec && PC.playing) {
    const P = SND.pos();
    if (P && P.name === PC.key && P.beat >= 0) {
      const ord = pcOrder(PC.sg, pcPrevOpts()),
        sl = Math.round(P.beat * 2) % (ord.length * 8),
        bi = ord[Math.floor(sl / 8)],
        s = bi * 8 + (sl % 8);
      const sg = PC.sg;
      let arr;
      if (PC.tr === 'bass') {
        if (sg.bass !== 'custom') {
          sg.bline = pcBassOf(sg);
          sg.bass = 'custom';
        }
        arr = sg.bline;
      } else arr = pcArr(sg, PC.tr);
      arr[bi][s % 8] = m;
      delete sg.acc[PC.tr][bi + ',' + (s % 8)];
      PC.dirty = true;
      pcGrid(P.beat);
    }
  }
});
// #endregion
// #region controls
/* ---- controls ---- */
const pcEdit =
  f =>
  (...a) => {
    f(...a);
    pcSync();
    pcDraw();
  };
$('pcName').oninput = e => {
  PC.sg.name = e.target.value.slice(0, 28) || 'Untitled Tune';
};
$('pcPlay').onclick = () => {
  if (PC.counting) return;
  if (PC.playing) {
    PC.playing = false;
    PC.rec = false;
    pcDraw();
    return;
  }
  if (PC.met) {
    PC.counting = true;
    pcDraw();
    const spb = (60 / PC.sg.bpm) * 1000;
    for (let i = 0; i < 4; i++) setTimeout(() => SND.note('click', 60, 0.1), i * spb);
    setTimeout(
      () => {
        PC.counting = false;
        PC.playing = true;
        pcSync({ nosnap: 1 });
        pcDraw();
      },
      4 * spb - 120
    );
    return;
  }
  PC.playing = true;
  pcSync({ nosnap: 1 });
  pcDraw();
};
$('pcUndo').onclick = () => {
  if (!PC.undo.length) return;
  PC.redo.push(JSON.stringify(PC.sg));
  PC.sg = JSON.parse(PC.undo.pop());
  PC.snap = JSON.stringify(PC.sg);
  pcSync({ nosnap: 1 });
  pcDraw();
};
$('pcRedo').onclick = () => {
  if (!PC.redo.length) return;
  PC.undo.push(JSON.stringify(PC.sg));
  PC.sg = JSON.parse(PC.redo.pop());
  PC.snap = JSON.stringify(PC.sg);
  pcSync({ nosnap: 1 });
  pcDraw();
};
function pcTranspose(d) {
  const sg = PC.sg;
  sg.chords = sg.chords.map(c => {
    const [r, q] = pcSplit(c);
    return PC_ROOTS[((r < 0 ? 0 : r) + d + 12) % 12] + q;
  });
  const sh = (arr, lo, hi) =>
    arr &&
    arr.forEach(b =>
      b.forEach((m, i) => {
        if (typeof m === 'number' && m >= 0) {
          let x = m + d;
          if (x > hi) x -= 12;
          if (x < lo) x += 12;
          b[i] = x;
        }
      })
    );
  sh(sg.mel, 60, 84);
  sh(sg.h2.mel, 60, 84);
  sh(sg.bline, 36, 60);
}
$('pcTup').onclick = pcEdit(() => pcTranspose(1));
$('pcTdn').onclick = pcEdit(() => pcTranspose(-1));
$('pcLoop').onclick = () => {
  PC.loopBar = PC.loopBar != null ? null : Math.max(0, PC.sel);
  pcSync({ nosnap: 1 });
  pcDraw();
};
$('pcMet').onclick = () => {
  PC.met = !PC.met;
  pcSync({ nosnap: 1 });
  pcDraw();
};
function pcSetLen(n) {
  const sg = PC.sg,
    o = sg.chords.length;
  if (n === o) return;
  const fit = (a, blank) => {
    if (!a) return a;
    const r = [];
    for (let i = 0; i < n; i++) r.push(i < a.length ? a[i] : JSON.parse(JSON.stringify(blank ? blank(i) : a[i % o])));
    return r;
  };
  sg.chords = fit(sg.chords);
  sg.mel = fit(sg.mel);
  sg.h2.mel = fit(sg.h2.mel);
  sg.bline = fit(sg.bline);
  sg.dpat = fit(sg.dpat);
  if (PC.loopBar != null && PC.loopBar >= n) PC.loopBar = null;
  if (PC.sel >= n) PC.sel = -1;
  for (const k of ['mel', 'h2', 'bass']) for (const a in sg.acc[k]) if (+a.split(',')[0] >= n) delete sg.acc[k][a];
}
$('pcLen').onchange = pcEdit(e => pcSetLen(+e.target.value));
$('pcForm').onchange = pcEdit(e => {
  PC.sg.form = e.target.value;
});
$('pcCh').onclick = e => {
  const b = e.target.closest('[data-b]');
  if (!b) return;
  PC.sel = +b.dataset.b === PC.sel ? -1 : +b.dataset.b;
  if (PC.loopBar != null && PC.sel >= 0) {
    PC.loopBar = PC.sel;
    pcSync({ nosnap: 1 });
  }
  pcDraw();
};
$('pcPk').onclick = e => {
  const sg = PC.sg,
    i = PC.sel;
  if (i < 0) return;
  const r = e.target.closest('[data-r]'),
    q = e.target.closest('[data-q]');
  if (!r && !q) return;
  let [rt, qq] = pcSplit(sg.chords[i]);
  if (r) rt = +r.dataset.r;
  if (q) qq = q.dataset.q;
  sg.chords[i] = PC_ROOTS[rt < 0 ? 0 : rt] + qq;
  for (const k of pcT2(sg.chords[i])) SND.note('harp', 60 + k, 0.8);
  pcSync();
  pcDraw();
};
$('pcPkX').onclick = () => {
  PC.sel = -1;
  pcDraw();
};
const pcBarOf = (sg, b) =>
  JSON.parse(
    JSON.stringify({
      c: sg.chords[b],
      mel: sg.mel[b],
      h2: sg.h2.mel && sg.h2.mel[b],
      bl: sg.bline && sg.bline[b],
      dp: sg.dpat && sg.dpat[b],
      acc: ['mel', 'h2', 'bass'].map(k => [...Array(8).keys()].map(s => (sg.acc[k][b + ',' + s] ? 1 : 0))),
    })
  );
function pcBarTo(sg, b, C) {
  sg.chords[b] = C.c;
  sg.mel[b] = C.mel;
  if (C.h2) {
    sg.h2.mel = sg.h2.mel || pcBlank(sg.chords.length);
    sg.h2.mel[b] = C.h2;
  }
  if (C.bl && sg.bline) sg.bline[b] = C.bl;
  if (C.dp && sg.dpat) sg.dpat[b] = C.dp;
  ['mel', 'h2', 'bass'].forEach((k, ki) =>
    C.acc[ki].forEach((v, s) => {
      if (v) sg.acc[k][b + ',' + s] = 1;
      else delete sg.acc[k][b + ',' + s];
    })
  );
}
$('pcCopy').onclick = () => {
  PC.clip = pcBarOf(PC.sg, PC.sel);
  $('pcCopy').textContent = 'Copied ✓';
  setTimeout(() => {
    $('pcCopy').textContent = 'Copy bar';
  }, 1000);
  pcDraw();
};
$('pcPaste').onclick = pcEdit(() => {
  if (PC.clip && PC.sel >= 0) pcBarTo(PC.sg, PC.sel, JSON.parse(JSON.stringify(PC.clip)));
});
$('pcDup').onclick = pcEdit(() => {
  const sg = PC.sg,
    h = Math.floor(sg.chords.length / 2);
  for (let b = 0; b < h; b++) pcBarTo(sg, b + h, pcBarOf(sg, b));
});
for (const [id, f] of [
  ['pcLead', 'lead'],
  ['pcHarm', 'harm'],
])
  $(id).onchange = pcEdit(e => {
    PC.sg[f] = e.target.value;
    if (f === 'lead') SND.note(PC.sg.lead, 72, 0.5);
  });
$('pcH2').onchange = pcEdit(e => {
  PC.sg.h2.i = e.target.value;
  if (e.target.value !== 'none') {
    PC.sg.h2.mel = PC.sg.h2.mel || pcBlank(PC.sg.chords.length);
    SND.note(e.target.value, 76, 0.5);
  }
});
$('pcBass').onchange = pcEdit(e => {
  const sg = PC.sg,
    v = e.target.value;
  if (v === 'custom') {
    if (!sg.bline) {
      sg.bline = pcBassOf(Object.assign({}, sg, { bass: sg._blast || 'oom' }));
    }
  } else {
    sg.bline = null;
    sg._blast = v;
  }
  sg.bass = v;
});
$('pcDrums').onchange = pcEdit(e => {
  const sg = PC.sg,
    v = e.target.value;
  if (v === 'custom') {
    if (!sg.dpat)
      sg.dpat = pcDrumBars(Object.assign({}, sg, { drums: sg._dlast || 'light' })).map(B =>
        JSON.parse(JSON.stringify(B))
      );
  } else {
    sg.dpat = null;
    sg._dlast = v;
  }
  sg.drums = v;
});
$('pcSwing').onchange = pcEdit(e => {
  PC.sg.swing = e.target.value === '1';
});
$('pcBpm').oninput = e => {
  PC.sg.bpm = +e.target.value;
  $('pcBpmV').textContent = PC.sg.bpm + ' BPM';
};
$('pcBpm').onchange = () => {
  pcSync();
  pcDraw();
};
$('pcMix').addEventListener('input', e => {
  const k = e.target.dataset.mx;
  if (k) PC.sg.vol[k] = +e.target.value / 100;
});
$('pcMix').addEventListener('change', e => {
  if (e.target.dataset.mx) {
    pcSync();
  }
});
$('pcMix').addEventListener('click', e => {
  const b = e.target.closest('[data-mu]');
  if (!b) return;
  const k = b.dataset.mu;
  PC.sg.mute[k] = !PC.sg.mute[k];
  pcSync();
  pcDraw();
});
$('pcGen').onclick = pcEdit(() => {
  PC.sg.mel = pcCompose(PC.sg);
  PC.sg.acc.mel = {};
  if (!PC.playing) PC.playing = true;
});
$('pcAutoH').onclick = pcEdit(() => {
  const sg = PC.sg,
    [k, q] = pcSplit(sg.chords[0]),
    sc = (/^(m|m7|dim)$/.test(q) ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(x => (x + k) % 12);
  sg.h2.mel = sg.mel.map(bar =>
    bar.map(m => {
      if (m == null || m === -1) return m;
      let i = sc.indexOf(m % 12);
      if (i < 0) return m + 4 > 84 ? m - 8 : m + 4;
      let up = m + ((sc[(i + 2) % 7] - sc[i] + 12) % 12);
      if (up > 84) up = m - ((sc[i] - sc[(i + 5) % 7] + 12) % 12);
      return up;
    })
  );
  if (sg.h2.i === 'none') sg.h2.i = sg.lead === 'flute' ? 'strings' : 'flute';
  if (sg.vol.harm2 == null) sg.vol.harm2 = 1;
});
$('pcEd').onclick = () => {
  PC.edit = !PC.edit;
  pcDraw();
};
$('pcTabs').onclick = e => {
  const b = e.target.closest('[data-tr]');
  if (!b) return;
  PC.tr = b.dataset.tr;
  pcDraw();
};
$('pcClr').onclick = pcEdit(() => {
  const sg = PC.sg,
    n = sg.chords.length;
  if (PC.tr === 'mel') sg.mel = pcBlank(n);
  else if (PC.tr === 'h2') sg.h2.mel = pcBlank(n);
  else {
    sg.bline = pcBlank(n);
    sg.bass = 'custom';
  }
  sg.acc[PC.tr] = {};
});
$('pcRec').onclick = () => {
  PC.rec = !PC.rec;
  if (PC.rec && !PC.playing) {
    PC.playing = true;
    pcSync({ nosnap: 1 });
  }
  if (!PC.rec && PC.dirty) {
    PC.dirty = false;
    pcSync();
  }
  pcDraw();
};
$('pcNew').onclick = () => {
  PC.sg = pcNewSong();
  PC.sel = -1;
  PC.loopBar = null;
  pcFresh();
  pcSync({ nosnap: 1 });
  pcDraw();
};
$('pcSave').onclick = () => {
  const L = pcSongs(),
    sg = JSON.parse(JSON.stringify(pcFix(PC.sg))),
    i = L.findIndex(s => s.id === sg.id);
  if (i < 0 && L.length >= PC_MAX) {
    showDialog([`The songbook is full (${PC_MAX} songs). Remove one to make room.`]);
    return;
  }
  if (i < 0) L.push(sg);
  else L[i] = sg;
  pcRegister();
  try {
    SND.fx('confirm');
  } catch (e) {
    errNote(e, 128);
  }
  pcDraw();
  $('pcSave').textContent = 'Saved ✓';
  setTimeout(() => {
    $('pcSave').textContent = 'Save to songbook';
  }, 1400);
};
$('pcX').onclick = () => pcClose();
$('pcBook').onclick = e => {
  const L = pcSongs(),
    g = a => e.target.closest('[data-' + a + ']'),
    ld = g('ld'),
    dl = g('del'),
    hm = g('home'),
    cd = g('code');
  if (ld) {
    PC.sg = pcFix(JSON.parse(JSON.stringify(L[+ld.dataset.ld])));
    PC.sel = -1;
    PC.loopBar = null;
    pcFresh();
    PC.playing = true;
    pcSync({ nosnap: 1 });
    pcDraw();
  }
  if (hm) {
    const s = L[+hm.dataset.home];
    S.flags.homeSong = S.flags.homeSong === s.id ? null : s.id;
    pcRegister();
    pcDraw();
  }
  if (cd) {
    const s = L[+cd.dataset.code];
    $('pcCodeW').hidden = false;
    $('pcCodeT').textContent =
      `The code for “${s.name}”. Copy it to keep it safe or share it; paste a code to load a song.`;
    $('pcCode').value = pcEncode(s);
    $('pcCodeW').scrollIntoView({ block: 'nearest' });
  }
  if (dl) {
    const s = L[+dl.dataset.del];
    askChoice(`Tear “${s.name}” out of the songbook?`, ['Keep it', 'Tear it out']).then(c => {
      if (c === 1) {
        L.splice(+dl.dataset.del, 1);
        if (S.flags.homeSong === s.id) S.flags.homeSong = null;
        if (S.flags.gramo && S.flags.gramo.id === s.id) S.flags.gramo = null;
      }
      openSheet(pcOv);
      pcDraw();
    });
  }
};
// #endregion
// #region song codes
/* ---- song codes ---- */
function pcEncode(sg) {
  const o = JSON.parse(JSON.stringify(sg));
  delete o._blast;
  delete o._dlast;
  return 'DDSONG1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
}
function pcDecode(t) {
  try {
    const m = /DDSONG1:([A-Za-z0-9+/=]+)/.exec(String(t).replace(/\s+/g, ''));
    if (!m) return null;
    const o = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    if (
      !Array.isArray(o.chords) ||
      !o.chords.length ||
      o.chords.length > 16 ||
      !o.chords.every(c => typeof c === 'string' && pcSplit(c)[0] >= 0)
    )
      return null;
    const sg = pcFix(Object.assign(pcNewSong(), o, { id: Date.now().toString(36) }));
    sg.bpm = Math.max(60, Math.min(180, +sg.bpm || 100));
    sg.name = String(sg.name || 'Shared Song').slice(0, 28);
    if (!PC_LEADS.some(l => l[0] === sg.lead)) sg.lead = 'piano';
    return sg;
  } catch (e) {
    return null;
  }
}
$('pcCodeCp').onclick = () => {
  const t = $('pcCode');
  t.select();
  try {
    navigator.clipboard.writeText(t.value);
  } catch (e) {
    try {
      document.execCommand('copy');
    } catch (_) {
      errNote(_, 129);
    }
  }
  $('pcCodeCp').textContent = 'Copied ✓';
  setTimeout(() => {
    $('pcCodeCp').textContent = 'Copy';
  }, 1200);
};
$('pcCodeLd').onclick = () => {
  const sg = pcDecode($('pcCode').value);
  if (!sg) {
    $('pcCodeT').textContent = 'That code doesn’t look right. It should start with DDSONG1:';
    return;
  }
  PC.sg = sg;
  PC.sel = -1;
  PC.loopBar = null;
  pcFresh();
  PC.playing = true;
  pcSync({ nosnap: 1 });
  $('pcCodeW').hidden = true;
  pcDraw();
};
$('pcCodeX').onclick = () => {
  $('pcCodeW').hidden = true;
};
$('pcImp').onclick = () => {
  $('pcCodeW').hidden = false;
  $('pcCodeT').textContent = 'Paste a song code (it starts with DDSONG1:), then Load this code. Save it to keep it.';
  $('pcCode').value = '';
  $('pcCode').focus();
};
// #endregion
// #region sheet music: the game's own songs, turned into songs you can edit
/* ---- sheet music: the game's own songs, turned into songs you can edit ---- */
const pcSheets = () => (S.flags.sheets = S.flags.sheets || ['town', 'homestead']);
function pcFromSheet(k) {
  const D = SND.songDef(k),
    P = PIANO_SONGS.find(s => s[0] === k);
  if (!D) return null;
  let ch = D.chords.split(' ').filter(Boolean);
  const n = [4, 8, 12, 16].find(x => x >= Math.min(16, ch.length)) || 16;
  ch = Array.from({ length: n }, (_, i) => ch[i % ch.length]);
  const fixC = c => {
    const m = /^([A-G][#b]?)(m?)(7?)$/.exec(c);
    if (!m) return 'C';
    let r = m[1];
    r = { Db: 'C#', 'D#': 'Eb', Gb: 'F#', 'G#': 'Ab', 'A#': 'Bb' }[r] || r;
    return r + (m[2] && m[3] ? 'm7' : m[2] || m[3]);
  };
  const mel = ch.map((_, b) => {
    const tk = (D.mel[b % D.mel.length] || '').split(/\s+/);
    return Array.from({ length: 8 }, (_, s) => {
      const t = (tk[s] || '.').replace(/[\^~!]$/, '');
      if (t === '-') return -1;
      if (t === '.') return null;
      let m = pcMidi(t);
      if (m == null) return null;
      while (m < 60) m += 12;
      while (m > 84) m -= 12;
      return m;
    });
  });
  const lead = PC_LEADS.some(l => l[0] === D.lead) ? D.lead : 'piano',
    harm = (D.harm || []).find(h => PC_HARM.some(x => x[0] === h)) || 'none',
    drums = PC_DRUMS.some(x => x[0] === D.drums) ? D.drums : 'march';
  return pcFix(
    Object.assign(pcNewSong(), {
      name: (P ? P[1] : k) + ' (my take)',
      bpm: Math.max(60, Math.min(180, D.bpm)),
      lead,
      harm,
      bass: PC_BASS.some(x => x[0] === D.bass) ? D.bass : 'long',
      drums,
      swing: !!D.swing,
      chords: ch.map(fixC),
      mel,
    })
  );
}
$('pcSheets').onclick = e => {
  const b = e.target.closest('[data-sheet]');
  if (!b) return;
  const sg = pcFromSheet(b.dataset.sheet);
  if (!sg) return;
  PC.sg = sg;
  PC.sel = -1;
  PC.loopBar = null;
  pcFresh();
  PC.playing = true;
  pcSync({ nosnap: 1 });
  pcDraw();
};
function pcGiveSheet() {
  const own = pcSheets(),
    left = PIANO_SONGS.map(s => s[0]).filter(k => !own.includes(k));
  if (!left.length) return null;
  const k = pick(left);
  own.push(k);
  return PIANO_SONGS.find(s => s[0] === k)[1];
}
function pcOpen() {
  PC.sg = pcFix(PC.sg || pcNewSong());
  PC.sel = -1;
  PC.playing = false;
  PC.rec = false;
  PC.counting = false;
  pcFresh();
  pcDraw();
  openSheet(pcOv, $('pcPlay'));
  cancelAnimationFrame(PC.raf);
  let lastB = -1;
  const loop = () => {
    if (pcOv.hidden) return;
    const P = SND.pos && SND.pos();
    if (P && PC.playing && P.name === PC.key) {
      pcGrid(P.beat);
      const ord = pcOrder(PC.sg, pcPrevOpts()),
        bi = ord[Math.floor(P.beat / 4) % ord.length];
      [...$('pcCh').children].forEach((b, i) => b.classList.toggle('play', i === bi));
      if (PC.dirty && P.beat < lastB) {
        PC.dirty = false;
        pcSync();
      }
      lastB = P.beat;
    }
    PC.raf = requestAnimationFrame(loop);
  };
  loop();
}
hook(
  'pcClose',
  'v3.226: sheet music: the game’s own songs, turned into…',
  pc0 =>
    function () {
      if (PC.dirty) {
        PC.dirty = false;
        pcSync();
      }
      PC.rec = false;
      pc0();
    }
);
// #endregion
// #region your music around the homestead
/* ---- your music around the homestead ---- */
FURN.gramophone = {
  n: 'Gramophone',
  price: 2500,
  d: 'Plays any song from your songbook.',
  say: 'A brass horn and a hand crank.',
};
FURN_CAT.gramophone = 'corner';
MON.f_gramophone = {
  pal: { b: '#c8902a', B: '#ffd34a', w: '#5a3418', W: '#8a5a2a', k: '#1a1418' },
  map: [
    '....BBBB..',
    '...BbbbbB.',
    '..Bbk..bB.',
    '...BbbbB..',
    '....bB....',
    '....b.....',
    'WWWWWWWW..',
    'wwwkkwww..',
    'wwwwwwww..',
    'w......w..',
  ],
};
FURN_ISO.gramophone = (a, o) => {
  o.B(0.2, 0.8, 0, 0.5, 0.2, 0.8, '#5a3418', '#8a5a2a');
  o.C(0.5, 0.5, 0.22, 0.5, 0.53, '#1a1418', '#2a2428');
  o.B(0.48, 0.52, 0.5, 0.95, 0.48, 0.52, '#c8902a');
  const [x, y] = o.P(0.62, 1.25, 0.35);
  a.E(x, y, 4.6, 3.6, '#c8902a');
  a.E(x + 0.6, y + 0.4, 3, 2.2, '#ffd34a');
  a.E(x + 1, y + 0.7, 1.4, 1, '#5a3418');
  a.L([o.P(0.5, 0.95, 0.5), [x - 2, y + 2]], 1, '#c8902a');
};
function gramoMenu() {
  const L = pcSongs(),
    on = S.flags.gramo;
  if (!L.length) return showDialog(['The gramophone needs a song. Write one at a piano and save it to your songbook.']);
  return askChoice(
    on
      ? `The gramophone is playing “${(L.find(s => s.id === on.id) || {}).name || 'a song'}”.`
      : 'You wind the crank. Which song?',
    [...L.map(s => s.name), on ? 'Lift the needle' : 'Never mind']
  ).then(k => {
    if (k === L.length) {
      if (on) {
        S.flags.gramo = null;
        say('The record winds down to silence.');
      }
      return;
    }
    if (k < 0 || k >= L.length) return;
    S.flags.gramo = { id: L[k].id };
    pcRegister();
    say(`The needle drops. “${L[k].name}” crackles to life.`);
  });
}
hook(
  'homeNpcs',
  'v3.226: your music around the homestead',
  hn =>
    function () {
      const L = hn();
      for (const n of L)
        if (n.furn === 'gramophone' && !n._gm) {
          n._gm = 1;
          n.talk = () => {
            gramoMenu();
            return null;
          };
        }
      return L;
    }
);
const gramoHere = () => {
  const h = S.flags.home;
  return !!(h && h.placed && h.placed.some(p => p.id === 'gramophone'));
};
hook(
  'sndPick',
  'v3.226: your music around the homestead',
  sp =>
    function () {
      if (!pcOv.hidden || !S || S.scene !== 'castle' || !IM) return sp();
      const L = pcSongs(),
        has = id => id && L.some(s => s.id === id);
      if (IM.id === 'farmhouse' && S.flags.gramo && has(S.flags.gramo.id) && gramoHere())
        return 'my_' + S.flags.gramo.id;
      if ((IM.id === 'farmhouse' || IM.id === 'farm') && has(S.flags.homeSong)) {
        const r = sp();
        if (r === 'homestead' || r === 'night' || r === 'town' || r === 'overworld' || r == null)
          return 'my_' + S.flags.homeSong;
        return r;
      }
      return sp();
    }
);
// #endregion
// #region busking: play your song at the inn piano for tips
/* ---- busking: play your song at the inn piano for tips ---- */
function buskScore(sg) {
  pcFix(sg);
  let s = 0;
  const notes = sg.mel.flat().filter(m => typeof m === 'number' && m >= 0).length,
    slots = sg.chords.length * 8,
    dens = notes / slots;
  s += dens > 0.25 && dens < 0.75 ? 3 : dens > 0.1 ? 1 : 0;
  s += Math.min(3, new Set(sg.chords).size - 1);
  s += sg.drums !== 'none' ? 1 : 0;
  s += sg.bass !== 'none' ? 1 : 0;
  s += sg.harm !== 'none' ? 1 : 0;
  s += sg.h2.i !== 'none' && sg.h2.mel ? 2 : 0;
  s += Object.keys(sg.acc.mel).length ? 1 : 0;
  s += sg.bpm >= 80 && sg.bpm <= 150 ? 1 : 0;
  s += sg.chords.length >= 8 ? 1 : 0;
  s += sg.form === 'aaba' ? 1 : 0;
  s += sg.chords.some(c => /M7|m7|sus|dim/.test(c)) ? 1 : 0;
  return s;
} /* up to about 16 */
function busk() {
  const L = pcSongs(),
    day = S.flags.day || 0,
    B = (S.flags.busk = S.flags.busk || {});
  if (!L.length) return showDialog(['You’ll need a song in your songbook first.']);
  if (B[IM.id] === day) return showDialog(['The crowd here has heard you play today. Come back tomorrow.']);
  return askChoice('Which song do you play for the room?', [...L.map(s => s.name), 'Never mind']).then(k => {
    if (k < 0 || k >= L.length) return;
    const sg = L[k],
      sc = buskScore(sg) + Math.random() * 4,
      tips = Math.round(
        (15 + sc * 9 + Math.random() * 20) * (IM.id.includes('highmere') || IM.id.includes('coral') ? 1.3 : 1)
      );
    B[IM.id] = day;
    S.gil += tips;
    try {
      gLog('busk', { tips, song: sg.name, town: IM.id.replace(/^inn_/, '').replace(/^./, c => c.toUpperCase()) });
    } catch (e) {
      errNote(e, 130);
    }
    S.pianoReq = { k: 'my_' + sg.id, inn: IM.id, mine: 1 };
    pcRegister();
    const sheet = sc > 9 && Math.random() < 0.35 ? pcGiveSheet() : null;
    const crowd =
      sc > 13
        ? ['The whole inn is on its feet. Someone is crying into their ale.', '“ENCORE!” shouts half the room.']
        : sc > 9
          ? ['Mugs thump the tables in time.', 'A couple gets up to dance by the fire.']
          : sc > 5
            ? ['A few heads nod along.', 'Polite applause, and one enthusiastic drunk.']
            : ['The barkeep winces once or twice.', 'A dog howls along. That counts, right?'];
    showDialog([
      `${thief().name} sits down and plays “${sg.name}”.`,
      pick(crowd),
      `The tip jar comes back with ${fmtG(tips)}.`,
      ...(sheet
        ? [`An old sailor slides you a folded sheet of music: “${sheet}”. It’s in your songbook’s sheet music now.`]
        : []),
    ]);
    renderMenu();
  });
}
function pianoMenu(where) {
  const inn = IM && IM.inn,
    opts = ['Write a song', 'Play from your songbook', ...(inn ? ['Play for tips'] : []), 'Leave it'];
  return askChoice(`${where || 'The piano'} is free. The keys are worn smooth by a hundred players.`, opts).then(c => {
    const o = opts[c];
    if (o === 'Write a song') return pcOpen();
    if (o === 'Play for tips') return busk();
    if (o === 'Play from your songbook') {
      const L = pcSongs();
      if (!L.length) return showDialog(['Your songbook is empty. Write a song first.']);
      return askChoice('Which song?', [...L.map(s => s.name), 'Never mind']).then(k => {
        if (k < 0 || k >= L.length) return;
        S.pianoReq = { k: pcKey(L[k]), inn: IM.id, mine: 1 };
        pcRegister();
        showDialog([
          `${thief().name} sits down and plays “${L[k].name}”. ${pick(['A few patrons raise their mugs.', 'Someone at the bar starts humming along.', 'The room goes quiet to listen.'])}`,
        ]);
      });
    }
  });
}
// #endregion
// #region the bard sells sheet music
/* the bard sells sheet music */
function bardPatch(n) {
  if (n.spr !== 'bard' || n._sm) return;
  n._sm = 1;
  const t0 = n.talk;
  n.talk = () => {
    askChoice('Bard: “A song for the road? Or sheet music, to learn one yourself? 60 G a page.”', [
      'Chat',
      'Buy sheet music · 60 G',
      'Never mind',
    ]).then(c => {
      if (c === 0) return showDialog(t0());
      if (c !== 1) return;
      if (S.gil < 60) return showDialog(['Bard: “Sixty, friend. Art isn’t free. Neither is ale.”']);
      const nm = pcGiveSheet();
      if (!nm) return showDialog(['Bard: “You’ve got every page I own. Write me something new!”']);
      S.gil -= 60;
      renderMenu();
      showDialog([
        `Bard: “${nm}. Mind the key change.” You tuck the sheet music away. Start a song from it at any piano.`,
      ]);
    });
    return null;
  };
}
hook(
  'innNpcs',
  'v3.226: the bard sells sheet music',
  inN =>
    function (town) {
      const L = inN.apply(this, arguments);
      L.forEach(bardPatch);
      return L;
    }
);
for (const id of Object.keys(MAPS))
  if (MAPS[id] && MAPS[id].inn && Array.isArray(MAPS[id].npcs)) MAPS[id].npcs.forEach(bardPatch);
for (const s of pcSongs()) pcFix(s);
pcRegister();
// #endregion
setTimeout(pcRegister, 1500);
