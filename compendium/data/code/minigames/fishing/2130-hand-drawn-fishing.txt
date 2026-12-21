/* ================= v3.183: hand-drawn fishing — the whole scene drawn at 3× detail ================= */
function hdMix(a, b, t) {
  const p = h => {
      const n = parseInt(h.slice(1), 16);
      return [n >> 16, (n >> 8) & 255, n & 255];
    },
    A = p(a),
    B = p(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
}
// #region a general painter: shapes at 3×, snapped to the colours used, with an…
/* a general painter: shapes at 3×, snapped to the colours used, with an optional dark outline */
function hdPaint(wl, hl, o) {
  const K = 3,
    cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil(wl * K));
  cv.height = Math.max(1, Math.ceil(hl * K));
  const g = cv.getContext('2d');
  g.setTransform(K, 0, 0, K, 0, 0);
  if (o.tx || o.ty) g.translate(o.tx || 0, o.ty || 0);
  const pal = new Set(),
    use = c => {
      pal.add(c);
      return c;
    },
    path = pts => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
    };
  const a = {
    g,
    P(pts, c) {
      g.fillStyle = use(c);
      path(pts);
      g.fill();
    },
    E(cx, cy, rx, ry, c, rot) {
      g.fillStyle = use(c);
      g.beginPath();
      g.ellipse(cx, cy, Math.max(0.05, rx), Math.max(0.05, ry), rot || 0, 0, Math.PI * 2);
      g.fill();
    },
    R(x, y, w, h, c) {
      g.fillStyle = use(c);
      g.fillRect(x, y, w, h);
    },
    L(pts, w, c) {
      g.strokeStyle = use(c);
      g.lineWidth = w;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    },
    B(pts, w, c) {
      g.strokeStyle = use(c);
      g.lineWidth = w;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const xc = (pts[i][0] + pts[i + 1][0]) / 2,
          yc = (pts[i][1] + pts[i + 1][1]) / 2;
        g.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc);
      }
      const n = pts.length - 1;
      g.lineTo(pts[n][0], pts[n][1]);
      g.stroke();
    },
    clip(pts, fn) {
      g.save();
      path(pts);
      g.clip();
      fn();
      g.restore();
    },
    dot(x, y, c) {
      g.fillStyle = use(c);
      g.fillRect(Math.round(x * K) / K, Math.round(y * K) / K, 1 / K, 1 / K);
    },
  };
  o.draw(a);
  if (o.quant !== false && pal.size) {
    const cols = [...pal].map(h => {
      const n = parseInt(h.slice(1), 16);
      return [n >> 16, (n >> 8) & 255, n & 255];
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    const im = g.getImageData(0, 0, cv.width, cv.height),
      d = im.data,
      Wd = cv.width,
      Hd = cv.height;
    /* note the box the picture covers while we're visiting every pixel anyway, so the isometric pieces
       don't have to read the canvas back a second time to find it */
    let bx0 = 1e9,
      by0 = 1e9,
      bx1 = -1,
      by1 = -1;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < (o.cut || 110)) {
        d[i + 3] = 0;
        continue;
      }
      const px = (i >> 2) % Wd,
        py = ((i >> 2) / Wd) | 0;
      if (px < bx0) bx0 = px;
      if (px > bx1) bx1 = px;
      if (py < by0) by0 = py;
      if (py > by1) by1 = py;
      let best = 0,
        bd = 1e9;
      for (let k = 0; k < cols.length; k++) {
        const c = cols[k],
          dr = d[i] - c[0],
          dg = d[i + 1] - c[1],
          db = d[i + 2] - c[2],
          dd = dr * dr * 2 + dg * dg * 3 + db * db;
        if (dd < bd) {
          bd = dd;
          best = k;
        }
      }
      d[i] = cols[best][0];
      d[i + 1] = cols[best][1];
      d[i + 2] = cols[best][2];
      d[i + 3] = 255;
    }
    if (!o.out) cv._bb = bx1 < 0 ? null : [bx0, by0, bx1, by1];
    if (o.out) {
      const on = new Uint8Array(Wd * Hd);
      for (let i = 0; i < Wd * Hd; i++) on[i] = d[i * 4 + 3] ? 1 : 0;
      const oc = parseInt(o.out.slice(1), 16),
        nb =
          o.ow === 2
            ? [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
                [2, 0],
                [-2, 0],
                [0, 2],
                [0, -2],
                [1, 1],
                [-1, 1],
                [1, -1],
                [-1, -1],
              ]
            : [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
              ];
      for (let y = 0; y < Hd; y++)
        for (let x = 0; x < Wd; x++) {
          const i = y * Wd + x;
          if (on[i]) continue;
          for (const [dx, dy] of nb) {
            const X = x + dx,
              Y = y + dy;
            if (X >= 0 && Y >= 0 && X < Wd && Y < Hd && on[Y * Wd + X]) {
              d[i * 4] = oc >> 16;
              d[i * 4 + 1] = (oc >> 8) & 255;
              d[i * 4 + 2] = oc & 255;
              d[i * 4 + 3] = 255;
              break;
            }
          }
        }
    }
    g.putImageData(im, 0, 0);
  }
  return hrKeep(cv);
}
const hdRand = seed => {
  let s = seed % 2147483647 || 7;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

// #endregion
// #region the fish: one hand-drawn recipe per kind, facing right, centred on (0,0)
/* ---- the fish: one hand-drawn recipe per kind, facing right, centred on (0,0) ---- */
const FST = {
  sardine: { row: '#2a3a52', sheen: '#e8f4ff' },
  mackerel: { wavy: '#1a2e56' },
  bream: { dots: '#7ac8ff', fin: '#f08a8a' },
  puffer: { spines: '#a87a2a', blot: '#b8862e' },
  flounder: { mottle: '#7a6444' },
  yellowtail: { tail: '#ffd34a', lat: '#ffd34a' },
  grouper: { mottle: '#4a3e26', bigmouth: 1 },
  opah: { fin: '#e83a3a', tail: '#e83a3a' },
  swordfish: { sickle: 1, fin: '#2a3670' },
  tuna: { finlets: '#ffd34a', fin: '#c8902a' },
  bluegill: { ear: '#1e2a4a', bars: '#4a6a98' },
  perch: { vbars: '#3a4a1a', fin: '#f08a3a' },
  crappie: { speck: '#3a3a3a' },
  trout: { band: '#e86a8a', speck: '#2a2a2a' },
  bass: { blotch: '#2a3a1a', bigmouth: 1 },
  carp: { scales: 1, barbel: 1, fin: '#c87a3a' },
  catfish: { barbel: 2, speck: '#2a2a34', roundTail: 0 },
  pike: { snout: 1, beans: '#d8e0a0' },
  koi: { patches: '#ffffff', barbel: 1, fin: '#ffb04a' },
};
function fishArt(a, sp, L, fr) {
  const st = FST[sp.id] || {},
    col = sp.col,
    bel = sp.belly,
    dk = pShade(col, -0.28),
    dk2 = pShade(col, -0.5),
    lt = pShade(col, 0.24),
    fin = st.fin || pShade(col, -0.14),
    h = L * (sp.round ? 0.7 : sp.flat ? 0.32 : 0.42),
    w = fr ? 1 : -1,
    r = hdRand(sp.id.length * 977 + 3);
  if (sp.squid) {
    const m = [
      [0.44 * L, 0],
      [0.3 * L, -h * 0.46],
      [0, -h * 0.5],
      [-0.18 * L, -h * 0.36],
      [-0.2 * L, h * 0.36],
      [0, h * 0.5],
      [0.3 * L, h * 0.46],
    ];
    a.P(
      [
        [0.34 * L, -h * 0.2],
        [0.56 * L, -h * 0.62],
        [0.5 * L, 0],
        [0.56 * L, h * 0.62],
        [0.34 * L, h * 0.2],
      ],
      pShade(col, -0.15)
    );
    a.P(m, col);
    a.clip(m, () => {
      a.R(-L, -h, 2 * L, h * 0.45, pShade(col, -0.18));
      a.R(-L, h * 0.15, 2 * L, h, bel);
      for (let k = 0; k < 9; k++) a.E(-0.12 * L + r() * 0.5 * L, -h * 0.3 + r() * h * 0.6, 0.35, 0.35, '#ffffff');
    });
    a.E(-0.1 * L, -h * 0.05, Math.max(0.9, L * 0.07), Math.max(0.9, L * 0.07), '#1b1012');
    a.E(-0.08 * L, -h * 0.1, 0.35, 0.35, '#86e0ff');
    return;
  }
  const prof = u =>
    u < 0.72
      ? (st.snout && u > 0.6 ? 0.9 : 1) * (0.26 + 0.74 * Math.sin(((Math.PI / 2) * u) / 0.72))
      : Math.pow(Math.max(0, Math.cos(((Math.PI / 2) * (u - 0.72)) / 0.28)), st.snout ? 1.2 : 0.75);
  const top = [],
    bot = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26,
      x = -0.36 * L + u * 0.84 * L,
      hh = (prof(u) * h) / 2;
    top.push([x, -hh]);
    bot.unshift([x, hh * 0.98 + h * 0.03 * (u < 0.9 ? 1 : 0)]);
  }
  const body = top.concat(bot);
  /* tail */ const tc = st.tail || fin;
  if (sp.round || st.roundTail === 1)
    a.P(
      [
        [-0.33 * L, -h * 0.08],
        [-0.52 * L, -h * 0.42 + w * h * 0.04],
        [-0.58 * L, 0],
        [-0.52 * L, h * 0.42 + w * h * 0.04],
        [-0.33 * L, h * 0.08],
      ],
      tc
    );
  else
    a.P(
      [
        [-0.33 * L, -h * 0.07],
        [-0.62 * L, -h * 0.6 + w * h * 0.06],
        [-0.5 * L, w * h * 0.03],
        [-0.62 * L, h * 0.6 + w * h * 0.06],
        [-0.33 * L, h * 0.07],
      ],
      tc
    );
  a.L(
    [
      [-0.36 * L, 0],
      [-0.56 * L, -h * 0.36],
    ],
    0.25,
    pShade(tc, -0.22)
  );
  a.L(
    [
      [-0.36 * L, 0],
      [-0.56 * L, h * 0.36],
    ],
    0.25,
    pShade(tc, -0.22)
  );
  /* fins */ if (sp.flat) a.P(top.map(([x, y]) => [x, y - h * 0.22]).concat(top.slice().reverse()), fin);
  else if (st.sickle)
    a.P(
      [
        [-0.12 * L, -h * 0.42],
        [-0.02 * L, -h * 1.25],
        [0.1 * L, -h * 0.44],
      ],
      fin
    );
  else
    a.P(
      [
        [-0.2 * L, -h * 0.4],
        [-0.06 * L, -h * 0.82],
        [0.13 * L, -h * 0.45],
      ],
      fin
    );
  a.P(
    [
      [-0.15 * L, h * 0.4],
      [-0.06 * L, h * 0.68],
      [0.04 * L, h * 0.42],
    ],
    fin
  );
  if (st.finlets)
    for (let k = 0; k < 4; k++) {
      const x = -0.3 * L + k * 0.045 * L;
      a.P(
        [
          [x, -h * 0.16],
          [x + 0.02 * L, -h * 0.3],
          [x + 0.03 * L, -h * 0.15],
        ],
        st.finlets
      );
      a.P(
        [
          [x, h * 0.16],
          [x + 0.02 * L, h * 0.3],
          [x + 0.03 * L, h * 0.15],
        ],
        st.finlets
      );
    }
  /* body, shaded, with its markings */
  a.P(body, col);
  a.clip(body, () => {
    a.R(-L, -h, 2 * L, h * 0.7, dk);
    a.R(-L, -h * 0.3, 2 * L, h * 0.1, col);
    a.R(-L, -h * 0.22, 2 * L, Math.max(0.34, h * 0.05), lt);
    a.R(-L, h * 0.1, 2 * L, h, bel);
    a.R(-L, h * 0.1, 2 * L, Math.max(0.3, h * 0.04), pShade(bel, -0.12));
    if (st.sheen) a.R(-L, -h * 0.02, 2 * L, Math.max(0.34, h * 0.06), st.sheen);
    if (sp.stripe && !st.vbars && !st.blotch && !st.band)
      a.R(-0.33 * L, -h * 0.04, 0.72 * L, Math.max(0.4, h * 0.08), st.lat || sp.stripe);
    if (st.band) a.R(-0.34 * L, -h * 0.08, 0.72 * L, Math.max(0.6, h * 0.16), st.band);
    if (st.row)
      for (let k = 0; k < 6; k++)
        a.E(0.16 * L - k * 0.07 * L, -h * 0.1, Math.max(0.3, L * 0.018), Math.max(0.3, L * 0.018), st.row);
    if (st.wavy)
      for (let k = 0; k < 6; k++) {
        const x = -0.28 * L + k * 0.11 * L;
        a.B(
          [
            [x, -h * 0.5],
            [x + 0.03 * L, -h * 0.36],
            [x - 0.01 * L, -h * 0.24],
            [x + 0.02 * L, -h * 0.14],
          ],
          Math.max(0.3, L * 0.02),
          st.wavy
        );
      }
    if (st.vbars)
      for (let k = 0; k < 6; k++) {
        const x = -0.26 * L + k * 0.1 * L;
        a.P(
          [
            [x, -h * 0.5],
            [x + 0.05 * L, -h * 0.5],
            [x + 0.03 * L, h * 0.12],
            [x - 0.01 * L, h * 0.12],
          ],
          st.vbars
        );
      }
    if (st.bars)
      for (let k = 0; k < 5; k++) {
        const x = -0.24 * L + k * 0.11 * L;
        a.R(x, -h * 0.5, Math.max(0.4, 0.035 * L), h * 0.6, st.bars);
      }
    if (st.blotch)
      for (let k = 0; k < 7; k++)
        a.E(-0.28 * L + k * 0.1 * L, -h * 0.02 + (k % 2 ? 1 : -1) * h * 0.04, 0.06 * L, h * 0.09, st.blotch);
    if (st.dots)
      for (let k = 0; k < 12; k++) a.E(-0.25 * L + r() * 0.6 * L, -h * 0.36 + r() * h * 0.4, 0.3, 0.3, st.dots);
    if (sp.spots && !st.patches && !st.beans && !st.speck)
      for (let k = 0; k < 10; k++)
        a.E(
          -0.25 * L + r() * 0.6 * L,
          -h * 0.36 + r() * h * 0.42,
          Math.max(0.3, L * 0.02),
          Math.max(0.3, L * 0.02),
          sp.spots
        );
    if (st.speck)
      for (let k = 0; k < 18; k++) a.E(-0.3 * L + r() * 0.66 * L, -h * 0.42 + r() * h * 0.5, 0.28, 0.28, st.speck);
    if (st.beans)
      for (let k = 0; k < 12; k++)
        a.E(
          -0.28 * L + r() * 0.62 * L,
          -h * 0.36 + r() * h * 0.46,
          Math.max(0.4, L * 0.025),
          Math.max(0.25, L * 0.012),
          st.beans
        );
    if (st.patches)
      for (let k = 0; k < 5; k++)
        a.E(
          -0.24 * L + r() * 0.56 * L,
          -h * 0.3 + r() * h * 0.4,
          L * (0.06 + r() * 0.05),
          h * (0.14 + r() * 0.1),
          st.patches,
          r()
        );
    if (st.mottle)
      for (let k = 0; k < 14; k++)
        a.E(
          -0.3 * L + r() * 0.66 * L,
          -h * 0.4 + r() * h * 0.6,
          L * (0.025 + r() * 0.03),
          h * (0.06 + r() * 0.06),
          st.mottle
        );
    if (st.blot)
      for (let k = 0; k < 6; k++)
        a.E(-0.2 * L + r() * 0.5 * L, -h * 0.34 + r() * h * 0.36, L * 0.04, L * 0.035, st.blot);
    if (st.scales || L >= 20)
      for (let y = -h * 0.32; y < h * 0.16; y += Math.max(1, h * 0.12))
        for (let x = -0.28 * L + (((y * 10) | 0) % 2 ? 0.03 * L : 0); x < 0.2 * L; x += Math.max(1.2, 0.07 * L))
          a.B(
            [
              [x, y],
              [x + 0.02 * L, y + h * 0.05],
              [x, y + h * 0.1],
            ],
            0.22,
            pShade(col, -0.16)
          );
    a.B(
      [
        [0.18 * L, -h * 0.28],
        [0.15 * L, -h * 0.06],
        [0.17 * L, h * 0.14],
      ],
      Math.max(0.25, L * 0.012),
      dk2
    );
  });
  if (st.ear) a.E(0.16 * L, -h * 0.08, Math.max(0.6, L * 0.04), Math.max(0.6, L * 0.05), st.ear);
  if (st.spines)
    for (let k = 0; k < 12; k++) {
      const t = (k / 12) * Math.PI * 2,
        x = Math.cos(t) * L * 0.4,
        y = Math.sin(t) * h * 0.5;
      a.L(
        [
          [x * 0.92, y * 0.92],
          [x * 1.08, y * 1.08],
        ],
        0.25,
        st.spines
      );
    }
  a.P(
    [
      [0.12 * L, h * 0.06],
      [0.0 * L, h * 0.24],
      [0.04 * L, h * 0.32],
      [0.18 * L, h * 0.14],
    ],
    pShade(fin, 0.18)
  );
  /* face: eye with a glint, the mouth, whiskers or a bill */
  const er = Math.max(0.75, L * 0.05),
    ex = sp.flat ? 0.3 * L : 0.28 * L,
    ey = sp.flat ? -h * 0.4 : -h * 0.1;
  a.E(ex, ey, er, er, '#f4f2ea');
  a.E(ex + er * 0.2, ey, er * 0.6, er * 0.6, '#1b1012');
  a.E(ex - er * 0.15, ey - er * 0.3, er * 0.28, er * 0.28, '#ffffff');
  if (sp.flat) {
    a.E(ex - 0.07 * L, ey - 0.06 * h, er * 0.9, er * 0.9, '#f4f2ea');
    a.E(ex - 0.07 * L + er * 0.2, ey - 0.06 * h, er * 0.55, er * 0.55, '#1b1012');
  }
  a.L(
    st.bigmouth
      ? [
          [0.47 * L, h * 0.02],
          [0.34 * L, h * 0.14],
        ]
      : [
          [0.47 * L, h * 0.04],
          [0.4 * L, h * 0.08],
        ],
    Math.max(0.3, L * 0.016),
    dk2
  );
  if (st.barbel) {
    a.B(
      [
        [0.42 * L, h * 0.08],
        [0.5 * L, h * 0.3],
        [0.46 * L, h * 0.5],
      ],
      0.3,
      pShade(col, -0.35)
    );
    if (st.barbel === 2) {
      a.B(
        [
          [0.44 * L, 0],
          [0.58 * L, -h * 0.1],
          [0.66 * L, h * 0.1],
        ],
        0.3,
        pShade(col, -0.35)
      );
      a.B(
        [
          [0.4 * L, h * 0.12],
          [0.42 * L, h * 0.42],
        ],
        0.3,
        pShade(col, -0.35)
      );
    }
  }
  if (sp.sword)
    a.P(
      [
        [0.42 * L, -h * 0.06],
        [0.98 * L, -h * 0.01],
        [0.42 * L, h * 0.04],
      ],
      '#c8d0e8'
    );
}
function fishSpr(sp, L, fr) {
  const key = sp.id + '|' + Math.round(L * 3) + '|' + fr;
  let e = FHD.cache.get(key);
  if (e) return e;
  const h = L * (sp.round ? 0.7 : sp.flat ? 0.32 : sp.squid ? 0.36 : 0.42),
    wl = L * (sp.sword ? 1.72 : 1.3) + 2,
    hl = h * (FST[sp.id] && FST[sp.id].sickle ? 2.8 : 2.1) + 3,
    ox = L * 0.66 + 1,
    oy = hl / 2;
  const cv = hdPaint(wl, hl, { tx: ox, ty: oy, out: pShade(sp.col, -0.62), draw: a => fishArt(a, sp, L, fr) });
  e = { cv, ox, oy, wl, hl };
  FHD.cache.set(key, e);
  return e;
}
const FHD = { cache: new Map(), bg: new Map() };
function fishDraw(c, f, x, y, dir, L, fast) {
  const sp = f.sp || f;
  if (sp.eel) {
    /* the sea serpent writhes, so it is drawn fresh each frame */ const h = L * 0.16,
      seg = Math.max(18, Math.round(L * 1.2)),
      pts = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg,
        xx = x + dir * (L / 2 - u * L),
        yy = y + Math.sin(S.t * 6 + u * L * 0.25) * h * 0.6;
      pts.push([xx, yy, (h * (1 - u * 0.6)) / 2]);
    }
    c.save();
    for (const [px, py, r] of pts) {
      c.fillStyle = pShade(sp.col, -0.55);
      c.beginPath();
      c.arc(px, py, r + 0.4, 0, 7);
      c.fill();
    }
    for (const [px, py, r] of pts) {
      c.fillStyle = sp.col;
      c.beginPath();
      c.arc(px, py, r, 0, 7);
      c.fill();
    }
    for (const [px, py, r] of pts) {
      c.fillStyle = sp.belly;
      c.fillRect(px - 0.4, py + r * 0.25, 0.8, r * 0.5);
    }
    for (let i = 2; i < pts.length; i += 3) {
      const [px, py, r] = pts[i];
      c.fillStyle = '#86e0ff';
      c.fillRect(px - 0.35, py - r - 0.9, 0.7, 1);
    }
    const [hx, hy, hr] = pts[0];
    c.fillStyle = pShade(sp.col, 0.2);
    c.beginPath();
    c.ellipse(hx + dir * hr * 0.4, hy - hr * 0.2, hr * 1.3, hr * 1.05, 0, 0, 7);
    c.fill();
    c.fillStyle = '#ffd34a';
    c.fillRect(hx + dir * hr * 0.6 - 0.4, hy - hr * 0.5, 0.8, 0.8);
    c.fillStyle = '#1b1012';
    c.fillRect(hx + dir * hr * 0.6 - 0.15, hy - hr * 0.4, 0.4, 0.5);
    c.restore();
    return;
  }
  const fr = fast ? Math.floor(S.t * 10 + x * 0.1) % 2 : Math.floor(S.t * 4 + x * 0.1) % 2,
    e = fishSpr(sp, Math.max(4, Math.round(L * 3) / 3), fr);
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  c.imageSmoothingEnabled = false;
  c.drawImage(e.cv, -e.ox, -e.oy, e.wl, e.hl);
  if (sp.squid) {
    for (let k = -3; k <= 3; k++) {
      c.strokeStyle = k % 2 ? pShade(sp.col, -0.2) : sp.col;
      c.lineWidth = Math.max(0.35, L * 0.035);
      c.lineCap = 'round';
      c.beginPath();
      const y0 = k * L * 0.03;
      c.moveTo(-L * 0.17, y0);
      c.quadraticCurveTo(
        -L * 0.34,
        y0 + k * L * 0.03 + Math.sin(S.t * 8 + k) * 1.5,
        -L * (0.5 + Math.abs(k) * 0.02),
        y0 + k * L * 0.06 + Math.sin(S.t * 8 + k + 1) * 2
      );
      c.stroke();
    }
  }
  c.restore();
}

