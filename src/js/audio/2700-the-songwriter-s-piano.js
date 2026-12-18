/* ================= v3.225: the songwriter's piano — pick chords, backing, bass, drums and tempo, let it write a tune or write your own, and keep a songbook ================= */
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
const PC_ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
  PC_Q = [
    ['', 'Major'],
    ['m', 'Minor'],
    ['7', 'Seven'],
  ];
const PC_LO = 60,
  PC_HI = 84,
  PC_MAX = 10; /* the melody grid runs C4 to C6 */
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
const pcRoot = c =>
  PC_ROOTS.indexOf(
    c
      .replace(/m?7?$/, '')
      .replace('Db', 'C#')
      .replace('D#', 'Eb')
      .replace('Gb', 'F#')
      .replace('G#', 'Ab')
      .replace('A#', 'Bb')
  );
const pcTones = c => {
  const r = pcRoot(c),
    mi = /m/.test(c),
    sv = /7$/.test(c);
  return [r, (r + (mi ? 3 : 4)) % 12, (r + 7) % 12].concat(sv ? [(r + 10) % 12] : []);
};
const PC_NOTE = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
  pcName = m => PC_NOTE[m % 12] + (Math.floor(m / 12) - 1);
// #region the tune-writer: chord tones on the strong beats, scale steps between, a few…
/* the tune-writer: chord tones on the strong beats, scale steps between, a few held notes and breaths, home at the end */
function pcCompose(sg) {
  const R = Math.random,
    k = pcRoot(sg.chords[0]),
    minor = /m/.test(sg.chords[0]) && !/7/.test(sg.chords[0]),
    sc = (minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(x => (x + k) % 12);
  const inScale = m => sc.includes(m % 12),
    near = (m, set) => {
      let best = m,
        bd = 99;
      for (let x = PC_LO; x <= PC_HI; x++)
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
  const motif = RH.map(() => 0);
  let pos = 72 + (R() < 0.5 ? 0 : -5);
  const A = pick(RH),
    B = pick(RH);
  return sg.chords.map((c, bi) => {
    const ct = pcTones(c),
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
      const strong = s % 4 === 0;
      let m;
      if (strong) m = near(pos + Math.round((R() - 0.5) * 6), ct);
      else {
        const step = pick([-2, -1, 1, 2, 1, -1, 3, -3]);
        m = pos + step;
        let g = 0;
        while (!inScale(m) && g++ < 3) m += step > 0 ? 1 : -1;
      }
      if (last && s === 4) m = near(pos, [k]);
      m = Math.max(PC_LO + 2, Math.min(PC_HI - 3, m));
      if (m > 80 && R() < 0.5) m -= 12;
      if (m < 64 && R() < 0.5) m += 12;
      pos = m;
      cur = m;
      bar.push(m);
    }
    if (last) {
      bar[5] = -1;
      bar[6] = -1;
      bar[7] = null;
    }
    if (bar[0] == null && bi === 0) {
      bar[0] = near(72, ct);
    }
    return bar;
  });
}
function pcDef(sg) {
  if (!sg.mel) sg.mel = pcCompose(sg);
  const harm = sg.harm === 'none' ? [] : [sg.harm];
  return {
    bpm: sg.bpm,
    swing: !!sg.swing,
    lead: sg.lead,
    harm,
    bass: sg.bass === 'none' ? '' : sg.bass,
    drums: sg.drums,
    chords: sg.chords.join(' '),
    mel: sg.mel.map(bar => bar.map(m => (m == null ? '.' : m === -1 ? '-' : pcName(m))).join(' ')),
  };
}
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
pcOv.innerHTML = `<style>
#pcOv .card{max-width:720px;width:min(96vw,720px);max-height:94vh;overflow:auto;padding:14px}
#pcOv .pc-top{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#pcOv .pc-top input{flex:1;min-width:140px;background:#120e16;color:#ffe9b0;border:2px solid #8a6a3a;padding:8px;font:inherit;font-size:16px}
#pcOv h3{margin:14px 0 6px;font-size:12px;letter-spacing:3px;color:#c8a878}
#pcOv .pc-ch{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}#pcOv .pc-ch button{padding:10px 0;background:#2a2230;color:#ffe9b0;border:2px solid #6a5238;font:inherit;font-size:15px}
#pcOv .pc-ch button.on{border-color:#ffd34a;background:#3a3020}#pcOv .pc-ch button.play{box-shadow:0 0 0 2px #7ae8c8 inset}
#pcOv .pc-pk{display:none;margin-top:6px;padding:8px;border:2px solid #6a5238;background:#191420}#pcOv .pc-pk.on{display:block}
#pcOv .pc-pk .rt{display:grid;grid-template-columns:repeat(6,1fr);gap:3px}#pcOv .pc-pk .q{display:flex;gap:3px;margin-top:6px}
#pcOv .pc-pk button{padding:8px 0;flex:1;background:#2a2230;color:#ffe9b0;border:2px solid #5a4630;font:inherit}#pcOv .pc-pk button.on{border-color:#ffd34a;color:#ffd34a}
#pcOv .pc-dials{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}#pcOv label{display:flex;flex-direction:column;font-size:12px;color:#c8a878;gap:3px}
#pcOv select{background:#120e16;color:#ffe9b0;border:2px solid #6a5238;padding:6px;font:inherit;font-size:15px}#pcOv input[type=range]{accent-color:#ffd34a;height:26px}
#pcOv .pc-grid{overflow:auto;border:2px solid #6a5238;background:#120e16;max-height:46vh;touch-action:pan-x pan-y}
#pcOv canvas{display:block;image-rendering:pixelated}#pcOv .pc-scr{display:flex;gap:6px;align-items:center;margin-top:6px}#pcOv .pc-scr input{flex:1}#pcOv .pc-grid::-webkit-scrollbar{height:14px;width:12px}#pcOv .pc-grid::-webkit-scrollbar-thumb{background:#8a6a3a}#pcOv .pc-grid::-webkit-scrollbar-track{background:#1a1520}#pcOv .narow{flex-wrap:wrap}
#pcOv .pc-book{display:flex;flex-direction:column;gap:4px}#pcOv .pc-book div{display:flex;gap:6px;align-items:center;justify-content:space-between;padding:6px;border:1px solid #4a3a2a}
</style>
<div class="card nm"><div class="shop-h"><h2>The Piano</h2><span class="tip" id="pcWhere"></span></div>
 <div class="pc-top"><input id="pcName" maxlength="28" aria-label="Song name"><button class="btn" id="pcPlay" type="button">▶ Play</button></div>
 <h3>CHORDS</h3><p class="tip" style="margin:0 0 6px">Tap a bar to change its chord.</p><div class="pc-ch" id="pcCh"></div>
 <div class="pc-pk" id="pcPk"><div class="rt" id="pcRt"></div><div class="q" id="pcQ"></div></div>
 <h3>THE BAND</h3><div class="pc-dials">
  <label>Tempo <span id="pcBpmV"></span><input type="range" id="pcBpm" min="60" max="180" step="2"></label>
  <label>Melody<select id="pcLead"></select></label><label>Backing<select id="pcHarm"></select></label>
  <label>Bass<select id="pcBass"></select></label><label>Drums<select id="pcDrums"></select></label>
  <label>Feel<select id="pcSwing"><option value="0">Straight</option><option value="1">Swing</option></select></label></div>
 <div class="narow" style="margin-top:10px"><button class="btn" id="pcGen" type="button">♪ New tune</button><button class="btn ghost" id="pcEd" type="button">Edit melody</button><button class="btn ghost" id="pcClr" type="button">Clear melody</button></div>
 <div id="pcGridW" hidden><h3>MELODY</h3><p class="tip" style="margin:0 0 6px">Tap to place a note. Tap the square after it to hold it longer. Tap a note again to remove it. Tap the keys to hear a note. Gold rows are the notes of each bar’s chord. The drums are underneath: tap a square to add or remove a hit.</p><div class="pc-grid" id="pcGrid"><canvas id="pcCv"></canvas></div><div class="pc-scr"><button class="btn sm" type="button" id="pcL">◀</button><input type="range" id="pcScr" min="0" max="1000" value="0" aria-label="Scroll the melody"><button class="btn sm" type="button" id="pcR">▶</button></div></div>
 <h3>SONGBOOK</h3><div class="pc-book" id="pcBook"></div>
 <div class="narow" style="margin-top:12px"><button class="btn" id="pcSave" type="button">Save to songbook</button><button class="btn ghost" id="pcNew" type="button">New song</button><button class="btn ghost" id="pcX" type="button">Done ↩</button></div></div>`;
$('nameOv').parentNode.appendChild(pcOv);
const PC = { sg: null, edit: false, sel: -1, playing: false, rev: 0, raf: 0 };
const pcOpts = (el, L, v) => {
  el.innerHTML = L.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
};
function pcSync() {
  const sg = PC.sg;
  PC.rev++;
  if (PC.playing) {
    const k = 'pc_prev' + PC.rev;
    try {
      SND.define(k, pcDef(sg));
    } catch (e) {
      errNote(e, 126);
    }
    PC.key = k;
  }
}
function pcDraw() {
  const sg = PC.sg;
  $('pcName').value = sg.name;
  $('pcBpm').value = sg.bpm;
  $('pcBpmV').textContent = sg.bpm + ' BPM';
  pcOpts($('pcLead'), PC_LEADS, sg.lead);
  pcOpts($('pcHarm'), PC_HARM, sg.harm);
  pcOpts($('pcBass'), PC_BASS, sg.bass);
  pcOpts($('pcDrums'), PC_DRUMS, sg.drums);
  $('pcSwing').value = sg.swing ? '1' : '0';
  $('pcCh').innerHTML = sg.chords
    .map((c, i) => `<button type="button" data-b="${i}" class="${i === PC.sel ? 'on' : ''}">${esc(c)}</button>`)
    .join('');
  const pk = $('pcPk');
  pk.classList.toggle('on', PC.sel >= 0);
  if (PC.sel >= 0) {
    const c = sg.chords[PC.sel],
      r = pcRoot(c),
      q = /7$/.test(c) ? '7' : /m/.test(c) ? 'm' : '';
    $('pcRt').innerHTML = PC_ROOTS.map(
      (n, i) => `<button type="button" data-r="${i}" class="${i === r ? 'on' : ''}">${n}</button>`
    ).join('');
    $('pcQ').innerHTML =
      PC_Q.map(([k, n]) => `<button type="button" data-q="${k}" class="${k === q ? 'on' : ''}">${n}</button>`).join(
        ''
      ) + `<button type="button" data-q="x">Done</button>`;
  }
  $('pcPlay').textContent = PC.playing ? '■ Stop' : '▶ Play';
  $('pcGridW').hidden = !PC.edit;
  $('pcEd').textContent = PC.edit ? 'Hide melody' : 'Edit melody';
  const L = pcSongs();
  $('pcBook').innerHTML = L.length
    ? L.map(
        (s, i) =>
          `<div><span>${esc(s.name)} <span class="tip">· ${s.bpm} BPM</span></span><span><button class="btn sm" type="button" data-ld="${i}">Load</button> <button class="btn sm ghost" type="button" data-del="${i}">✕</button></span></div>`
      ).join('')
    : '<p class="tip">No songs yet. Save one and the pianist will play it on request.</p>';
  $('pcWhere').textContent = `${L.length}/${PC_MAX} songs`;
  pcGrid();
}
// #endregion
// #region the melody grid: 8 slots a bar, one note at a time, C4 at the bottom to C6…
/* the melody grid: 8 slots a bar, one note at a time, C4 at the bottom to C6 at the top */
const PCW = 16,
  PCH = 12;
function pcGrid(beat) {
  if (!PC.edit) return;
  const sg = PC.sg,
    cv = $('pcCv'),
    cols = sg.chords.length * 8,
    rows = PC_HI - PC_LO + 1,
    W = 40 + cols * PCW,
    H = rows * PCH;
  if (cv.width !== W) {
    cv.width = W;
    cv.height = H;
  }
  const g = cv.getContext('2d');
  g.fillStyle = '#120e16';
  g.fillRect(0, 0, W, H);
  for (let r = 0; r < rows; r++) {
    const m = PC_HI - r,
      blk = [1, 3, 6, 8, 10].includes(m % 12);
    g.fillStyle = blk ? '#1a1520' : '#221c28';
    g.fillRect(40, r * PCH, cols * PCW, PCH);
    g.fillStyle = blk ? '#2a2a30' : '#e8e4dc';
    g.fillRect(0, r * PCH, blk ? 26 : 38, PCH - 1);
    if (m % 12 === 0) {
      g.fillStyle = '#8a6a3a';
      g.font = '9px monospace';
      g.fillText(pcName(m), 27 - (blk ? 0 : 0), r * PCH + 9);
    }
  }
  sg.chords.forEach((c, bi) => {
    const tn = pcTones(c);
    for (let r = 0; r < rows; r++)
      if (tn.includes((PC_HI - r) % 12)) {
        g.fillStyle = 'rgba(255,211,74,.07)';
        g.fillRect(40 + bi * 8 * PCW, r * PCH, 8 * PCW, PCH);
      }
    g.fillStyle = '#8a6a3a';
    g.fillRect(40 + bi * 8 * PCW, 0, 1, H);
    g.fillStyle = '#ffd34a';
    g.font = '10px monospace';
    g.fillText(c, 42 + bi * 8 * PCW, 10);
  });
  for (let s = 0; s < cols; s++)
    if (s % 2 === 0) {
      g.fillStyle = 'rgba(255,255,255,.04)';
      g.fillRect(40 + s * PCW, 0, 1, H);
    }
  const mel = sg.mel || [];
  let cur = null;
  for (let s = 0; s < cols; s++) {
    const v = (mel[Math.floor(s / 8)] || [])[s % 8];
    if (typeof v === 'number' && v >= 0) {
      cur = v;
    } else if (v !== -1) cur = null;
    if (cur != null) {
      const y = (PC_HI - cur) * PCH,
        st = v !== -1;
      g.fillStyle = st ? '#ffd34a' : '#c8a040';
      g.fillRect(40 + s * PCW + (st ? 1 : 0), y + 1, PCW - (st ? 1 : 0), PCH - 2);
      if (st) {
        g.fillStyle = '#fff3c4';
        g.fillRect(40 + s * PCW + 1, y + 1, 3, PCH - 2);
      }
    }
  }
  if (beat != null && beat >= 0) {
    g.fillStyle = 'rgba(122,232,200,.35)';
    g.fillRect(40 + Math.floor(beat * 2) * PCW, 0, PCW, H);
  }
}
function pcCell(s, m) {
  const sg = PC.sg;
  if (!sg.mel) sg.mel = sg.chords.map(() => Array(8).fill(null));
  const cols = sg.chords.length * 8,
    get = i => (sg.mel[Math.floor(i / 8)] || [])[i % 8],
    set = (i, v) => {
      sg.mel[Math.floor(i / 8)][i % 8] = v;
    };
  const pitchAt = i => {
    let j = i;
    while (j >= 0 && get(j) === -1) j--;
    return j >= 0 && typeof get(j) === 'number' ? get(j) : null;
  };
  const here = pitchAt(s),
    v = get(s);
  if (typeof v === 'number' && v >= 0 && v === m) {
    set(s, null);
    let j = s + 1;
    while (j < cols && get(j) === -1) {
      set(j, null);
      j++;
    }
  } /* tap a note's start: remove it */ else if (v === -1 && here === m) {
    set(s, null);
    let j = s + 1;
    while (j < cols && get(j) === -1) {
      set(j, null);
      j++;
    }
  } /* tap inside a held note: cut it here */ else if (s > 0 && pitchAt(s - 1) === m && get(s) !== m) {
    const nx = get(s);
    set(s, -1);
    if (nx === -1) {
    } else {
    }
    SND.note(sg.lead, m, 0.3);
  } /* the square right after a note: hold it */ else {
    const nx = s + 1 < cols ? get(s + 1) : null;
    set(s, m);
    if (nx === -1 && pitchAt(s + 1) !== m) {
      let j = s + 1;
      while (j < cols && get(j) === -1) {
        set(j, null);
        j++;
      }
    }
    SND.note(sg.lead, m, 0.5);
  }
  pcSync();
  pcGrid();
}
// #endregion
// #region v3.225.1: only a clean tap places a note; a drag scrolls
/* v3.225.1: only a clean tap places a note; a drag scrolls */
{
  let T0 = null;
  const cv0 = $('pcCv');
  cv0.addEventListener('pointerdown', e => {
    T0 = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
  });
  cv0.addEventListener('pointercancel', () => {
    T0 = null;
  });
  cv0.addEventListener('pointermove', e => {
    if (T0 && Math.hypot(e.clientX - T0.x, e.clientY - T0.y) > 6) T0 = null;
  });
  cv0.addEventListener('pointerup', e => {
    const t = T0;
    T0 = null;
    if (!t || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 6 || performance.now() - t.t > 600) return;
    cv0.dispatchEvent(new CustomEvent('pctap', { detail: { clientX: e.clientX, clientY: e.clientY } }));
  });
}
$('pcCv').addEventListener('pctap', ev => {
  const e = ev.detail,
    cv = $('pcCv'),
    r = cv.getBoundingClientRect(),
    x = ((e.clientX - r.left) * cv.width) / r.width,
    y = ((e.clientY - r.top) * cv.height) / r.height;
  if (x < 40) {
    const m = PC_HI - Math.floor(y / PCH);
    SND.note(PC.sg.lead, m, 0.5);
    return;
  }
  const s = Math.floor((x - 40) / PCW),
    m = PC_HI - Math.floor(y / PCH);
  if (s >= 0 && m >= PC_LO && m <= PC_HI) pcCell(s, m);
});
$('pcCh').onclick = e => {
  const b = e.target.closest('[data-b]');
  if (!b) return;
  PC.sel = +b.dataset.b === PC.sel ? -1 : +b.dataset.b;
  pcDraw();
};
$('pcPk').onclick = e => {
  const sg = PC.sg,
    i = PC.sel;
  if (i < 0) return;
  const c = sg.chords[i],
    r = e.target.closest('[data-r]'),
    q = e.target.closest('[data-q]');
  let root = PC_ROOTS[pcRoot(c)],
    qq = /7$/.test(c) ? '7' : /m/.test(c) ? 'm' : '';
  if (r) root = PC_ROOTS[+r.dataset.r];
  if (q) {
    if (q.dataset.q === 'x') {
      PC.sel = -1;
      pcDraw();
      return;
    }
    qq = q.dataset.q;
  }
  sg.chords[i] = root + qq;
  const base = 36 + pcRoot(sg.chords[i]);
  for (const k of pcTones(sg.chords[i]).slice(0, 3)) SND.note('harp', 48 + ((((k - 48) % 12) + 12) % 12) + 12, 0.8);
  pcSync();
  pcDraw();
};
for (const [id, f] of [
  ['pcLead', 'lead'],
  ['pcHarm', 'harm'],
  ['pcBass', 'bass'],
  ['pcDrums', 'drums'],
])
  $(id).onchange = e => {
    PC.sg[f] = e.target.value;
    if (f === 'lead') SND.note(PC.sg.lead, 72, 0.5);
    pcSync();
  };
$('pcSwing').onchange = e => {
  PC.sg.swing = e.target.value === '1';
  pcSync();
};
$('pcBpm').oninput = e => {
  PC.sg.bpm = +e.target.value;
  $('pcBpmV').textContent = PC.sg.bpm + ' BPM';
};
$('pcBpm').onchange = () => pcSync();
$('pcName').oninput = e => {
  PC.sg.name = e.target.value.slice(0, 28) || 'Untitled Tune';
};
$('pcPlay').onclick = () => {
  PC.playing = !PC.playing;
  if (PC.playing) pcSync();
  pcDraw();
};
$('pcGen').onclick = () => {
  PC.sg.mel = pcCompose(PC.sg);
  if (!PC.playing) PC.playing = true;
  pcSync();
  pcDraw();
};
$('pcClr').onclick = () => {
  PC.sg.mel = PC.sg.chords.map(() => Array(8).fill(null));
  PC.edit = true;
  pcSync();
  pcDraw();
};
$('pcEd').onclick = () => {
  PC.edit = !PC.edit;
  if (PC.edit && !PC.sg.mel) PC.sg.mel = pcCompose(PC.sg);
  pcDraw();
};
$('pcNew').onclick = () => {
  PC.sg = pcNew();
  PC.sel = -1;
  pcSync();
  pcDraw();
};
$('pcSave').onclick = () => {
  const L = pcSongs(),
    sg = JSON.parse(JSON.stringify(PC.sg));
  if (!sg.mel) sg.mel = pcCompose(sg);
  const i = L.findIndex(s => s.id === sg.id);
  if (i < 0 && L.length >= PC_MAX) {
    showDialog([`The songbook is full (${PC_MAX} songs). Remove one to make room.`]);
    return;
  }
  if (i < 0) L.push(sg);
  else L[i] = sg;
  PC.sg.mel = sg.mel;
  pcRegister();
  try {
    SND.fx('confirm');
  } catch (e) {
    errNote(e, 127);
  }
  pcDraw();
  $('pcSave').textContent = 'Saved ✓';
  setTimeout(() => {
    $('pcSave').textContent = 'Save to songbook';
  }, 1400);
};
$('pcBook').onclick = e => {
  const L = pcSongs(),
    ld = e.target.closest('[data-ld]'),
    dl = e.target.closest('[data-del]');
  if (ld) {
    PC.sg = JSON.parse(JSON.stringify(L[+ld.dataset.ld]));
    PC.sel = -1;
    PC.playing = true;
    pcSync();
    pcDraw();
  }
  if (dl) {
    const s = L[+dl.dataset.del];
    askChoice(`Tear “${s.name}” out of the songbook?`, ['Keep it', 'Tear it out']).then(c => {
      if (c === 1) {
        L.splice(+dl.dataset.del, 1);
      }
      openSheet(pcOv);
      pcDraw();
    });
  }
};
$('pcX').onclick = () => pcClose();
{
  const G = $('pcGrid'),
    R = $('pcScr'),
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
function pcOpen() {
  PC.sg = PC.sg || pcNew();
  PC.sel = -1;
  PC.playing = false;
  pcDraw();
  openSheet(pcOv, $('pcPlay'));
  cancelAnimationFrame(PC.raf);
  const loop = () => {
    if (pcOv.hidden) return;
    const P = SND.pos && SND.pos();
    if (P && PC.playing && P.name === PC.key) {
      pcGrid(P.beat);
      const bi = Math.floor(P.beat / 4);
      [...$('pcCh').children].forEach((b, i) => b.classList.toggle('play', i === bi));
    }
    PC.raf = requestAnimationFrame(loop);
  };
  loop();
}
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
function pianoMenu(where) {
  const L = pcSongs();
  return askChoice(`${where || 'The piano'} is free. The keys are worn smooth by a hundred players.`, [
    'Write a song',
    'Play from your songbook',
    'Leave it',
  ]).then(c => {
    if (c === 0) return pcOpen();
    if (c === 1) {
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
pcRegister();
setTimeout(pcRegister, 1500);
// #endregion
