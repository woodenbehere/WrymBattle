/* ================= v3.213: every dungeon fights on its own ground — painted battle backdrops for each dungeon and floor ================= */
function dbgRng(seed) {
  let s = 0;
  for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const DBG_HOR = 52;
function dbgKind(M) {
  const id = M.id;
  if (/^dd\d/.test(id)) return id;
  if (id === 'mt1' || id === 'mt2' || id === 'mt3') return id;
  if (/^tw\d/.test(id)) return 'tower';
  if (/^sk\d/.test(id)) return 'sky';
  if (/^rh\d/.test(id)) return 'warren';
  if (/^wd\d/.test(id)) return 'den';
  if (/^bw\d/.test(id)) return 'gloam';
  const n = (M.name || '').toLowerCase();
  return /ice|snow|frost/.test(n) ? 'mt2' : /tower/.test(n) ? 'tower' : 'dd1';
}
function paintDunBg(M, kinds) {
  const K = 3,
    cv = document.createElement('canvas');
  cv.width = W * K;
  cv.height = H * K;
  const g = cv.getContext('2d');
  g.setTransform(K, 0, 0, K, 0, 0);
  g.imageSmoothingEnabled = true;
  const R = dbgRng(M.id),
    r = (a, b) => a + R() * (b - a),
    pk = a => a[Math.floor(R() * a.length)],
    sh = pShade,
    P = M.pal || {},
    kind = dbgKind(M),
    glows = [],
    fx = {};
  const hint = kinds && kinds[0] && MON[kinds[0]] ? MON[kinds[0]].bg : '';
  const lin = (y0, y1, stops, x0 = 0, x1 = W) => {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c));
    g.fillStyle = gr;
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
  };
  const poly = (pts, c) => {
    g.fillStyle = c;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  };
  const line = (pts, w, c) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  };
  const ell = (x, y, rx, ry, c, rot) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, 7);
    g.fill();
  };
  const glow = (x, y, rad, col, a = 0.5, flick = 1) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${col},${a})`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    if (flick) glows.push({ x, y, r: rad * 0.8, col: `rgb(${col})` });
  };
  const VP = [128, 30];
  /* a stone or earth floor running back to the horizon */
  const floor = (c0, c1, lines, lc, opt = {}) => {
    lin(DBG_HOR, H, [c0, c1]);
    if (!lines) return;
    g.save();
    g.beginPath();
    g.rect(0, DBG_HOR, W, H - DBG_HOR);
    g.clip();
    for (let k = 1; k <= lines; k++) {
      const y = DBG_HOR + (H - DBG_HOR) * Math.pow(k / lines, 1.7);
      line(
        [
          [0, y],
          [W, y],
        ],
        0.35 + k * 0.04,
        lc
      );
    }
    if (opt.radial)
      for (let k = -opt.radial; k <= opt.radial; k++) {
        const bx = 128 + k * (W / opt.radial) * 0.9;
        line(
          [
            [VP[0] + (bx - VP[0]) * 0.06, DBG_HOR],
            [bx, H],
          ],
          0.4,
          lc
        );
      }
    g.restore();
  };
  const pebbles = (n, cols, y0 = DBG_HOR + 2) => {
    for (let i = 0; i < n; i++) {
      const y = r(y0, H),
        s = 0.4 + (y - DBG_HOR) / 60;
      ell(r(0, W), y, s * r(0.6, 1.4), s * r(0.3, 0.6), pk(cols));
    }
  };
  /* a rough rock wall: strata, blocks and cracks */
  const rockWall = (y0, y1, base, dark, lite, n = 60) => {
    lin(y0, y1, [sh(base, -0.25), base, sh(base, -0.15)]);
    for (let i = 0; i < n; i++) {
      const x = r(-10, W),
        y = r(y0, y1),
        w2 = r(8, 26),
        h2 = r(4, 10);
      poly(
        [
          [x, y],
          [x + w2 * 0.3, y - h2 * 0.6],
          [x + w2, y - h2 * 0.4],
          [x + w2 * 1.1, y + h2 * 0.4],
          [x + w2 * 0.5, y + h2 * 0.6],
        ],
        R() < 0.5 ? sh(base, r(-0.12, 0.08)) : dark
      );
      line(
        [
          [x + w2 * 0.3, y - h2 * 0.6],
          [x + w2, y - h2 * 0.4],
        ],
        0.4,
        lite
      );
    }
    for (let i = 0; i < 8; i++) {
      let x = r(0, W),
        y = r(y0, y1 - 10);
      const pts = [[x, y]];
      for (let s = 0; s < 5; s++) {
        x += r(-4, 4);
        y += r(2, 5);
        pts.push([x, y]);
      }
      line(pts, 0.4, dark);
    }
  };
  const stalactites = (n, col, lite, maxH = 22) => {
    for (let i = 0; i < n; i++) {
      const x = r(-4, W + 4),
        h = r(4, maxH),
        w2 = r(2, 6);
      poly(
        [
          [x - w2, 0],
          [x + w2, 0],
          [x + w2 * 0.2, h],
          [x - w2 * 0.1, h + 1],
        ],
        col
      );
      line(
        [
          [x - w2 * 0.5, 1],
          [x - w2 * 0.1, h * 0.8],
        ],
        0.4,
        lite
      );
    }
  };
  const stalagmites = (n, col, lite, yb = DBG_HOR + 2, maxH = 18) => {
    for (let i = 0; i < n; i++) {
      const x = r(-4, W + 4),
        h = r(4, maxH),
        w2 = r(2, 6);
      poly(
        [
          [x - w2, yb],
          [x + w2, yb],
          [x + w2 * 0.15, yb - h],
          [x - w2 * 0.15, yb - h],
        ],
        col
      );
      line(
        [
          [x - w2 * 0.6, yb - 1],
          [x - w2 * 0.1, yb - h * 0.8],
        ],
        0.4,
        lite
      );
    }
  };
  const torch = (x, y, col = '255,170,70') => {
    g.fillStyle = '#2a2220';
    g.fillRect(x - 0.7, y, 1.4, 6);
    g.fillRect(x - 1.6, y, 3.2, 1.2);
    glow(x, y - 2, 22, col, 0.45);
    ell(x, y - 2, 1.6, 2.6, '#ff8a2a');
    ell(x, y - 1.6, 0.9, 1.6, '#ffe07a');
  };
  const crystal = (x, y, h, c1, c2, lean = 0) => {
    glow(
      x,
      y - h * 0.5,
      h * 1.4,
      c1
        .replace('#', '')
        .match(/../g)
        .map(v => parseInt(v, 16))
        .join(','),
      0.35,
      1
    );
    poly(
      [
        [x - h * 0.18, y],
        [x - h * 0.12 + lean, y - h * 0.8],
        [x + lean * 1.2, y - h],
        [x + h * 0.14 + lean, y - h * 0.8],
        [x + h * 0.2, y],
      ],
      c1
    );
    poly(
      [
        [x + lean * 1.2, y - h],
        [x + h * 0.14 + lean, y - h * 0.8],
        [x + h * 0.2, y],
        [x + h * 0.02, y],
      ],
      sh(c1, -0.25)
    );
    line(
      [
        [x - h * 0.06 + lean * 0.5, y - h * 0.7],
        [x - h * 0.08, y - h * 0.15],
      ],
      0.5,
      c2
    );
  };
  const cloudBank = (y, col, n = 8, sc = 1) => {
    for (let i = 0; i < n; i++) {
      const x = r(-20, W + 20),
        rx = r(14, 30) * sc;
      ell(x, y + r(-3, 3), rx, rx * 0.35, sh(col, -0.12));
      ell(x - 2, y - 2 + r(-2, 2), rx * 0.85, rx * 0.3, col);
    }
  };
  const mountains = (yb, hmax, col, snow, n = 6, seedOff = 0) => {
    let x = -30;
    while (x < W + 30) {
      const w2 = r(40, 80),
        h = r(hmax * 0.5, hmax);
      poly(
        [
          [x, yb],
          [x + w2 * 0.5, yb - h],
          [x + w2, yb],
        ],
        col
      );
      poly(
        [
          [x + w2 * 0.5 - w2 * 0.12, yb - h * 0.78],
          [x + w2 * 0.5, yb - h],
          [x + w2 * 0.5 + w2 * 0.14, yb - h * 0.74],
          [x + w2 * 0.5 + w2 * 0.04, yb - h * 0.82],
        ],
        snow
      );
      poly(
        [
          [x + w2 * 0.5, yb - h],
          [x + w2, yb],
          [x + w2 * 0.62, yb],
        ],
        sh(col, -0.12)
      );
      x += w2 * 0.6;
    }
  };
  const bones = (x, y, s = 1) => {
    ell(x, y, 2.2 * s, 1.8 * s, '#e8e0c8');
    ell(x + 1.2 * s, y + 0.6 * s, 1.4 * s, 1 * s, '#d8d0b8');
    ell(x - 0.8 * s, y - 0.2 * s, 0.5 * s, 0.5 * s, '#2a2420');
    ell(x + 0.6 * s, y - 0.2 * s, 0.5 * s, 0.5 * s, '#2a2420');
    line(
      [
        [x + 3 * s, y + 1.6 * s],
        [x + 8 * s, y + 0.6 * s],
      ],
      0.9 * s,
      '#e8e0c8'
    );
    ell(x + 3 * s, y + 1.6 * s, 0.8 * s, 0.6 * s, '#e8e0c8');
    ell(x + 8 * s, y + 0.6 * s, 0.8 * s, 0.6 * s, '#e8e0c8');
  };
  const ribcage = (x, y, s = 1) => {
    line(
      [
        [x, y],
        [x + 14 * s, y - 1 * s],
      ],
      1 * s,
      '#d8d0b8'
    );
    for (let i = 0; i < 5; i++) {
      const xx = x + 2 * s + i * 2.6 * s;
      g.strokeStyle = '#e8e0c8';
      g.lineWidth = 0.8 * s;
      g.beginPath();
      g.arc(xx, y, (5 - i * 0.5) * s, Math.PI * 1.05, Math.PI * 1.95);
      g.stroke();
    }
  };
  const rf = P.r || [],
    ff = P.f || [];
  switch (kind) {
    case 'dd1': {
      /* Deepdelve Mine: a timbered gallery with rails running into the dark */
      rockWall(0, DBG_HOR + 2, rf[2] || '#5e4c3e', '#2a2018', rf[4] || '#7a6a5a', 70);
      ell(128, 34, 46, 24, '#140e0a');
      ell(128, 36, 30, 16, '#0a0604');
      for (let k = 3; k >= 0; k--) {
        const s = 0.35 + k * 0.22,
          cx = 128,
          top = 36 - 26 * s,
          hw = 50 * s;
        g.fillStyle = sh('#6a4a28', (-0.25 * (3 - k)) / 3);
        g.fillRect(cx - hw, top, hw * 2, 3.4 * s + 1);
        g.fillRect(cx - hw, top, 3.4 * s + 1, 52 * s);
        g.fillRect(cx + hw - 3.4 * s - 1, top, 3.4 * s + 1, 52 * s);
      }
      for (const x of [18, 232]) {
        g.fillStyle = '#5a4024';
        g.fillRect(x, 0, 8, DBG_HOR + 6);
        g.fillStyle = '#7a5a34';
        g.fillRect(x, 0, 2, DBG_HOR + 6);
        g.fillStyle = '#3a2a16';
        g.fillRect(x + 6, 0, 2, DBG_HOR + 6);
        for (let y = 6; y < DBG_HOR; y += 9)
          line(
            [
              [x + 2, y],
              [x + 6, y + 2],
            ],
            0.3,
            '#3a2a16'
          );
      }
      g.fillStyle = '#5a4024';
      g.fillRect(10, 4, 236, 7);
      g.fillStyle = '#7a5a34';
      g.fillRect(10, 4, 236, 2);
      g.fillStyle = '#3a2a16';
      g.fillRect(10, 10, 236, 1);
      for (const x of [60, 196]) {
        line(
          [
            [x, 11],
            [x, 18],
          ],
          0.5,
          '#2a2a2a'
        );
        g.fillStyle = '#3a3a3a';
        g.fillRect(x - 3, 18, 6, 1.5);
        g.fillStyle = '#ffd34a';
        g.fillRect(x - 2.2, 19.5, 4.4, 5);
        g.fillStyle = '#fff0a0';
        g.fillRect(x - 1, 20.5, 2, 3);
        g.fillStyle = '#3a3a3a';
        g.fillRect(x - 3, 24.5, 6, 1.2);
        glow(x, 22, 34, '255,200,100', 0.5);
      }
      floor(ff[2] || '#86705a', sh(ff[1] || '#5e4c38', -0.3), 0);
      pebbles(160, [ff[0] || '#6e5a44', sh(ff[1] || '#5e4c38', -0.2), '#8a7a66']);
      /* rails */ for (let k = 0; k < 14; k++) {
        const t = Math.pow(k / 13, 1.6),
          y = DBG_HOR + (H - DBG_HOR) * t,
          hw = 6 + t * 70;
        g.fillStyle = '#3a2a1a';
        g.fillRect(128 - hw * 1.15, y, hw * 2.3, 1 + t * 3);
      }
      for (const s of [-1, 1]) {
        line(
          [
            [128 + s * 5, DBG_HOR],
            [128 + s * 76, H],
          ],
          1.4,
          '#5a5a64'
        );
        line(
          [
            [128 + s * 5, DBG_HOR],
            [128 + s * 76, H],
          ],
          0.5,
          '#b8b8c4'
        );
      }
      /* props */ const cart = (x, y, sc, load) => {
        g.fillStyle = '#4a3a2a';
        poly(
          [
            [x - 10 * sc, y - 10 * sc],
            [x + 10 * sc, y - 10 * sc],
            [x + 8 * sc, y],
            [x - 8 * sc, y],
          ],
          '#4a3a2a'
        );
        g.fillStyle = '#6a5236';
        g.fillRect(x - 10 * sc, y - 10 * sc, 20 * sc, 2 * sc);
        if (load)
          for (let i = 0; i < 6; i++)
            ell(x - 7 * sc + i * 2.8 * sc, y - 11 * sc + (i % 2) * sc, 1.8 * sc, 1.5 * sc, pk(load));
        ell(x - 5 * sc, y + 0.5 * sc, 2.4 * sc, 2.4 * sc, '#2a2a30');
        ell(x + 5 * sc, y + 0.5 * sc, 2.4 * sc, 2.4 * sc, '#2a2a30');
        ell(x - 5 * sc, y + 0.5 * sc, 0.8 * sc, 0.8 * sc, '#8a8a96');
        ell(x + 5 * sc, y + 0.5 * sc, 0.8 * sc, 0.8 * sc, '#8a8a96');
      };
      cart(150, 58, 1.0, ['#8a8a96', '#b8b0a0', '#ffd34a', '#6a6a76']);
      cart(36, 60, 0.9, null);
      for (const [x, y] of [
        [96, 60],
        [8, 74],
      ]) {
        g.fillStyle = '#6a4a28';
        g.fillRect(x, y - 10, 14, 10);
        g.strokeStyle = '#3a2a16';
        g.lineWidth = 0.6;
        g.strokeRect(x, y - 10, 14, 10);
        line(
          [
            [x, y - 10],
            [x + 14, y],
          ],
          0.6,
          '#3a2a16'
        );
      }
      line(
        [
          [46, 70],
          [58, 58],
        ],
        1,
        '#6a4a28'
      );
      poly(
        [
          [55, 56],
          [62, 58],
          [60, 60],
          [54, 58],
        ],
        '#9a9aa8'
      );
      for (const [x, y] of [
        [90, 62],
        [170, 66],
        [150, 58],
      ])
        for (let i = 0; i < 5; i++)
          ell(x + r(-4, 4), y + r(-1, 1), r(1, 2.4), r(0.8, 1.6), pk(['#6a5848', '#8a7a66', '#ffd34a']));
      fx.dust = 1;
      break;
    }
    case 'dd2': {
      /* Crystal Galleries: a cavern blooming with glowing crystal */
      rockWall(0, DBG_HOR + 2, rf[2] || '#4a4266', '#1e1a2a', rf[4] || '#6a5e8a', 60);
      stalactites(14, rf[1] || '#3a3250', rf[3] || '#564c78', 18);
      for (let i = 0; i < 9; i++) {
        const x = r(10, 246);
        g.save();
        g.translate(x, 0);
        g.scale(1, -1);
        crystal(0, -r(2, 6), r(6, 12), pk(['#b48cff', '#86e0ff']), '#ffffff');
        g.restore();
      }
      floor(sh(ff[2] || '#5e5478', -0.05), sh(ff[1] || '#3e3652', -0.35), 0);
      for (let i = 0; i < 26; i++) {
        const x = r(-6, 262),
          y = r(DBG_HOR - 2, DBG_HOR + 10),
          h = r(8, 26);
        crystal(x, y, h, pk(['#b48cff', '#86e0ff', '#c8a0ff', '#5ab8f0']), '#ffffff', r(-2, 2));
      }
      g.globalAlpha = 0.25;
      for (let i = 0; i < 12; i++) {
        const x = r(0, W),
          y = r(70, H);
        ell(x, y, r(6, 16), r(1, 2), pk(['#b48cff', '#86e0ff']));
      }
      g.globalAlpha = 1;
      for (const [x, y] of [
        [18, 110],
        [140, 140],
        [120, 62],
        [50, 92],
      ])
        for (let k = 0; k < 3; k++)
          crystal(x + k * 5 - 5, y, r(6, 14), pk(['#b48cff', '#86e0ff']), '#ffffff', r(-1.5, 1.5));
      pebbles(80, ['#3a3250', '#6a5e8a', '#86e0ff']);
      fx.sparkle = 1;
      break;
    }
    case 'dd3': {
      /* Old Sky Road: an ancient paved road under arches lit by old blue sky-glass */
      lin(0, DBG_HOR + 2, [sh(rf[1] || '#3e4658', -0.2), rf[2] || '#4e586c']);
      for (let k = 0; k < 5; k++) {
        const x = 6 + k * 52,
          w2 = 40;
        g.fillStyle = sh(rf[3] || '#5a6478', 0.05);
        g.fillRect(x, 4, w2, DBG_HOR - 4);
        g.fillStyle = sh(rf[0] || '#22262f', 0.1);
        g.beginPath();
        g.moveTo(x + 6, DBG_HOR);
        g.lineTo(x + 6, 20);
        g.arc(x + w2 / 2, 20, w2 / 2 - 6, Math.PI, 0);
        g.lineTo(x + w2 - 6, DBG_HOR);
        g.closePath();
        g.fill();
        const gr = g.createLinearGradient(0, 10, 0, DBG_HOR);
        gr.addColorStop(0, '#bfe8ff');
        gr.addColorStop(1, '#3a7ab8');
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(x + 9, DBG_HOR - 4);
        g.lineTo(x + 9, 20);
        g.arc(x + w2 / 2, 20, w2 / 2 - 9, Math.PI, 0);
        g.lineTo(x + w2 - 9, DBG_HOR - 4);
        g.closePath();
        g.fill();
        for (let q = 0; q < 3; q++)
          line(
            [
              [x + 9, 22 + q * 8],
              [x + w2 - 9, 22 + q * 8],
            ],
            0.5,
            '#2a4a6a'
          );
        line(
          [
            [x + w2 / 2, 10],
            [x + w2 / 2, DBG_HOR - 4],
          ],
          0.5,
          '#2a4a6a'
        );
        if (R() < 0.4)
          poly(
            [
              [x + 12, 30],
              [x + 18, 26],
              [x + 16, 36],
            ],
            '#22262f'
          );
        glow(x + w2 / 2, 30, 30, '134,200,255', 0.35);
        for (let y = 8; y < DBG_HOR; y += 6)
          line(
            [
              [x, y],
              [x + 5, y],
            ],
            0.3,
            sh(rf[1] || '#3e4658', -0.2)
          );
      }
      floor(ff[2] || '#8a94a8', sh(ff[1] || '#5a6478', -0.35), 9, sh(ff[1] || '#5a6478', -0.3), { radial: 7 });
      for (let i = 0; i < 40; i++) {
        const y = r(DBG_HOR + 4, H),
          x = r(0, W);
        line(
          [
            [x, y],
            [x + r(2, 6), y + r(-1, 1)],
          ],
          0.4,
          sh(ff[1] || '#5a6478', -0.4)
        );
      }
      for (const [x, h] of [
        [30, 40],
        [226, 46],
        [96, 14],
        [170, 20],
      ]) {
        g.fillStyle = '#8a94a8';
        g.fillRect(x - 5, DBG_HOR + 12 - h, 10, h);
        g.fillStyle = '#aab4c8';
        g.fillRect(x - 5, DBG_HOR + 12 - h, 3, h);
        g.fillStyle = '#5a6478';
        g.fillRect(x + 3, DBG_HOR + 12 - h, 2, h);
        poly(
          [
            [x - 6, DBG_HOR + 12 - h],
            [x - 2, DBG_HOR + 8 - h],
            [x + 3, DBG_HOR + 10 - h],
            [x + 6, DBG_HOR + 12 - h],
          ],
          '#5a6478'
        );
        g.fillStyle = '#6a7488';
        g.fillRect(x - 7, DBG_HOR + 12, 14, 3);
      }
      for (let i = 0; i < 10; i++)
        poly(
          [
            [r(0, W), r(70, 140)],
            [r(0, W), r(70, 140)],
            [r(0, W), r(70, 140)],
          ].map((p, j, a) => (j ? [a[0][0] + r(-4, 4), a[0][1] + r(-3, 3)] : p)),
          '#6a7488'
        );
      break;
    }
    case 'dd4': {
      /* Fungal Hollow: giant glowing mushrooms in a damp green dark */
      rockWall(0, DBG_HOR + 2, rf[2] || '#3c5046', '#18221e', rf[4] || '#5a7a66', 50);
      for (let i = 0; i < 18; i++) {
        const x = r(0, W);
        line(
          [
            [x, 0],
            [x + r(-3, 3), r(8, 26)],
          ],
          0.6,
          '#3a6a3a'
        );
        ell(x, r(10, 26), 1, 1, '#7ae8a8');
      }
      floor(sh(ff[2] || '#5a7a66', -0.05), sh(ff[1] || '#344c42', -0.4), 0);
      const shroom = (x, yb, h, cap, col) => {
        const stem = '#d8e0c8';
        poly(
          [
            [x - cap * 0.16, yb],
            [x - cap * 0.1, yb - h],
            [x + cap * 0.1, yb - h],
            [x + cap * 0.18, yb],
          ],
          stem
        );
        line(
          [
            [x - cap * 0.05, yb - 2],
            [x - cap * 0.05, yb - h + 2],
          ],
          0.5,
          '#f4f8ec'
        );
        glow(
          x,
          yb - h,
          cap * 1.8,
          col
            .replace('#', '')
            .match(/../g)
            .map(v => parseInt(v, 16))
            .join(','),
          0.35
        );
        g.fillStyle = sh(col, -0.25);
        g.beginPath();
        g.ellipse(x, yb - h, cap, cap * 0.55, 0, Math.PI, 0);
        g.fill();
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(x, yb - h - 1, cap * 0.92, cap * 0.48, 0, Math.PI, 0);
        g.fill();
        ell(x, yb - h, cap, cap * 0.12, sh(col, -0.4));
        for (let i = 0; i < 5; i++)
          ell(x + r(-cap * 0.7, cap * 0.7), yb - h - r(1, cap * 0.4), r(0.8, 1.8), r(0.6, 1.2), sh(col, 0.35));
      };
      for (let i = 0; i < 7; i++)
        shroom(r(0, W), DBG_HOR + r(0, 4), r(10, 26), r(6, 12), pk(['#3ab8a8', '#a86ad8', '#d86aa8', '#5ad8b8']));
      for (const [x, y, h, c] of [
        [22, 96, 30, 16],
        [150, 64, 22, 12],
        [110, 142, 16, 9],
        [52, 74, 14, 8],
      ])
        shroom(x, y, h, c, pk(['#3ab8a8', '#a86ad8', '#d86aa8']));
      for (let i = 0; i < 40; i++) {
        const x = r(0, W),
          y = r(DBG_HOR + 4, H);
        for (let k = 0; k < 3; k++)
          line(
            [
              [x + k * 1.4, y],
              [x + k * 1.4 + r(-1, 1), y - r(1.5, 3.5)],
            ],
            0.5,
            '#3a7a4a'
          );
      }
      for (let i = 0; i < 30; i++)
        ell(r(0, W), r(DBG_HOR + 6, H), r(0.6, 1.6), r(0.6, 1.4), pk(['#5ad8b8', '#c88aff', '#ffd8f0']));
      fx.spores = 1;
      break;
    }
    case 'dd5': {
      /* Magma Depths: a river of lava under a burning cavern */
      lin(0, DBG_HOR + 2, ['#1e0806', '#4a140a', '#6a2410']);
      stalactites(18, '#2a0e08', '#6a2a14', 24);
      for (const x of [60, 184]) {
        const gr = g.createLinearGradient(0, 8, 0, DBG_HOR);
        gr.addColorStop(0, '#ffd34a');
        gr.addColorStop(1, '#ff5a1a');
        g.fillStyle = gr;
        poly(
          [
            [x - 3, 6],
            [x + 3, 6],
            [x + 6, DBG_HOR],
            [x - 6, DBG_HOR],
          ],
          gr
        );
        line(
          [
            [x, 8],
            [x + 1, DBG_HOR - 2],
          ],
          0.8,
          '#fff0a0'
        );
        glow(x, DBG_HOR - 8, 40, '255,120,40', 0.45);
      }
      rockWall(10, DBG_HOR - 6, '#3e1e16', '#1e0c08', '#6a3424', 30);
      const gr = g.createLinearGradient(0, DBG_HOR - 4, 0, DBG_HOR + 12);
      gr.addColorStop(0, '#ffe07a');
      gr.addColorStop(0.4, '#ff8a2a');
      gr.addColorStop(1, '#a82a0a');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(0, DBG_HOR - 2);
      for (let x = 0; x <= W; x += 8) g.lineTo(x, DBG_HOR - 2 + Math.sin(x * 0.07) * 1.5);
      g.lineTo(W, DBG_HOR + 12);
      for (let x = W; x >= 0; x -= 8) g.lineTo(x, DBG_HOR + 12 + Math.sin(x * 0.05) * 2);
      g.fill();
      for (let i = 0; i < 20; i++) ell(r(0, W), r(DBG_HOR, DBG_HOR + 10), r(2, 6), r(0.5, 1), '#ffe9a0');
      for (let x = 20; x < W; x += 56) glow(x, DBG_HOR + 4, 36, '255,110,30', 0.4);
      lin(DBG_HOR + 12, H, [sh(ff[2] || '#7a4a34', -0.2), '#1e0c08']);
      g.fillStyle = '#ff6a1a';
      for (let i = 0; i < 9; i++) {
        let x = r(0, W),
          y = r(DBG_HOR + 16, H - 4);
        const pts = [[x, y]];
        for (let s = 0; s < 6; s++) {
          x += r(-8, 8);
          y += r(1, 5);
          pts.push([x, y]);
        }
        line(pts, 1.2, 'rgba(255,110,30,.5)');
        line(pts, 0.45, '#ffd34a');
      }
      for (const [x, y, s] of [
        [20, 100, 10],
        [150, 62, 10],
        [110, 138, 8],
        [60, 128, 9],
      ]) {
        poly(
          [
            [x - s, y],
            [x - s * 0.6, y - s * 0.9],
            [x + s * 0.2, y - s * 1.2],
            [x + s, y - s * 0.3],
            [x + s * 0.8, y],
          ],
          '#1a0c0c'
        );
        line(
          [
            [x - s * 0.6, y - s * 0.9],
            [x + s * 0.2, y - s * 1.2],
          ],
          0.6,
          '#6a3a5a'
        );
      }
      fx.embers = 1;
      break;
    }
    case 'mt1': {
      /* Frostfang Trail: a mountain pass under a cold afternoon sky */
      lin(0, DBG_HOR, ['#5a7ab8', '#a8c8e8', '#e8d8c8']);
      cloudBank(14, '#f4f8ff', 6, 0.8);
      mountains(DBG_HOR - 8, 40, '#7a8aa8', '#ffffff');
      mountains(DBG_HOR - 2, 24, '#5a6a7a', '#e8f0f8');
      ell(36, DBG_HOR - 4, 14, 12, '#1a1a22');
      ell(36, DBG_HOR - 2, 10, 9, '#0a0a10');
      poly(
        [
          [18, DBG_HOR],
          [22, DBG_HOR - 14],
          [36, DBG_HOR - 20],
          [52, DBG_HOR - 12],
          [56, DBG_HOR],
        ],
        '#5a5048'
      );
      ell(36, DBG_HOR - 3, 8, 7, '#0a0a10');
      for (let i = 0; i < 9; i++) {
        const x = r(70, 250),
          y = DBG_HOR - r(0, 4),
          h = r(10, 18);
        poly(
          [
            [x, y - h],
            [x - h * 0.35, y],
            [x + h * 0.35, y],
          ],
          '#1e3a2a'
        );
        poly(
          [
            [x, y - h],
            [x - h * 0.2, y - h * 0.5],
            [x + h * 0.2, y - h * 0.5],
          ],
          '#ffffff'
        );
      }
      floor('#8a7a62', '#4a4234', 0);
      for (let i = 0; i < 20; i++) ell(r(0, W), r(DBG_HOR + 4, H), r(4, 14), r(1, 3), '#f0f4fa');
      pebbles(140, ['#6a5e4c', '#9a8a72', '#5a5040']);
      for (const [x, y, s] of [
        [150, 62, 12],
        [24, 120, 10],
      ]) {
        poly(
          [
            [x - s, y],
            [x - s * 0.7, y - s * 0.7],
            [x, y - s],
            [x + s * 0.8, y - s * 0.5],
            [x + s, y],
          ],
          '#6a6458'
        );
        poly(
          [
            [x - s * 0.7, y - s * 0.7],
            [x, y - s],
            [x + s * 0.2, y - s * 0.8],
            [x - s * 0.5, y - s * 0.55],
          ],
          '#ffffff'
        );
      }
      break;
    }
    case 'mt2': {
      /* Icy Ledges: wind-scoured ice above a sea of cloud */
      lin(0, DBG_HOR, ['#7aa8e0', '#c8e0f8', '#f0f8ff']);
      mountains(DBG_HOR - 10, 30, '#a8b8d0', '#ffffff');
      cloudBank(DBG_HOR - 10, '#ffffff', 10, 1.2);
      for (const [x, w2, h] of [
        [0, 60, 40],
        [200, 60, 44],
      ]) {
        poly(
          [
            [x, DBG_HOR + 2],
            [x, DBG_HOR - h],
            [x + w2 * 0.5, DBG_HOR - h - 6],
            [x + w2, DBG_HOR - h + 4],
            [x + w2, DBG_HOR + 2],
          ],
          '#8ab0d0'
        );
        poly(
          [
            [x, DBG_HOR - h],
            [x + w2 * 0.5, DBG_HOR - h - 6],
            [x + w2, DBG_HOR - h + 4],
            [x + w2, DBG_HOR - h + 8],
            [x, DBG_HOR - h + 4],
          ],
          '#ffffff'
        );
        for (let i = 0; i < 7; i++) {
          const ix = x + 4 + (i * (w2 - 8)) / 6;
          poly(
            [
              [ix - 1.4, DBG_HOR - h + 6],
              [ix + 1.4, DBG_HOR - h + 6],
              [ix, DBG_HOR - h + 6 + r(4, 9)],
            ],
            '#e8f8ff'
          );
        }
        for (let i = 0; i < 4; i++)
          line(
            [
              [x + r(4, w2 - 4), DBG_HOR - h + 10],
              [x + r(4, w2 - 4), DBG_HOR],
            ],
            0.5,
            '#6a90b8'
          );
      }
      floor('#e8f4ff', '#a8c0d8', 6, 'rgba(120,160,200,.5)');
      for (let i = 0; i < 14; i++) {
        let x = r(0, W),
          y = r(DBG_HOR + 6, H);
        const pts = [[x, y]];
        for (let s = 0; s < 4; s++) {
          x += r(-6, 6);
          y += r(1, 4);
          pts.push([x, y]);
        }
        line(pts, 0.5, '#86a8c8');
      }
      for (let i = 0; i < 10; i++)
        line(
          [
            [r(0, W), r(10, H)],
            [r(0, W), 0],
          ].map((p, j, a) => (j ? [a[0][0] + 30, a[0][1] - 3] : p)),
          0.4,
          'rgba(255,255,255,.6)'
        );
      for (const [x, y] of [
        [30, 88],
        [150, 62],
      ])
        crystal(x, y, 14, '#bfe4ff', '#ffffff');
      break;
    }
    case 'mt3': {
      /* Frozen Summit: the top of the world under an aurora */
      lin(0, DBG_HOR, ['#0e1638', '#2a3a7a', '#7a8ac8']);
      for (let i = 0; i < 60; i++) {
        g.fillStyle = `rgba(255,255,255,${r(0.3, 1)})`;
        g.fillRect(r(0, W), r(0, DBG_HOR - 10), 0.6, 0.6);
      }
      for (let k = 0; k < 3; k++) {
        g.globalAlpha = 0.35;
        const y0 = 8 + k * 6;
        g.strokeStyle = pk(['#7affc8', '#5ad8f0', '#b48cff']);
        g.lineWidth = 4;
        g.beginPath();
        for (let x = 0; x <= W; x += 4) g.lineTo(x, y0 + Math.sin(x * 0.03 + k) * 6);
        g.stroke();
        g.globalAlpha = 1;
      }
      mountains(DBG_HOR - 4, 22, '#4a5a8a', '#e8f0ff');
      poly(
        [
          [96, DBG_HOR],
          [120, 6],
          [128, 0],
          [136, 6],
          [160, DBG_HOR],
        ],
        '#9aaed8'
      );
      poly(
        [
          [120, 6],
          [128, 0],
          [136, 6],
          [132, 14],
          [124, 12],
        ],
        '#ffffff'
      );
      line(
        [
          [128, 2],
          [134, DBG_HOR],
        ],
        0.6,
        '#6a7ab0'
      );
      glow(128, 10, 30, '180,220,255', 0.3);
      floor('#f0f6ff', '#9aa8c8', 0);
      for (let i = 0; i < 30; i++) ell(r(0, W), r(DBG_HOR + 4, H), r(6, 20), r(1, 2.4), '#ffffff');
      for (let i = 0; i < 20; i++) ell(r(0, W), r(DBG_HOR + 4, H), r(2, 6), r(0.5, 1), '#c8d4ec');
      for (const [x, y, h] of [
        [24, 100, 30],
        [150, 64, 22],
        [110, 58, 14],
      ]) {
        poly(
          [
            [x - 4, y],
            [x - 2, y - h],
            [x + 1, y - h - 3],
            [x + 4, y],
          ],
          '#bfe4ff'
        );
        poly(
          [
            [x + 1, y - h - 3],
            [x + 4, y],
            [x + 1, y],
          ],
          '#86b4e0'
        );
      }
      break;
    }
    case 'tower': {
      /* Tower of Aether: a marble hall high above the clouds */
      const wall = rf[2] || '#9aaac8',
        trim = rf[3] || '#aabad8',
        dark = rf[0] || '#4a5a7a';
      lin(0, DBG_HOR, [sh(wall, -0.15), wall]);
      for (let k = 0; k < 4; k++) {
        const x = 14 + k * 62,
          w2 = 42;
        g.fillStyle = sh(dark, -0.2);
        g.beginPath();
        g.moveTo(x, DBG_HOR - 4);
        g.lineTo(x, 18);
        g.arc(x + w2 / 2, 18, w2 / 2, Math.PI, 0);
        g.lineTo(x + w2, DBG_HOR - 4);
        g.fill();
        const fl = +M.id.slice(2) || 1,
          SKY =
            fl <= 25
              ? ['#3a6ae8', '#d8ecff']
              : fl <= 50
                ? ['#6a4ab8', '#ffb07a']
                : fl <= 75
                  ? ['#2a1a5a', '#a86ad8']
                  : ['#060818', '#2a2a6a'];
        const sk = g.createLinearGradient(0, 0, 0, DBG_HOR);
        sk.addColorStop(0, SKY[0]);
        sk.addColorStop(1, SKY[1]);
        g.fillStyle = sk;
        g.beginPath();
        g.moveTo(x + 3, DBG_HOR - 6);
        g.lineTo(x + 3, 18);
        g.arc(x + w2 / 2, 18, w2 / 2 - 3, Math.PI, 0);
        g.lineTo(x + w2 - 3, DBG_HOR - 6);
        g.fill();
        g.save();
        g.beginPath();
        g.rect(x + 3, 0, w2 - 6, DBG_HOR - 6);
        g.clip();
        if (fl > 75)
          for (let i = 0; i < 14; i++) {
            g.fillStyle = '#ffffff';
            g.fillRect(x + r(3, w2 - 3), r(2, DBG_HOR - 8), 0.6, 0.6);
          }
        for (let i = 0; i < 3; i++)
          ell(
            x + r(0, w2),
            r(26, 40),
            r(8, 14),
            r(2, 4),
            fl <= 25 ? '#ffffff' : fl <= 50 ? '#ffd8b0' : fl <= 75 ? '#c8a8e8' : '#3a3a6a'
          );
        g.restore();
        line(
          [
            [x + w2 / 2, 0],
            [x + w2 / 2, DBG_HOR - 6],
          ],
          0.7,
          sh(dark, -0.2)
        );
        line(
          [
            [x + 3, 30],
            [x + w2 - 3, 30],
          ],
          0.7,
          sh(dark, -0.2)
        );
        g.fillStyle = trim;
        g.fillRect(x - 2, DBG_HOR - 6, w2 + 4, 3);
      }
      for (const x of [4, 72, 134, 196, 252]) {
        g.fillStyle = trim;
        g.fillRect(x - 4, 0, 8, DBG_HOR);
        g.fillStyle = sh(trim, 0.15);
        g.fillRect(x - 4, 0, 2, DBG_HOR);
        g.fillStyle = sh(trim, -0.2);
        g.fillRect(x + 3, 0, 1, DBG_HOR);
        g.fillStyle = sh(trim, 0.1);
        g.fillRect(x - 6, DBG_HOR - 3, 12, 3);
        g.fillRect(x - 6, 0, 12, 3);
      }
      for (const x of [42, 166]) {
        poly(
          [
            [x, 4],
            [x + 12, 4],
            [x + 12, 26],
            [x + 6, 22],
            [x, 26],
          ],
          '#7a2a3a'
        );
        line(
          [
            [x + 2, 8],
            [x + 10, 8],
          ],
          0.6,
          '#ffd34a'
        );
        ell(x + 6, 14, 2.4, 2.4, '#ffd34a');
      }
      const fc = ff[2] || '#ececf4',
        fd = ff[1] || '#c4c4d4';
      floor(fc, sh(fd, -0.25), 0);
      g.save();
      g.beginPath();
      g.rect(0, DBG_HOR, W, H - DBG_HOR);
      g.clip();
      for (let row = 0; row < 10; row++) {
        const t0 = Math.pow(row / 10, 1.6),
          t1 = Math.pow((row + 1) / 10, 1.6),
          y0 = DBG_HOR + (H - DBG_HOR) * t0,
          y1 = DBG_HOR + (H - DBG_HOR) * t1;
        for (let c = -12; c < 12; c++) {
          if ((c + row) % 2) continue;
          const bx = t => 128 + (c * (10 + t * 110)) / 4,
            bx2 = t => 128 + ((c + 1) * (10 + t * 110)) / 4;
          poly(
            [
              [bx(t0), y0],
              [bx2(t0), y0],
              [bx2(t1), y1],
              [bx(t1), y1],
            ],
            sh(fd, -0.05)
          );
        }
      }
      g.restore();
      lin(DBG_HOR, H, ['rgba(255,255,255,0)', 'rgba(255,255,255,0)']);
      for (let i = 0; i < 4; i++) {
        const x = 40 + i * 58;
        g.globalAlpha = 0.12;
        poly(
          [
            [x, DBG_HOR],
            [x + 22, DBG_HOR],
            [x + 60, H],
            [x + 20, H],
          ],
          '#ffffff'
        );
        g.globalAlpha = 1;
      }
      for (let i = 0; i < 7; i++) {
        const x = r(20, 236),
          y = r(60, 80);
        g.strokeStyle = '#86e0ff';
        g.lineWidth = 0.6;
        g.beginPath();
        g.arc(x, y, 3, 0, 7);
        g.stroke();
        line(
          [
            [x - 2, y],
            [x + 2, y],
          ],
          0.5,
          '#86e0ff'
        );
        glow(x, y, 8, '134,224,255', 0.3);
      }
      fx.runes = 1;
      break;
    }
    case 'sky': {
      /* The Sky Tree: a great bough in open air, or the cloud tops at its crown */
      const cloud = hint === 'skycloud';
      lin(0, DBG_HOR, cloud ? ['#5a9ae8', '#bfe0ff', '#ffffff'] : ['#4a8ae0', '#a8d4f8', '#e8f4ff']);
      if (cloud) {
        cloudBank(DBG_HOR - 6, '#ffffff', 14, 1.4);
        cloudBank(DBG_HOR - 16, '#f0f6ff', 8, 1);
      } else {
        mountains(DBG_HOR + 6, 16, '#7aa0c8', '#ffffff');
        cloudBank(22, '#ffffff', 6, 0.9);
      }
      /* the trunk at the back, bark ridges and moss */ g.fillStyle = '#5a3a1e';
      g.fillRect(150, 0, 80, DBG_HOR + 4);
      for (let i = 0; i < 22; i++) {
        const x = 152 + i * 3.6;
        line(
          [
            [x, 0],
            [x + r(-2, 2), DBG_HOR + 4],
          ],
          r(0.6, 1.4),
          pk(['#3a2410', '#7a5230', '#6a4424'])
        );
      }
      for (let i = 0; i < 8; i++) ell(r(152, 228), r(4, DBG_HOR), r(3, 6), r(1, 2), '#4a8a30');
      for (const [x0, y0, x1, y1, w2] of [
        [150, 14, 40, 6, 7],
        [230, 30, 256, 22, 6],
        [150, 34, 90, 40, 5],
      ]) {
        line(
          [
            [x0, y0],
            [x1, y1],
          ],
          w2,
          '#6a4424'
        );
        line(
          [
            [x0, y0 - w2 * 0.3],
            [x1, y1 - w2 * 0.3],
          ],
          w2 * 0.3,
          '#8a5a30'
        );
      }
      for (let i = 0; i < 14; i++) {
        const x = r(0, W),
          y = r(0, 34);
        for (let k = 0; k < 4; k++)
          ell(x + r(-8, 8), y + r(-4, 4), r(6, 10), r(4, 6), pk(['#2e7a24', '#3e8a2a', '#4a9a30', '#1e5a1a']));
      }
      /* the bough you stand on */ const bk = '#7a4e28';
      poly(
        [
          [0, DBG_HOR],
          [W, DBG_HOR],
          [W, H],
          [0, H],
        ],
        bk
      );
      for (let i = 0; i < 30; i++) {
        const x = r(-20, W + 20);
        line(
          [
            [VP[0] + (x - VP[0]) * 0.15, DBG_HOR],
            [x, H],
          ],
          r(0.5, 1.4),
          pk(['#5a3a1e', '#8a5a30', '#6a4424'])
        );
      }
      lin(DBG_HOR, DBG_HOR + 10, ['rgba(20,10,0,.45)', 'rgba(20,10,0,0)']);
      for (let i = 0; i < 18; i++) {
        const x = r(0, W),
          y = r(DBG_HOR + 6, H);
        ell(x, y, r(3, 7), r(1, 2), '#4a8a30');
        ell(x - 1, y - 0.4, r(2, 4), r(0.6, 1.2), '#7ac84a');
      }
      for (let i = 0; i < 4; i++) {
        g.globalAlpha = 0.12;
        const x = r(0, 200);
        poly(
          [
            [x, 0],
            [x + 16, 0],
            [x + 60, H],
            [x + 30, H],
          ],
          '#fff6c0'
        );
        g.globalAlpha = 1;
      }
      fx.leaves = 1;
      break;
    }
    case 'warren': {
      /* The Rabbit Hole: a round earthen burrow strung with roots */
      const moon = hint === 'moonhollow',
        earth = rf[3] || '#7a5a3a',
        dk = rf[0] || '#3a2a1a';
      lin(0, H, [sh(dk, -0.3), sh(earth, -0.1), dk]);
      ell(128, 30, 120, 34, sh(earth, -0.05));
      ell(128, 32, 96, 26, sh(earth, -0.15));
      ell(128, 34, 40, 18, '#140a04');
      ell(128, 36, 24, 11, '#060200');
      for (let i = 0; i < 40; i++) {
        const a2 = r(Math.PI, Math.PI * 2),
          rr = r(60, 118);
        ell(
          128 + Math.cos(a2) * rr,
          34 + Math.sin(a2) * rr * 0.3,
          r(2, 5),
          r(1, 2),
          pk([sh(earth, -0.2), sh(earth, 0.1), '#5a4028'])
        );
      }
      for (const [x, y, s] of [
        [32, 30, 7],
        [220, 26, 8],
        [70, 40, 5],
        [188, 42, 5],
      ]) {
        ell(x, y, s, s * 0.7, '#1a0e06');
        ell(x, y + 0.6, s * 0.6, s * 0.45, '#080402');
      }
      for (let i = 0; i < 16; i++) {
        let x = r(10, 246),
          y = 0;
        const pts = [[x, y]];
        const len = r(10, 30);
        while (y < len) {
          x += r(-2, 2);
          y += r(2, 4);
          pts.push([x, y]);
        }
        line(pts, r(0.6, 1.4), '#4a3018');
        if (R() < 0.5) ell(x, y, 1, 1, '#6a4a28');
      }
      if (moon) {
        glow(128, 4, 40, '200,230,255', 0.5);
        poly(
          [
            [116, 0],
            [140, 0],
            [170, DBG_HOR + 10],
            [86, DBG_HOR + 10],
          ],
          'rgba(200,230,255,.12)'
        );
      }
      floor(sh(ff[2] || '#9a7a4e', -0.05), sh(ff[1] || '#7a5a36', -0.45), 0);
      pebbles(120, [sh(earth, -0.2), earth, '#5a4028']);
      for (const x of [40, 216]) {
        line(
          [
            [x, DBG_HOR - 2],
            [x, DBG_HOR - 14],
          ],
          0.5,
          '#3a2a1a'
        );
        ell(x, DBG_HOR - 16, 2.6, 3, '#ffd34a');
        glow(x, DBG_HOR - 16, 22, '255,210,110', 0.45);
      }
      for (const [x, y] of [
        [24, 96],
        [110, 136],
        [150, 60],
      ]) {
        line(
          [
            [x, y],
            [x - 3, y - 10],
          ],
          1.4,
          '#ff8a2a'
        );
        for (const d of [-1, 0, 1])
          line(
            [
              [x - 3, y - 10],
              [x - 3 + d * 2, y - 14],
            ],
            0.6,
            '#4a9a30'
          );
      }
      for (let i = 0; i < 12; i++) ell(r(0, W), r(4, 40), 0.6, 0.6, moon ? '#bfefff' : '#c8e870');
      break;
    }
    case 'den': {
      /* The Wolf Den: a bone-strewn cave, moonlight through a crack overhead */
      const st = rf[3] || '#5a5a62',
        dk = rf[0] || '#2a2a30',
        red =
          /^#[4-9a-f]/i.test(rf[1] || '') &&
          parseInt((rf[1] || '#333333').slice(1, 3), 16) > parseInt((rf[1] || '#333333').slice(3, 5), 16) + 8;
      rockWall(0, DBG_HOR + 2, st, dk, sh(st, 0.25), 70);
      stalactites(12, sh(st, -0.2), sh(st, 0.2), 20);
      poly(
        [
          [118, 0],
          [132, 0],
          [146, DBG_HOR + 30],
          [106, DBG_HOR + 30],
        ],
        red ? 'rgba(255,120,110,.10)' : 'rgba(200,220,255,.13)'
      );
      ell(125, 1, 6, 2, red ? '#ff8a7a' : '#e8f0ff');
      glow(125, 4, 24, red ? '255,120,110' : '200,220,255', 0.4, 0);
      for (let i = 0; i < 6; i++) {
        const x = r(20, 230),
          y = r(14, 40);
        for (let k = 0; k < 3; k++)
          line(
            [
              [x + k * 2, y],
              [x + k * 2 + 3, y + 8],
            ],
            0.5,
            sh(dk, -0.2)
          );
      }
      floor(sh(ff[2] || '#76767e', -0.05), sh(ff[1] || '#5e5e66', -0.45), 0);
      pebbles(120, [sh(st, -0.2), st, dk]);
      ell(100, 60, 22, 5, '#8a7a4a');
      for (let i = 0; i < 30; i++)
        line(
          [
            [r(80, 120), r(56, 64)],
            [r(80, 120), r(56, 64)],
          ],
          0.5,
          pk(['#b8a060', '#7a6a3a', '#d8c080'])
        );
      ribcage(14, 74, 1.2);
      for (const [x, y, s] of [
        [60, 64, 0.8],
        [150, 58, 0.7],
        [20, 130, 1.1],
        [70, 118, 1],
        [130, 138, 0.9],
      ])
        bones(x, y, s);
      if (red) lin(0, H, ['rgba(120,0,0,.12)', 'rgba(60,0,0,.2)']);
      break;
    }
    case 'gloam': {
      /* Gloamhollow Depths: a drowned cathedral of the dark, candles and violet glass */
      const st = rf[3] || '#3e324c',
        dk = rf[0] || '#120c1a';
      lin(0, DBG_HOR, [sh(dk, -0.2), st]);
      ell(128, 18, 22, 22, sh(dk, -0.1));
      ell(128, 18, 18, 18, '#3a1a5a');
      for (let k = 0; k < 8; k++) {
        const an = (k * Math.PI) / 4;
        line(
          [
            [128, 18],
            [128 + Math.cos(an) * 18, 18 + Math.sin(an) * 18],
          ],
          1,
          sh(dk, -0.1)
        );
      }
      ell(128, 18, 5, 5, '#b48cff');
      glow(128, 18, 40, '180,140,255', 0.4);
      for (let k = 0; k < 6; k++) {
        const x = 4 + k * 46 + (k > 2 ? 28 : 0);
        if (x > 100 && x < 156) continue;
        g.fillStyle = sh(st, -0.1);
        g.beginPath();
        g.moveTo(x, DBG_HOR);
        g.lineTo(x, 16);
        g.quadraticCurveTo(x + 8, 4, x + 16, 16);
        g.lineTo(x + 16, DBG_HOR);
        g.fill();
        g.fillStyle = sh(dk, 0.05);
        g.beginPath();
        g.moveTo(x + 3, DBG_HOR);
        g.lineTo(x + 3, 18);
        g.quadraticCurveTo(x + 8, 9, x + 13, 18);
        g.lineTo(x + 13, DBG_HOR);
        g.fill();
      }
      for (const x of [0, 96, 160, 250]) {
        g.fillStyle = sh(st, 0.1);
        g.fillRect(x - 4, 0, 10, DBG_HOR + 2);
        g.fillStyle = sh(st, 0.25);
        g.fillRect(x - 4, 0, 2, DBG_HOR + 2);
        for (let y = 6; y < DBG_HOR; y += 8)
          line(
            [
              [x - 4, y],
              [x + 6, y],
            ],
            0.4,
            sh(dk, 0.05)
          );
      }
      for (const x of [20, 236]) {
        line(
          [
            [x, 0],
            [x, 12],
          ],
          0.4,
          '#5a5a6a'
        );
        line(
          [
            [x - 8, 14],
            [x + 8, 14],
          ],
          0.8,
          '#3a3a4a'
        );
        for (const d of [-8, 0, 8]) {
          g.fillStyle = '#e8e0d0';
          g.fillRect(x + d - 0.8, 10, 1.6, 4);
          ell(x + d, 9, 1, 1.6, '#b48cff');
          glow(x + d, 9, 10, '190,150,255', 0.4);
        }
      }
      floor(sh(ff[2] || '#443e54', 0.05), sh(ff[1] || '#322c40', -0.5), 8, sh(dk, 0.1), { radial: 6 });
      poly(
        [
          [100, DBG_HOR],
          [156, DBG_HOR],
          [190, H],
          [66, H],
        ],
        'rgba(110,30,60,.45)'
      );
      line(
        [
          [100, DBG_HOR],
          [66, H],
        ],
        0.6,
        '#c8a040'
      );
      line(
        [
          [156, DBG_HOR],
          [190, H],
        ],
        0.6,
        '#c8a040'
      );
      for (const [x, y] of [
        [30, 90],
        [160, 64],
      ]) {
        g.fillStyle = '#2a2230';
        g.fillRect(x - 1, y - 20, 2, 20);
        g.fillRect(x - 5, y - 1, 10, 2);
        line(
          [
            [x - 6, y - 18],
            [x + 6, y - 18],
          ],
          0.8,
          '#3a3040'
        );
        for (const d of [-6, 0, 6]) {
          g.fillStyle = '#e8e0d0';
          g.fillRect(x + d - 0.8, y - 23, 1.6, 5);
          ell(x + d, y - 24, 1, 1.8, '#c8a0ff');
          glow(x + d, y - 24, 12, '190,150,255', 0.45);
        }
      }
      for (let i = 0; i < 6; i++) {
        const x = r(40, 216),
          y = r(56, 76);
        g.save();
        g.translate(x, y);
        g.rotate(r(-0.5, 0.5));
        g.fillStyle = '#e8e0c8';
        g.fillRect(-3, -2, 6, 4);
        line(
          [
            [-2, -1],
            [2, -1],
          ],
          0.3,
          '#8a7a6a'
        );
        line(
          [
            [-2, 0.5],
            [2, 0.5],
          ],
          0.3,
          '#8a7a6a'
        );
        g.restore();
      }
      for (const x of [60, 200]) {
        let y = 0;
        const pts = [];
        while (y < 30) {
          pts.push([x + Math.sin(y) * 1, y]);
          y += 2;
        }
        line(pts, 0.7, '#5a5a6a');
      }
      fx.pages = 1;
      break;
    }
  }
  /* a soft vignette ties it together */ const vg = g.createRadialGradient(128, 80, 60, 128, 80, 170);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,.45)');
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);
  return { cv, glows, fx, kind };
}
hook(
  'startBattle',
  'v3.213: every dungeon fights on its own ground',
  sbD =>
    function (kind) {
      const r = sbD.apply(this, arguments);
      S.dunBg = null;
      try {
        if (S.battleReturn !== 'map' && IM && IM.dungeon && !S.sim && S.scene !== 'map') {
          const ks = Array.isArray(kind) ? kind : [kind];
          if (!/wyrm$/.test(ks[0] || '')) {
            S.dunBg = paintDunBg(IM, ks);
            S.mineGlow = null;
            S.snow = /^mt/.test(S.dunBg.kind);
          }
        }
      } catch (e) {
        S.dunBg = null;
        console.error('dunBg', e);
      }
      return r;
    }
);
hook(
  'battleRender',
  'v3.213: every dungeon fights on its own ground',
  brD =>
    function (dt) {
      const D = S.dunBg;
      if (!D || S.scene !== 'battle') return brD.apply(this, arguments);
      const di = ctx.drawImage;
      ctx.drawImage = function (img) {
        if (img === bg && arguments.length === 3) {
          ctx.drawImage = di;
          return di.call(ctx, D.cv, 0, 0, W, H);
        }
        return di.apply(ctx, arguments);
      };
      try {
        brD.apply(this, arguments);
      } finally {
        ctx.drawImage = di;
      }
      const t = S.t;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      D.glows.forEach((g, i) => {
        const p = 0.5 + 0.5 * Math.sin(t * (2 + (i % 3)) + i * 1.7) * Math.sin(t * 3.3 + i);
        const gr = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
        gr.addColorStop(0, g.col.replace(')', `,${0.05 + 0.08 * p})`).replace('rgb', 'rgba'));
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr;
        ctx.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
      });
      ctx.restore();
      const F = D.fx;
      if (F.embers && Math.random() < dt * 20)
        part(rnd(0, W), H + 1, {
          vx: rnd(-6, 6),
          vy: rnd(-18, -34),
          life: rnd(2, 4),
          c: pick(['#ff8a2a', '#ffc34a', '#ff5a1a']),
        });
      if (F.spores && Math.random() < dt * 10)
        part(rnd(0, W), rnd(60, H), {
          vx: rnd(-3, 3),
          vy: rnd(-4, -10),
          life: rnd(3, 6),
          c: pick(['#5ad8b8', '#c88aff', '#ffd8f0']),
        });
      if (F.sparkle && Math.random() < dt * 8)
        part(rnd(0, W), rnd(20, 70), { vx: 0, vy: -2, life: rnd(0.4, 0.9), c: '#ffffff' });
      if (F.leaves && Math.random() < dt * 4)
        part(rnd(-10, W), -2, {
          vx: rnd(6, 16),
          vy: rnd(8, 16),
          life: rnd(6, 9),
          c: pick(['#4a9a30', '#7ac84a', '#2e7a24']),
        });
      if (F.dust && Math.random() < dt * 5)
        part(rnd(0, W), rnd(0, 40), { vx: rnd(-2, 2), vy: rnd(2, 6), life: rnd(3, 6), c: '#c8b090' });
      if (F.pages && Math.random() < dt * 2)
        part(rnd(0, W), -2, { vx: rnd(-8, 8), vy: rnd(6, 12), life: rnd(6, 10), c: '#e8e0c8', s: 2 });
      if (F.runes && Math.random() < dt * 4)
        part(rnd(10, W - 10), rnd(60, 90), { vx: 0, vy: -6, life: rnd(1, 2), c: '#86e0ff' });
    }
);