// #endregion
// #region the backdrop: sky, far shore, water and floor, painted once per sky and cached
/* ---- the backdrop: sky, far shore, water and floor, painted once per sky and cached ---- */
function fishBG(PD, sky) {
  const key = (PD ? 'p' : 's') + sky.join('');
  let cv = FHD.bg.get(key);
  if (cv) return cv;
  cv = hdPaint(W, H, {
    draw: a => {
      const g = a.g,
        K = 3;
      /* sky in soft bands with dithered seams */ const NB = 8;
      for (let i = 0; i < NB; i++) {
        const c = hdMix(sky[0], sky[1], i / (NB - 1)),
          y0 = (i * FSURF) / NB;
        a.R(0, y0, W, FSURF / NB + 0.4, c);
        if (i)
          for (let x = 0; x < W * K; x += 2)
            a.R(x / K, y0 - 1 / K + ((x / 2) % 2) / K, 1 / K, 1 / K, hdMix(sky[0], sky[1], (i - 1) / (NB - 1)));
      }
      const far = hdMix(sky[1], PD ? '#2e5a3a' : '#2a4a6e', 0.55),
        far2 = hdMix(sky[1], PD ? '#24482e' : '#203a58', 0.72);
      if (PD) {
        /* rolling hills and a tree line beyond the pond */ a.E(40, FSURF + 4, 70, 12, far);
        a.E(150, FSURF + 6, 90, 14, far);
        a.E(240, FSURF + 5, 60, 11, far);
        for (let x = -2; x < W; x += 7) {
          const hh = 6 + ((x * 37) % 7);
          if ((x * 13) % 5 < 2) a.E(x + 3, FSURF - hh * 0.55, 4, hh * 0.6, far2);
          else
            a.P(
              [
                [x, FSURF - 1],
                [x + 3.5, FSURF - hh - 3],
                [x + 7, FSURF - 1],
              ],
              far2
            );
        }
        a.R(0, FSURF - 2, W, 2, far2);
      } else {
        /* far islands, a sea stack and a lighthouse on the horizon */ a.P(
          [
            [0, FSURF],
            [12, FSURF - 5],
            [30, FSURF - 8],
            [46, FSURF - 4],
            [60, FSURF],
          ],
          far
        );
        a.P(
          [
            [130, FSURF],
            [150, FSURF - 6],
            [170, FSURF - 7],
            [186, FSURF],
          ],
          far
        );
        a.P(
          [
            [86, FSURF],
            [88, FSURF - 9],
            [92, FSURF - 10],
            [94, FSURF],
          ],
          far2
        );
        a.R(26, FSURF - 15, 2.4, 8, hdMix(sky[1], '#e8e0d0', 0.4));
        a.R(25.6, FSURF - 16.4, 3.2, 1.6, far2);
        a.R(26, FSURF - 12, 2.4, 1.2, hdMix(sky[1], '#c84a3a', 0.5));
        a.R(0, FSURF - 0.6, W, 0.6, hdMix(sky[1], '#ffffff', 0.35));
      }
      /* water: bands from bright at the top to dark at the floor */ const wt = PD
        ? ['#57988a', '#3e7a66', '#2e5e4c', '#22463a', '#1a3428']
        : ['#3a8ee0', '#2a74c4', '#1e5aa2', '#164480', '#0e2e5e'];
      const NW = 12;
      for (let i = 0; i < NW; i++) {
        const u = i / (NW - 1),
          k = Math.min(wt.length - 2, Math.floor(u * (wt.length - 1))),
          c = hdMix(wt[k], wt[k + 1], u * (wt.length - 1) - k),
          y0 = FSURF + (i * (FBOT - FSURF)) / NW;
        a.R(0, y0, W, (FBOT - FSURF) / NW + 0.4, c);
        if (i)
          for (let x = 0; x < W * K; x += 2)
            a.R(
              x / K,
              y0 - 1 / K + ((x / 2) % 2) / K,
              1 / K,
              1 / K,
              hdMix(wt[Math.max(0, k)], wt[k + 1], Math.max(0, ((i - 1) / (NW - 1)) * (wt.length - 1) - k))
            );
      }
      /* the floor */ const s1 = PD ? '#5e4a30' : '#d8c08a',
        s2 = PD ? '#4a3a24' : '#b89c66',
        s3 = PD ? '#3a2c1a' : '#9a7e4e',
        s4 = PD ? '#6e5a3a' : '#ecd8a6';
      const fl = [[0, H]];
      for (let x = 0; x <= W; x += 4) fl.push([x, FBOT - 1 + Math.sin(x * 0.07) * 1.4 + Math.sin(x * 0.21) * 0.6]);
      fl.push([W, H]);
      a.P(fl, s1);
      a.P(
        fl.map(([x, y]) => [x, y === H ? H : y + 3]),
        s2
      );
      a.P(
        fl.map(([x, y]) => [x, y === H ? H : y + 7]),
        s3
      );
      for (let x = 4; x < W; x += 11) {
        const y = FBOT + 2 + ((x * 7) % 6);
        a.B(
          [
            [x, y],
            [x + 3, y - 0.6],
            [x + 6, y],
          ],
          0.35,
          s4
        );
      }
      const r = hdRand(PD ? 11 : 5);
      for (let k = 0; k < 40; k++) {
        const x = r() * W,
          y = FBOT + 1 + r() * 12;
        a.E(x, y, 0.5 + r() * 0.8, 0.35 + r() * 0.5, r() < 0.5 ? s3 : s4);
      }
      /* rocks */ for (const [x, w2, h2] of [
        [64, 9, 6],
        [127, 6, 4.5],
        [209, 11, 7],
        [34, 5, 3.5],
      ]) {
        a.E(x, FBOT, w2, h2, PD ? '#4e4e58' : '#6a6a7a');
        a.E(x - w2 * 0.2, FBOT - h2 * 0.35, w2 * 0.62, h2 * 0.45, PD ? '#62626e' : '#8a8a9a');
        a.E(x - w2 * 0.35, FBOT - h2 * 0.55, w2 * 0.25, h2 * 0.18, PD ? '#7a7a86' : '#a8a8b8');
        a.E(x + w2 * 0.2, FBOT - h2 * 0.85, w2 * 0.4, 1, PD ? '#3e6a2e' : '#3a8a4a');
      }
      if (PD) {
        /* a sunken log, and someone's lost boot */ a.P(
          [
            [150, FBOT - 3],
            [188, FBOT - 6],
            [189, FBOT],
            [151, FBOT + 2],
          ],
          '#4a3420'
        );
        a.E(188.5, FBOT - 3, 2.4, 3.2, '#6a4a2a');
        a.E(188.5, FBOT - 3, 1.2, 1.8, '#8a6a3a');
        a.L(
          [
            [154, FBOT - 1.6],
            [184, FBOT - 4],
          ],
          0.35,
          '#5e4428'
        );
        a.E(165, FBOT - 5.5, 3, 1, '#3e6a2e');
        a.P(
          [
            [96, FBOT - 4],
            [100, FBOT - 4],
            [100, FBOT],
            [106, FBOT],
            [106, FBOT + 2],
            [96, FBOT + 2],
          ],
          '#3a2a24'
        );
        a.R(96, FBOT - 4, 4, 1, '#5a4a3a');
      } else {
        /* starfish, shells and coral */ const star = (cx, cy, R, c) => {
          const p = [];
          for (let k = 0; k < 10; k++) {
            const t = -Math.PI / 2 + (k * Math.PI) / 5,
              rr = k % 2 ? R * 0.42 : R;
            p.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]);
          }
          a.P(p, c);
          a.E(cx, cy, R * 0.3, R * 0.3, pShade(c, 0.25));
        };
        star(108, FBOT + 3, 3, '#e8703a');
        star(232, FBOT + 6, 2.4, '#d84a6a');
        for (const [x, y] of [
          [46, FBOT + 5],
          [176, FBOT + 4],
          [248, FBOT + 8],
        ]) {
          a.P(
            [
              [x - 2.4, y],
              [x, y - 2.6],
              [x + 2.4, y],
            ],
            '#f4e0d0'
          );
          for (let k = -2; k <= 2; k++)
            a.L(
              [
                [x, y],
                [x + k * 1.1, y - 2],
              ],
              0.22,
              '#c8a890'
            );
        }
        for (const [x, c1, c2] of [
          [84, '#e86a8a', '#f8a8c0'],
          [164, '#f08a3a', '#ffc87a'],
          [196, '#c86ad8', '#e8a8f0'],
        ]) {
          const br = [
            [0, 0, -3, -8],
            [0, 0, 2, -10],
            [0, -4, 5, -7],
            [-1, -3, -5, -12],
            [2, -6, 1, -13],
          ];
          for (const [x0, y0, x1, y1] of br)
            a.B(
              [
                [x + x0, FBOT + y0],
                [x + (x0 + x1) / 2 + 0.6, FBOT + (y0 + y1) / 2],
                [x + x1, FBOT + y1],
              ],
              1.3,
              c1
            );
          for (const [, , x1, y1] of br) a.E(x + x1, FBOT + y1, 0.9, 0.9, c2);
        }
        a.E(140, FBOT - 1.5, 4, 3, '#c88a4a');
        for (let k = -3; k <= 3; k++)
          a.B(
            [
              [140 + k, FBOT - 4],
              [140 + k + 0.5, FBOT - 2],
              [140 + k, FBOT],
            ],
            0.25,
            '#9a6a32'
          );
      }
    },
  });
  FHD.bg.set(key, cv);
  while (FHD.bg.size > 3) FHD.bg.delete(FHD.bg.keys().next().value);
  return cv;
}
// #endregion
// #region the boat (sea) and the dock (pond): hand-drawn, cached
/* the boat (sea) and the dock (pond): hand-drawn, cached */
function fishBoat() {
  if (FHD.boat) return FHD.boat;
  FHD.boat = hdPaint(62, FSURF + 12, {
    tx: -196,
    out: '#1a120c',
    draw: a => {
      a.L(
        [
          [244.5, FSURF - 6],
          [244.5, 0.5],
        ],
        1.6,
        '#5a3a24'
      );
      a.L(
        [
          [244.1, FSURF - 6],
          [244.1, 1],
        ],
        0.4,
        '#8a6a44'
      );
      a.R(242.6, 7, 4, 0.8, '#6a4a2a');
      a.P(
        [
          [246, 2],
          [255.5, 3],
          [254, 14],
          [255.5, 24],
          [246, 23],
        ],
        '#f4f0e6'
      );
      a.P(
        [
          [251, 2.6],
          [255.5, 3],
          [254, 14],
          [255.5, 24],
          [251, 23.6],
        ],
        '#d8d0c0'
      );
      for (const y of [8, 14, 19])
        a.L(
          [
            [246.3, y],
            [254.6, y + 0.4],
          ],
          0.25,
          '#c8c0b0'
        );
      a.L(
        [
          [244.5, 1],
          [256, FSURF - 7],
        ],
        0.25,
        '#3a2a1a'
      );
      a.P(
        [
          [244.5, 0],
          [249.5, 1.3],
          [244.5, 2.6],
        ],
        '#c84a3a'
      );
      a.P(
        [
          [198, FSURF - 6],
          [256, FSURF - 6],
          [256, FSURF + 8],
          [210, FSURF + 8],
        ],
        '#6a4424'
      );
      a.P(
        [
          [198, FSURF - 6],
          [256, FSURF - 6],
          [256, FSURF - 3],
          [201, FSURF - 3],
        ],
        '#8a5a2a'
      );
      for (const y of [FSURF - 1, FSURF + 3])
        a.L(
          [
            [200 + (y - FSURF + 6) * 0.8, y],
            [256, y],
          ],
          0.35,
          '#4a2e18'
        );
      a.R(198, FSURF - 6.6, 58, 1.2, '#b08050');
      a.R(198, FSURF - 6.6, 58, 0.4, '#d0a070');
      for (let x = 204; x < 256; x += 8) a.E(x, FSURF - 4.2, 0.35, 0.35, '#3a2410');
      a.P(
        [
          [200, FSURF + 1],
          [256, FSURF + 1],
          [256, FSURF + 8],
          [210, FSURF + 8],
        ],
        '#3e2a1a'
      );
      a.R(250, FSURF - 12, 3, 5.4, '#3a2a1a');
      a.R(250.4, FSURF - 11.4, 2.2, 3.6, '#ffd88a');
      a.R(250, FSURF - 13, 3, 0.8, '#6a6a7a');
    },
  });
  return FHD.boat;
}
function fishDock() {
  if (FHD.dock) return FHD.dock;
  FHD.dock = hdPaint(62, FBOT - FSURF + 18, {
    tx: -196,
    ty: -(FSURF - 18),
    out: '#1a120c',
    draw: a => {
      for (const px of [204, 226, 248]) {
        a.R(px, FSURF - 4, 3, FBOT - FSURF + 4, '#4a2e16');
        a.R(px, FSURF - 4, 1, FBOT - FSURF + 4, '#6a4422');
        a.R(px + 2.2, FSURF - 4, 0.8, FBOT - FSURF + 4, '#2e1c0e');
        a.R(px - 0.4, FSURF + 1, 3.8, 3, '#3e5a2a');
        a.R(px - 0.4, FSURF - 3, 3.8, 1, '#c8b080');
        a.R(px - 0.4, FSURF - 1.6, 3.8, 0.5, '#a89060');
        for (let y = FSURF + 8; y < FBOT; y += 9)
          a.L(
            [
              [px, y],
              [px + 3, y + 1],
            ],
            0.3,
            '#2e1c0e'
          );
      }
      a.R(198, FSURF - 7, 58, 5, '#6a4424');
      for (let x = 198; x < 256; x += 6.5) {
        a.R(x, FSURF - 7, 6, 1.2, '#9a6a36');
        a.R(x, FSURF - 7, 0.4, 5, '#4a2e16');
        a.E(x + 1.5, FSURF - 5.6, 0.3, 0.3, '#2a1a0c');
        a.E(x + 4.6, FSURF - 5.6, 0.3, 0.3, '#2a1a0c');
      }
      a.R(198, FSURF - 2.4, 58, 0.6, '#3e2814');
      /* a bucket and a tackle box on the boards */ a.P(
        [
          [230, FSURF - 12],
          [236, FSURF - 12],
          [235, FSURF - 7],
          [231, FSURF - 7],
        ],
        '#8a8a96'
      );
      a.R(230, FSURF - 12, 6, 0.8, '#b8b8c4');
      a.B(
        [
          [230.4, FSURF - 12],
          [233, FSURF - 16],
          [235.6, FSURF - 12],
        ],
        0.3,
        '#5a5a66'
      );
      a.R(238, FSURF - 10.4, 7, 3.4, '#2a6a4a');
      a.R(238, FSURF - 10.4, 7, 1, '#3e8a62');
      a.R(240.8, FSURF - 9.8, 1.4, 0.8, '#c8a040');
      a.E(252, FSURF - 11, 5, 5, '#3a8a2a');
      a.E(250.5, FSURF - 13, 3.4, 3, '#5aaa3a');
      a.E(254.5, FSURF - 15, 2.4, 2, '#4a9a32');
    },
  });
  return FHD.dock;
}
function fishPad(fl) {
  const k = 'pad' + fl;
  if (FHD[k]) return FHD[k];
  FHD[k] = hdPaint(12, 6, {
    tx: 6,
    ty: 4,
    out: '#1e3a18',
    draw: a => {
      a.E(0, 0, 5, 1.6, '#3a8a2a');
      a.E(-0.6, -0.3, 3.8, 1, '#5aaa3a');
      a.P(
        [
          [0, 0],
          [3, -1.6],
          [5, -0.4],
        ],
        '#2a6a22'
      );
      a.L(
        [
          [-3, 0],
          [2, 0],
        ],
        0.25,
        '#2a6a22'
      );
      if (fl) {
        a.E(-1, -1.6, 1.6, 1.2, '#f8c0d8');
        a.E(-1, -2.2, 0.9, 1, '#ffe0ec');
        a.E(-1, -1.6, 0.5, 0.4, '#ffd34a');
      }
    },
  });
  return FHD[k];
}
function fishReeds() {
  if (FHD.reeds) return FHD.reeds;
  FHD.reeds = hdPaint(8, 30, {
    tx: 2,
    ty: 26,
    out: '#1e2a12',
    draw: a => {
      for (const [x, h, c] of [
        [0, 22, '#4a7a2a'],
        [2.4, 18, '#5a8a32'],
        [4.6, 24, '#4a7a2a'],
      ]) {
        a.L(
          [
            [x, 2],
            [x + 0.4, -h],
          ],
          0.6,
          c
        );
        a.E(x + 0.4, -h + 1.5, 0.7, 2.2, '#6a4224');
      }
      a.B(
        [
          [0, 0],
          [-1.4, -7],
          [-2, -12],
        ],
        0.5,
        '#5a9a3a'
      );
      a.B(
        [
          [4, 0],
          [5.6, -6],
          [6, -10],
        ],
        0.5,
        '#5a9a3a'
      );
    },
  });
  return FHD.reeds;
}
function fishChestSpr() {
  if (FHD.chest) return FHD.chest;
  FHD.chest = hdPaint(13, 10, {
    tx: 6.5,
    ty: 9,
    out: '#1a1008',
    draw: a => {
      a.R(-5.5, -6, 11, 6.5, '#7a4a22');
      a.R(-5.5, -6, 11, 1.2, '#9a6230');
      a.P(
        [
          [-5.5, -6],
          [-4.5, -8.4],
          [4.5, -8.4],
          [5.5, -6],
        ],
        '#8a5a2a'
      );
      a.R(-5.5, -4.2, 11, 0.9, '#c8902a');
      a.R(-0.8, -4.8, 1.6, 2.4, '#ffd34a');
      a.R(-0.3, -3.8, 0.6, 0.8, '#3a2410');
      for (const x of [-5.5, 4.6]) a.R(x, -8, 0.9, 8.4, '#c8902a');
      a.E(-3, 1.2, 1.4, 0.5, '#3e6a2e');
    },
  });
  return FHD.chest;
}
function fishCloud(i, c1, c2) {
  const k = 'cl' + i + c1;
  if (FHD[k]) return FHD[k];
  const sh = [
    [
      [0, 0, 9, 3.4],
      [7, -2, 7, 3.4],
      [-6, 0, 5, 2.6],
      [13, 0.6, 5, 2.4],
    ],
    [
      [0, 0, 7, 2.8],
      [6, -1.6, 5, 2.8],
      [-5, 0.4, 4, 2.2],
    ],
    [
      [0, 0, 11, 3.2],
      [9, -2.2, 8, 3.6],
      [-8, 0, 6, 2.6],
      [16, 0.6, 6, 2.4],
      [3, -3.6, 5, 2.6],
    ],
  ][i % 3];
  FHD[k] = hdPaint(42, 14, {
    tx: 12,
    ty: 8,
    draw: a => {
      for (const [x, y, rx, ry] of sh) a.E(x, y + 0.8, rx, ry, c2);
      for (const [x, y, rx, ry] of sh) a.E(x, y, rx * 0.96, ry * 0.86, c1);
      for (const [x, y, rx, ry] of sh)
        a.E(x - rx * 0.2, y - ry * 0.35, rx * 0.45, ry * 0.35, hdMix(c1, '#ffffff', 0.45));
    },
  });
  return FHD[k];
}

