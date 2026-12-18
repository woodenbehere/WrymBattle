/* ================= v3.225.2: the drum track shows under the melody, and you can edit it step by step ================= */
const PC_DL = [
    ['crash', 'Crash'],
    ['hat', 'Hat'],
    ['snare', 'Snare'],
    ['tom', 'Tom'],
    ['kick', 'Kick'],
    ['timp', 'Timp'],
  ],
  PC_DGAP = 14;
PC_DRUMS.push(['custom', 'Custom (your edits)']);
const pcDBars = sg => sg.chords.map((c, bi) => (sg.dpat ? sg.dpat[bi] || {} : SND.drumPat(sg.drums, bi)));
hook(
  'pcDef',
  'v3.225.2: the drum track shows under the melody an',
  pd =>
    function (sg) {
      const d = pd(sg);
      if (sg.drums === 'custom') {
        if (sg.dpat) {
          const k = 'pcd_' + sg.id;
          SND.defDrums(k, sg.dpat);
          d.drums = k;
        } else d.drums = 'none';
      }
      return d;
    }
);
hook(
  'pcGrid',
  'v3.225.2: the drum track shows under the melody an',
  pg =>
    function (beat) {
      if (!PC.edit) return;
      const sg = PC.sg,
        cv = $('pcCv'),
        cols = sg.chords.length * 8,
        MH = (PC_HI - PC_LO + 1) * PCH,
        TOT = MH + PC_DGAP + PC_DL.length * PCH,
        W = 40 + cols * PCW;
      pg(beat);
      if (cv.height !== TOT) {
        cv.width = W;
        cv.height = TOT;
        pg(beat);
      }
      const g = cv.getContext('2d'),
        y0 = MH + PC_DGAP,
        bars = pcDBars(sg),
        sw = PCW / 2;
      g.fillStyle = '#0c0a10';
      g.fillRect(0, MH, W, TOT - MH);
      g.fillStyle = '#c8a878';
      g.font = '9px monospace';
      g.fillText('DRUMS', 2, MH + 10);
      PC_DL.forEach(([k, n], r) => {
        const y = y0 + r * PCH;
        g.fillStyle = r % 2 ? '#1a1520' : '#221c28';
        g.fillRect(40, y, cols * PCW, PCH);
        g.fillStyle = '#8a6a3a';
        g.fillText(n, 2, y + 9);
      });
      for (let st = 0; st < cols * 2; st++) {
        g.fillStyle = st % 16 === 0 ? '#8a6a3a' : st % 4 === 0 ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.04)';
        g.fillRect(40 + st * sw, y0, 1, PC_DL.length * PCH);
      }
      const col = {
        crash: '#ffd34a',
        hat: '#86e0ff',
        snare: '#f4f0e6',
        tom: '#e8902a',
        kick: '#e84a4a',
        timp: '#b48cff',
      };
      bars.forEach((B, bi) => {
        for (const [k, steps] of Object.entries(B)) {
          const r = PC_DL.findIndex(l => l[0] === k);
          if (r < 0) continue;
          for (const x of steps) {
            const st = x[0],
              a = Math.max(0.35, Math.min(1, x[1] == null ? 1 : x[1]));
            g.globalAlpha = a;
            g.fillStyle = col[k];
            g.fillRect(40 + (bi * 16 + st) * sw + 1, y0 + r * PCH + 2, sw - 2, PCH - 4);
            g.globalAlpha = 1;
          }
        }
      });
      if (beat != null && beat >= 0) {
        g.fillStyle = 'rgba(122,232,200,.35)';
        g.fillRect(40 + Math.floor(beat * 4) * sw, y0, sw, PC_DL.length * PCH);
      }
    }
);
$('pcCv').addEventListener('pctap', ev => {
  const e = ev.detail,
    cv = $('pcCv'),
    r = cv.getBoundingClientRect(),
    x = ((e.clientX - r.left) * cv.width) / r.width,
    y = ((e.clientY - r.top) * cv.height) / r.height,
    MH = (PC_HI - PC_LO + 1) * PCH,
    y0 = MH + PC_DGAP;
  if (y < y0 || x < 40) return;
  const lane = Math.floor((y - y0) / PCH),
    step = Math.floor((x - 40) / (PCW / 2)),
    sg = PC.sg;
  if (lane < 0 || lane >= PC_DL.length) return;
  const bi = Math.floor(step / 16),
    st = step % 16;
  if (bi >= sg.chords.length) return;
  if (!sg.dpat) {
    sg.dpat = pcDBars(sg).map(B => JSON.parse(JSON.stringify(B)));
  }
  sg.drums = 'custom';
  const k = PC_DL[lane][0],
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
});
$('pcDrums').addEventListener('change', e => {
  const sg = PC.sg;
  if (e.target.value === 'custom') {
    if (!sg.dpat) {
      sg.drums = sg._dlast || 'light';
      sg.dpat = pcDBars(sg).map(B => JSON.parse(JSON.stringify(B)));
      sg.drums = 'custom';
    }
  } else {
    sg.dpat = null;
    sg._dlast = e.target.value;
  }
  pcSync();
  pcDraw();
});
pcRegister();