// #endregion
// #region the scene, drawn every frame on top of the cached backdrop
/* ---- the scene, drawn every frame on top of the cached backdrop ---- */
const FFONT = px => `${px / 3}px Silkscreen, "Courier New", monospace`;
function fishText(c, txt, x, y, px, col, align) {
  c.font = FFONT(px);
  c.textAlign = align || 'left';
  c.textBaseline = 'alphabetic';
  c.lineJoin = 'round';
  c.lineWidth = 1;
  c.strokeStyle = '#120c16';
  c.strokeText(txt, x, y);
  c.fillStyle = col;
  c.fillText(txt, x, y);
  c.textAlign = 'left';
}
function fishRender(dt) {
  const F = S.fishing;
  if (!F) return;
  const c = ctx,
    PD = !!(F.school && F.school.pond),
    n = isNight(),
    t = wxType(),
    sky = fishSky(),
    T = S.t;
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(hrEnsure(fishBG(PD, sky)), 0, 0, W, H);
  /* sun, clouds */
  if (!n && t === 'clear') {
    for (const [r, a] of [
      [10, 0.08],
      [7, 0.12],
      [5.2, 0.2],
    ]) {
      c.fillStyle = `rgba(255,244,190,${a})`;
      c.beginPath();
      c.arc(168, 11, r, 0, 7);
      c.fill();
    }
    c.fillStyle = '#ffe88a';
    c.beginPath();
    c.arc(168, 11, 4.2, 0, 7);
    c.fill();
    c.fillStyle = '#fff8d8';
    c.beginPath();
    c.arc(167, 10, 3, 0, 7);
    c.fill();
  }
  {
    const cc =
        t === 'clear' ? ['#ffffff', '#c8d8ec'] : t === 'cloudy' ? ['#e2e6f0', '#a8aec4'] : ['#7a7e92', '#4e5266'],
      N = t === 'clear' ? 3 : t === 'cloudy' ? 5 : 6,
      sp = t === 'storm' ? 10 : t === 'clear' ? 2.4 : 4;
    for (let k = 0; k < N; k++) {
      const x = ((k * 83 + T * sp) % 340) - 50,
        y = 5 + (k % 3) * 5;
      c.drawImage(hrEnsure(fishCloud(k, cc[0], cc[1])), x - 12, y - 8, 42, 14);
    }
  }
  /* light shafts */ c.fillStyle = `rgba(220,248,255,${PD ? 0.05 : 0.075})`;
  for (let k = 0; k < 5; k++) {
    const x = ((k * 61 + T * 6) % 300) - 20;
    c.beginPath();
    c.moveTo(x, FSURF);
    c.lineTo(x + 14, FSURF);
    c.lineTo(x + 44, H);
    c.lineTo(x + 20, H);
    c.closePath();
    c.fill();
  }
  /* swaying weed */
  for (const [x, h] of [
    [18, 22],
    [40, 14],
    [96, 26],
    [150, 18],
    [176, 12],
    [240, 20],
    [122, 10],
    [60, 16],
  ]) {
    const seg = 8,
      pts = [];
    for (let k = 0; k <= seg; k++) {
      const u = k / seg;
      pts.push([x + Math.sin(T * 1.5 + u * 3 + x) * 3 * u, FBOT + 1 - h * u]);
    }
    if (PD) {
      for (const o of [-1.2, 0, 1.2]) {
        c.strokeStyle = o ? '#3e7a32' : '#4e9a3e';
        c.lineWidth = 0.55;
        c.beginPath();
        c.moveTo(x + o, FBOT + 1);
        for (const [px, py] of pts) c.lineTo(px + o * (1 - ((FBOT - py) / h) * 0.6), py + Math.abs(o) * 2);
        c.stroke();
      }
    } else {
      c.strokeStyle = '#1e6a3a';
      c.lineWidth = 1.1;
      c.beginPath();
      pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.stroke();
      c.strokeStyle = '#2e8a4a';
      c.lineWidth = 0.45;
      c.beginPath();
      pts.forEach(([px, py], i) => (i ? c.lineTo(px - 0.3, py) : c.moveTo(px - 0.3, py)));
      c.stroke();
      for (let k = 1; k < seg; k++) {
        const [px, py] = pts[k],
          sd = k % 2 ? 1 : -1;
        c.fillStyle = k % 2 ? '#3aa85a' : '#2e9a4e';
        c.beginPath();
        c.ellipse(px + sd * 2, py, 2.2, 0.9, sd * 0.5, 0, 7);
        c.fill();
        c.fillStyle = '#6ad08a';
        c.fillRect(px + sd * 1.6 - 0.3, py - 0.5, 0.6, 0.34);
      }
    }
  }
  /* bubbles */ for (const b of F.bub) {
    const bx = b.x + Math.sin(b.y * 0.2) * 2;
    c.fillStyle = 'rgba(220,246,255,.35)';
    c.beginPath();
    c.arc(bx, b.y, 0.8, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.fillRect(bx - 0.45, b.y - 0.45, 0.34, 0.34);
  }
  /* sunken chest */ if (F.chest && !F.chest.got) {
    c.drawImage(hrEnsure(fishChestSpr()), F.chest.x - 6.5, FBOT - 9 + 1, 13, 10);
    if (Math.floor(T * 3) % 3 === 0) {
      c.fillStyle = '#fff3c4';
      c.fillRect(F.chest.x + 3, FBOT - 9, 0.34, 1.4);
      c.fillRect(F.chest.x + 2.5, FBOT - 8.5, 1.4, 0.34);
    }
  }
  /* fish */
  for (const f of F.fish) {
    if (f === F.hooked) continue;
    fishDraw(c, f, f.x, f.y, f.dir, f.len);
    if (f.state === 'bite') fishText(c, '!', f.x, f.y - f.len * 0.4 - 2, 24, '#ffd34a', 'center');
  }
  /* the surface: a moving wave line with a foam lip, and a brighter skin just under it */
  {
    c.fillStyle = PD ? 'rgba(200,236,220,.16)' : 'rgba(220,244,255,.18)';
    c.fillRect(0, FSURF, W, 2.4);
    const amp = PD ? 0.6 : 1,
      sp = PD ? 1.5 : 3;
    c.strokeStyle = PD ? '#d8f0e0' : '#f0faff';
    c.lineWidth = 0.5;
    c.beginPath();
    for (let x = 0; x <= W; x += 1) {
      const y = FSURF + Math.sin(T * sp + x * 0.15) * amp;
      x ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
    c.fillStyle = '#ffffff';
    for (let x = 3; x < W; x += PD ? 17 : 11) {
      const y = FSURF + Math.sin(T * sp + x * 0.15) * amp;
      if (Math.sin(T * 2 + x) > 0.2) c.fillRect(x, y - 0.4, 1.4, 0.34);
    }
  }
  if (PD) {
    for (const [x, fl] of [
      [22, 0],
      [70, 1],
      [118, 0],
      [160, 1],
    ]) {
      const b = Math.sin(T * 1.2 + x) * 0.6;
      c.drawImage(hrEnsure(fishPad(fl)), x + 4.5 - 6, FSURF + b - 4, 12, 6);
    }
    for (const x of [6, 186]) c.drawImage(hrEnsure(fishReeds()), x - 2, FSURF + 4 - 26, 8, 30);
    c.drawImage(hrEnsure(fishDock()), 196, FSURF - 18, 62, FBOT - FSURF + 18);
  } else {
    c.drawImage(hrEnsure(fishBoat()), 196, 0, 62, FSURF + 12);
    c.fillStyle = 'rgba(30,90,160,.35)';
    c.fillRect(200, FSURF + 1.5, 56, 7);
  }
  /* Vesh, the rod and the line */
  drawSprite(c, heroSpr(thief()), 214, FSURF - 6, {});
  {
    const hx = 211,
      hy = FSURF - 14;
    c.lineCap = 'round';
    c.strokeStyle = '#4a2e16';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(hx + 1.6, hy + 2);
    c.lineTo(hx, hy);
    c.stroke();
    c.strokeStyle = '#8a5a2a';
    c.lineWidth = 0.55;
    c.beginPath();
    c.moveTo(hx, hy);
    c.lineTo(FTIP.x + (hx - FTIP.x) * 0.45, FTIP.y + (hy - FTIP.y) * 0.45);
    c.stroke();
    c.strokeStyle = '#a87a44';
    c.lineWidth = 0.35;
    c.beginPath();
    c.moveTo(FTIP.x + (hx - FTIP.x) * 0.45, FTIP.y + (hy - FTIP.y) * 0.45);
    c.lineTo(FTIP.x, FTIP.y);
    c.stroke();
    c.fillStyle = '#c8c8d4';
    c.beginPath();
    c.arc(hx - 0.6, hy + 1.2, 0.8, 0, 7);
    c.fill();
    c.fillStyle = '#6a6a7a';
    c.fillRect(hx - 0.9, hy + 0.9, 0.6, 0.6);
    c.fillStyle = '#d8b878';
    c.fillRect(hx + 0.4, hy + 0.6, 1.2, 0.6);
  }
  if (F.state !== 'aim' || F.landing) {
    const lx = F.state === 'aim' ? FTIP.x : F.lx,
      ly = F.state === 'aim' ? FTIP.y + 6 : F.ly;
    c.strokeStyle = F.tension > 70 ? '#ff8a8a' : 'rgba(244,244,250,.9)';
    c.lineWidth = 0.38;
    c.beginPath();
    c.moveTo(FTIP.x, FTIP.y);
    const sag = F.state === 'fight' ? Math.max(0, 10 - F.tension / 8) : 8;
    c.quadraticCurveTo((FTIP.x + lx) / 2, Math.max(FTIP.y, (FTIP.y + ly) / 2 + sag), lx, ly);
    c.stroke();
    if (F.state === 'treasure') c.drawImage(hrEnsure(fishChestSpr()), lx - 6.5, ly - 1, 13, 10);
    else if (F.state !== 'fight') {
      c.fillStyle = '#1a1016';
      c.beginPath();
      c.arc(lx, ly, 1.75, 0, 7);
      c.fill();
      c.fillStyle = '#e84040';
      c.beginPath();
      c.arc(lx, ly, 1.4, 0, 7);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(lx, ly, 1.4, Math.PI, 0);
      c.fill();
      c.fillRect(lx - 1.4, ly - 0.17, 2.8, 0.34);
      c.fillStyle = '#ffffff';
      c.fillRect(lx - 0.9, ly - 1, 0.5, 0.4);
    }
  }
  if (F.hooked) {
    const f = F.hooked;
    fishDraw(c, f, f.x, f.y, f.dir, f.len, true);
    if (f.pull && Math.floor(T * 10) % 2) fishText(c, '!', f.x, f.y - f.len * 0.4 - 2, 24, '#ff5a5a', 'center');
  }
  /* weather */
  if ((t === 'rain' || t === 'storm') && season() === 'Winter') {
    const bl = t === 'storm',
      N = bl ? 110 : 65;
    for (let k = 0; k < N; k++) {
      const sp = 12 + (k % 5) * 5 * (bl ? 1.8 : 1),
        x =
          ((((k * 37 + T * (bl ? 30 : 6) * (1 + (k % 3)) + Math.sin(T * 1.3 + k) * 6) % (W + 8)) + W + 8) % (W + 8)) -
          4,
        y = (k * 23 + T * sp) % (FSURF + 4),
        s = k % 3 ? 0.67 : 1.1;
      c.fillStyle = 'rgba(255,255,255,.92)';
      c.fillRect(x, y, s, s);
    }
    c.fillStyle = 'rgba(235,245,255,.55)';
    for (let k = 0; k < 8; k++) {
      const ph = (T * 1.5 + k * 0.37) % 1,
        x = (k * 41 + Math.floor(T * 1.5 + k * 0.37) * 67) % W;
      if (ph < 0.5) {
        const r = 1 + ph * 4;
        c.fillRect(x - r, FSURF + 1, 0.6, 0.34);
        c.fillRect(x + r, FSURF + 1, 0.6, 0.34);
      }
    }
    c.fillStyle = 'rgba(200,220,255,.12)';
    c.fillRect(0, 0, W, H);
  } else if (t === 'rain' || t === 'storm') {
    c.strokeStyle = 'rgba(180,210,255,.6)';
    c.lineWidth = 0.34;
    c.beginPath();
    for (let k = 0; k < 70; k++) {
      const x = (k * 37 + T * 60 * ((k % 3) + 2)) % W,
        y = (k * 23 + T * 220) % FSURF;
      c.moveTo(x, y);
      c.lineTo(x - 0.8, y + 3.4);
    }
    c.stroke();
    c.strokeStyle = 'rgba(225,240,255,.55)';
    c.lineWidth = 0.3;
    for (let k = 0; k < 12; k++) {
      const ph = (T * 3 + k * 0.29) % 1,
        x = (k * 29 + Math.floor(T * 3 + k * 0.29) * 41) % W;
      c.beginPath();
      c.ellipse(x, FSURF + 0.6, 0.6 + ph * 3, 0.3 + ph * 0.8, 0, 0, 7);
      c.stroke();
    }
    c.fillStyle = 'rgba(0,10,30,.18)';
    c.fillRect(0, FSURF, W, H - FSURF);
  }
  if (t === 'storm' && T % 5 < 0.12) {
    c.fillStyle = 'rgba(255,255,240,.45)';
    c.fillRect(0, 0, W, H);
  }
  /* night: a blue hush, stars, and the moon in its phase */
  if (n) {
    c.fillStyle = 'rgba(8,12,40,.38)';
    c.fillRect(0, 0, W, H);
    if (t === 'clear') {
      for (let k = 0; k < 22; k++) {
        const tw = (k + Math.floor(T * 1.5)) % 5;
        if (!tw) continue;
        const x = (k * 53) % W,
          y = ((k * 7) % (FSURF - 8)) + 2;
        c.fillStyle = tw === 1 ? '#c8d8ff' : '#ffffff';
        c.fillRect(x, y, 0.5, 0.5);
        if (k % 4 === 0) {
          c.fillRect(x - 0.5, y + 0.17, 1.5, 0.17);
          c.fillRect(x + 0.17, y - 0.5, 0.17, 1.5);
        }
      }
    }
    if (t !== 'storm' && t !== 'rain') {
      const p = (moonIx() + 0.5) / 15,
        r = 6,
        cx = 214,
        cy = 12,
        bl = bloodTonight();
      c.fillStyle = bl ? 'rgba(232,64,58,.14)' : 'rgba(240,236,208,.12)';
      c.beginPath();
      c.arc(cx, cy, r + 3, 0, 7);
      c.fill();
      for (let y = -r; y < r; y += 1 / 3)
        for (let x = -r; x < r; x += 1 / 3) {
          const X = x + 1 / 6,
            Y = y + 1 / 6;
          if (X * X + Y * Y > r * r) continue;
          const hw = Math.sqrt(Math.max(0, r * r - Y * Y)),
            cc = Math.cos(p * 6.283) * hw,
            lit = p < 0.5 ? X > cc : X < -cc;
          if (!lit) continue;
          const crater =
            (X + 2) * (X + 2) + (Y - 1) * (Y - 1) < 2.2 ||
            (X - 2.2) * (X - 2.2) + (Y + 2) * (Y + 2) < 1.2 ||
            (X - 0.5) * (X - 0.5) + (Y + 3.4) * (Y + 3.4) < 0.7;
          c.fillStyle = bl ? (crater ? '#b02a2a' : '#e8403a') : crater ? '#d0caa8' : '#f4f0d8';
          c.fillRect(cx + x, cy + y, 1 / 3, 1 / 3);
        }
    }
  }
  if (fishBoost() && F.state === 'aim' && Math.floor(T * 2) % 2) {
    c.fillStyle = 'rgba(255,255,255,.7)';
    for (const f of F.fish) {
      c.fillRect(f.x - 1, FSURF + 0.6, 2, 0.34);
      c.fillRect(f.x - 0.34, FSURF + 0.3, 0.67, 0.34);
    }
  }
  /* the line gauge and the catch card */
  if (F.state === 'fight' || F.state === 'treasure') {
    const tn = F.tension,
      x0 = 5,
      y0 = H - 19;
    c.fillStyle = 'rgba(18,13,22,.92)';
    c.fillRect(x0, y0, 108, 15);
    c.strokeStyle = '#c8904a';
    c.lineWidth = 0.67;
    c.strokeRect(x0 + 0.33, y0 + 0.33, 107.3, 14.3);
    c.strokeStyle = '#5a3e22';
    c.lineWidth = 0.34;
    c.strokeRect(x0 + 1.3, y0 + 1.3, 105.4, 12.4);
    fishText(c, 'LINE', x0 + 4, y0 + 10, 16, '#e8dcc0');
    const bx = x0 + 28,
      by = y0 + 4.5,
      bw = 74,
      bh = 6;
    c.fillStyle = '#2a2430';
    c.fillRect(bx, by, bw, bh);
    const col = tn > 75 ? (Math.floor(T * 8) % 2 ? '#ff4a4a' : '#ff8a6a') : tn > 45 ? '#ffd34a' : '#5ad06a';
    c.fillStyle = col;
    c.fillRect(bx, by, (bw * tn) / 100, bh);
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.fillRect(bx, by, (bw * tn) / 100, 1);
    c.fillStyle = 'rgba(0,0,0,.45)';
    for (const q of [0.45, 0.75]) c.fillRect(bx + bw * q, by, 0.34, bh);
    c.strokeStyle = '#e8dcc0';
    c.lineWidth = 0.34;
    c.strokeRect(bx, by, bw, bh);
    if (F.hooked && F.hooked.pull && Math.floor(T * 6) % 2) fishText(c, 'THRASHING!', x0 + 112, y0 + 10, 16, '#ff8a8a');
  }
  if (F.landing && F.landing.fish) {
    const f = F.landing.fish,
      Lb = Math.min(80, f.len * 2.2),
      y0 = FSURF + 8;
    c.fillStyle = 'rgba(14,10,20,.78)';
    c.fillRect(0, y0, W, 74);
    c.fillStyle = '#c8904a';
    c.fillRect(0, y0, W, 0.67);
    c.fillRect(0, y0 + 74 - 0.67, W, 0.67);
    c.fillStyle = 'rgba(255,240,200,.06)';
    c.beginPath();
    c.ellipse(W / 2 - 10, y0 + 34, Lb * 0.62, 18, 0, 0, 7);
    c.fill();
    fishDraw(c, f, W / 2 - 10, y0 + 34, 1, Lb);
    fishText(c, ((f.sp && f.sp.name) || '').toUpperCase(), W / 2, y0 + 10, 16, '#e8dcc0', 'center');
    const tag = F.landing.first ? 'NEW!' : F.landing.rec ? 'RECORD!' : '';
    fishText(c, `${f.size} cm`, W / 2 - (tag ? 14 : 0), y0 + 69, 24, '#ffd34a', 'center');
    if (tag) fishText(c, tag, W / 2 + 22, y0 + 69, 24, F.landing.first ? '#9df29a' : '#ff9a6a', 'center');
  }
  c.restore();
}
// #endregion
