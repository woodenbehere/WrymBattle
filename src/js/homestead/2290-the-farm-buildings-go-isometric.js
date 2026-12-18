/* ================= v3.197: the farm buildings go isometric — big rooms scroll with you, like the airship deck ================= */
const BIG_S = 0.8;
function bigView(R) {
  const s = BIG_S,
    t = R.W + R.D,
    cw = Math.ceil(t * ISO_A * s + 24),
    ch = Math.ceil(t * ISO_B * s + R.RH * ISO_C * s + 0.75 * ISO_C * s + 26);
  return { W: R.W, D: R.D, RH: R.RH, s, x0: R.D * ISO_A * s + 12, y0: R.RH * ISO_C * s + 14, cw, ch };
}
// #region the kit, but each piece is painted only over the patch of screen it covers
/* the kit, but each piece is painted only over the patch of screen it covers */
function bigKit(v) {
  const K = isoKit(v),
    pieces = [];
  K.pieces = pieces;
  K.piece = (z, box, draw) => {
    const [x0, z0, x1, z1, yt] = box,
      pts = [
        [x0, 0, z0],
        [x1, 0, z0],
        [x0, 0, z1],
        [x1, 0, z1],
        [x0, yt, z0],
        [x1, yt, z0],
        [x0, yt, z1],
        [x1, yt, z1],
      ].map(p => K.P(...p));
    const bx = Math.floor(Math.min(...pts.map(p => p[0]))) - 6,
      by = Math.floor(Math.min(...pts.map(p => p[1]))) - 8,
      bw = Math.ceil(Math.max(...pts.map(p => p[0]))) + 6 - bx,
      bh = Math.ceil(Math.max(...pts.map(p => p[1]))) + 6 - by;
    const cv = hdPaint(bw, bh, { tx: -bx, ty: -by, draw }),
      g = cv.getContext('2d'),
      d = g.getImageData(0, 0, cv.width, cv.height).data,
      Wd = cv.width;
    let a0 = 1e9,
      b0 = 1e9,
      a1 = -1,
      b1 = -1;
    for (let i = 3, p = 0; i < d.length; i += 4, p++)
      if (d[i]) {
        const x = p % Wd,
          y = (p / Wd) | 0;
        if (x < a0) a0 = x;
        if (x > a1) a1 = x;
        if (y < b0) b0 = y;
        if (y > b1) b1 = y;
      }
    if (a1 < 0) return;
    const o = document.createElement('canvas');
    o.width = a1 - a0 + 1;
    o.height = b1 - b0 + 1;
    o.getContext('2d').drawImage(cv, -a0, -b0);
    pieces.push({ z, cv: hrKeep(o), x: bx + a0 / 3, y: by + b0 / 3, w: o.width / 3, h: o.height / 3 });
  };
  return K;
}
const BIG_ST = {
  coop: {
    wall: '#8a5a2a',
    wall2: '#946232',
    trim: '#6a4220',
    floor: '#c8a04a',
    rug: '#a8803a',
    rugB: '#e8c870',
    curt: '#c8a04a',
    straw: 1,
  },
  barn: {
    wall: '#9a3a2a',
    wall2: '#a8442e',
    trim: '#6a4220',
    floor: '#c8a04a',
    rug: '#a8803a',
    rugB: '#e8c870',
    curt: '#c8a04a',
    straw: 1,
  },
  rabbitry: {
    wall: '#8a5a2a',
    wall2: '#946232',
    trim: '#6a4220',
    floor: '#c8a04a',
    rug: '#a8803a',
    rugB: '#e8c870',
    curt: '#c8a04a',
    straw: 1,
  },
  aviary: {
    wall: '#3a3a46',
    wall2: '#424250',
    trim: '#2a2a34',
    floor: '#4a4a54',
    rug: '#3e3e48',
    rugB: '#8ab8e8',
    curt: '#3a3a46',
  },
  greenhouse: {
    wall: '#9ac8e0',
    wall2: '#a8d4e8',
    trim: '#5a6a7a',
    floor: '#9a9488',
    rug: '#7a7468',
    rugB: '#c8c0b0',
    curt: '#5a6a7a',
    glass: 1,
  },
};
// #endregion
// #region fixtures
/* fixtures */
const BIG_TILE = {
  'ñ': (K, X, Z, tx, ty) => [
    [X, Z, X + 1, Z + 1, 1.5],
    a => {
      const B = K.box;
      B(a, X + 0.04, X + 0.96, 0, 1.35, Z, Z + 0.8, '#6a4220', '#a8703a');
      K.q(
        a,
        [
          [X + 0.14, 0.3, Z + 0.81],
          [X + 0.86, 0.3, Z + 0.81],
          [X + 0.86, 0.95, Z + 0.81],
          [X + 0.14, 0.95, Z + 0.81],
        ],
        '#3a2410'
      );
      K.q(
        a,
        [
          [X + 0.14, 0.3, Z + 0.81],
          [X + 0.86, 0.3, Z + 0.81],
          [X + 0.86, 0.5, Z + 0.81],
          [X + 0.14, 0.5, Z + 0.81],
        ],
        '#e8c870'
      );
      B(a, X + 0.04, X + 0.96, 0.22, 0.3, Z + 0.6, Z + 0.9, '#8a5a2a', '#a8703a');
      const F = S.flags.farm;
      if (F && F.animals.chicken > 0 && (tx + ty) % 3 !== 0) {
        const [ex, ey] = K.P(X + 0.4, 0.5, Z + 0.78);
        a.E(ex, ey, 1.3, 1.6, '#f8f4e8');
        if (tx % 2 === 0) {
          const [fx, fy] = K.P(X + 0.62, 0.5, Z + 0.78);
          a.E(fx, fy, 1.3, 1.6, '#e8d8b8');
        }
      }
    },
  ],
  'ć': (K, X, Z, tx, ty, nb) => {
    if (nb(-1, 0) === 'ć') return null;
    let w = 1;
    while (nb(w, 0) === 'ć') w++;
    return [
      [X, Z, X + w, Z + 1, 3.7],
      a => {
        const B = K.box;
        B(a, X, X + w, 0, 3.6, Z, Z + 0.3, '#6a4220', '#8a5a2a');
        for (let u = 0.1; u < w; u += 0.5)
          K.q(
            a,
            [
              [X + u, 0, Z + 0.31],
              [X + u + 0.04, 0, Z + 0.31],
              [X + u + 0.04, 3.6, Z + 0.31],
              [X + u, 3.6, Z + 0.31],
            ],
            '#5a3418'
          );
        const m = X + w / 2;
        B(a, m - 0.6, m + 0.6, 1.4, 2.3, Z + 0.3, Z + 0.36, '#3a2418', '#5a3a1e');
        B(a, m - 0.52, m + 0.52, 1.48, 2.22, Z + 0.36, Z + 0.37, '#f0e8d0');
        B(a, m - 0.3, m + 0.3, 1.7, 2.0, Z + 0.37, Z + 0.38, '#ffd34a');
      },
    ];
  },
  'Ñ': (K, X, Z) => [
    [X, Z, X + 1, Z + 1, 1],
    a => {
      const B = K.box;
      for (const x of [0.12, 0.8]) B(a, X + x, X + x + 0.08, 0, 0.75, Z + 0.45, Z + 0.55, '#5a3a1e', '#8a5a2a');
      B(a, X + 0.05, X + 0.95, 0.68, 0.76, Z + 0.44, Z + 0.56, '#6a4220', '#a8703a');
    },
  ],
  'ŵ': (K, X, Z) => [
    [X, Z, X + 1, Z + 1, 0.8],
    a => {
      const B = K.box;
      if (IM.id === 'rabbitry') {
        B(a, X + 0.1, X + 0.9, 0, 0.42, Z + 0.25, Z + 0.75, '#5a3a1e', '#8a5a2a');
        for (const x of [0.3, 0.5, 0.7]) {
          B(a, X + x - 0.04, X + x + 0.04, 0.42, 0.5, Z + 0.4, Z + 0.6, '#f08a2a', '#f8a84a');
          B(a, X + x - 0.03, X + x + 0.03, 0.5, 0.62, Z + 0.45, Z + 0.55, '#4aa83a');
        }
        return;
      }
      B(a, X + 0.06, X + 0.94, 0, 0.48, Z + 0.2, Z + 0.8, '#5a5a6a', '#8a8a9a');
      K.q(
        a,
        [
          [X + 0.12, 0.481, Z + 0.26],
          [X + 0.88, 0.481, Z + 0.26],
          [X + 0.88, 0.481, Z + 0.74],
          [X + 0.12, 0.481, Z + 0.74],
        ],
        '#2a4a8a'
      );
      K.q(
        a,
        [
          [X + 0.2, 0.482, Z + 0.32],
          [X + 0.5, 0.482, Z + 0.32],
          [X + 0.5, 0.482, Z + 0.42],
          [X + 0.2, 0.482, Z + 0.42],
        ],
        '#5a8ac8'
      );
    },
  ],
  'ĥ': (K, X, Z, tx) => [
    [X, Z, X + 1, Z + 1, 2.4],
    a => {
      const B = K.box,
        bale = (y0, o) => {
          B(a, X + 0.03 + o, X + 0.97 + o * 0.3, y0, y0 + 1.05, Z + 0.05, Z + 0.9, '#c8a04a', '#e8c870');
          for (const u of [0.3, 0.7])
            K.q(
              a,
              [
                [X + u + o, y0, Z + 0.91],
                [X + u + 0.05 + o, y0, Z + 0.91],
                [X + u + 0.05 + o, y0 + 1.05, Z + 0.91],
                [X + u + o, y0 + 1.05, Z + 0.91],
              ],
              '#8a6a2a'
            );
        };
      bale(0, 0);
      if (tx % 3 !== 1) bale(1.05, (tx % 2) * 0.03);
    },
  ],
  'ḿ': (K, X, Z) => [
    [X, Z, X + 1, Z + 1, 1.2],
    a => {
      for (const [x, z] of [
        [0.3, 0.35],
        [0.7, 0.55],
      ]) {
        K.cyl(a, X + x, Z + z, 0.17, 0, 0.75, '#8a8a9a', '#c8c8d8');
        K.cyl(a, X + x, Z + z, 0.1, 0.75, 0.9, '#a8a8b8', '#c8c8d8');
        K.cyl(a, X + x, Z + z, 0.12, 0.9, 0.96, '#5a5a6a', '#7a7a8a');
      }
    },
  ],
  'Ŧ': (K, X, Z, tx, ty, nb) => [
    [X, Z, X + 1, Z + 1, 1.3],
    a => {
      const B = K.box,
        up = nb(0, -1) === 'Ŧ',
        dn = nb(0, 1) === 'Ŧ',
        z0 = Z + (up ? 0 : 0.1),
        z1 = Z + (dn ? 1 : 0.9);
      B(a, X + 0.44, X + 0.56, 0, 1.15, Z + 0.44, Z + 0.56, '#5a3a1e', '#8a5a2a');
      for (const y of [0.45, 0.95]) B(a, X + 0.46, X + 0.54, y, y + 0.1, z0, z1, '#6a4220', '#a8703a');
    },
  ],
  'ħ': (K, X, Z, tx) => [
    [X, Z, X + 1, Z + 1, 1.7],
    a => {
      const B = K.box;
      B(a, X + 0.03, X + 0.97, 0, 1.4, Z, Z + 0.85, '#6a4220', '#8a5a2a');
      K.q(
        a,
        [
          [X + 0.1, 0.3, Z + 0.86],
          [X + 0.9, 0.3, Z + 0.86],
          [X + 0.9, 1.25, Z + 0.86],
          [X + 0.1, 1.25, Z + 0.86],
        ],
        '#2a1a10'
      );
      K.q(
        a,
        [
          [X + 0.1, 0.3, Z + 0.86],
          [X + 0.9, 0.3, Z + 0.86],
          [X + 0.9, 0.5, Z + 0.86],
          [X + 0.1, 0.5, Z + 0.86],
        ],
        '#e8c870'
      );
      if (tx % 3 === 0) {
        const [rx, ry] = K.P(X + 0.5, 0.68, Z + 0.8);
        a.E(rx, ry, 2.4, 1.8, '#f0ece8');
        a.E(rx - 1.4, ry - 2.2, 0.6, 1.4, '#f0ece8');
        a.E(rx + 0.6, ry - 2.4, 0.6, 1.4, '#f0ece8');
      }
      for (let u = 0.1; u <= 0.91; u += 0.16)
        a.L([K.P(X + u, 0.3, Z + 0.87), K.P(X + u, 1.25, Z + 0.87)], 0.3, '#9a9aa8');
      for (const y of [0.62, 0.95]) a.L([K.P(X + 0.1, y, Z + 0.87), K.P(X + 0.9, y, Z + 0.87)], 0.3, '#9a9aa8');
      B(a, X, X + 1, 1.4, 1.5, Z - 0.02, Z + 0.92, '#5a3418', '#a8703a');
    },
  ],
  'ǂ': (K, X, Z) => {
    const bars = (a, front) => {
      const c = '#9a9aa8',
        P = K.P;
      if (!front) {
        for (let u = 0; u <= 1.001; u += 0.2) {
          a.L([P(X + u, 0, Z), P(X + u, 2.1, Z)], 0.35, c);
          a.L([P(X, 0, Z + u), P(X, 2.1, Z + u)], 0.35, c);
        }
      } else {
        for (let u = 0; u <= 1.001; u += 0.2) {
          a.L([P(X + u, 0, Z + 1), P(X + u, 2.1, Z + 1)], 0.35, c);
          a.L([P(X + 1, 0, Z + u), P(X + 1, 2.1, Z + u)], 0.35, c);
        }
        for (const y of [0, 2.1]) {
          a.L([P(X, y, Z + 1), P(X + 1, y, Z + 1), P(X + 1, y, Z)], 0.6, '#c8c8d8');
        }
      }
    };
    return [
      [X, Z, X + 1, Z + 1, 2.3],
      a => {
        K.q(
          a,
          [
            [X, 0, Z],
            [X + 1, 0, Z],
            [X + 1, 0, Z + 1],
            [X, 0, Z + 1],
          ],
          '#e8c870'
        );
        bars(a, false);
        K.box(a, X + 0.15, X + 0.85, 0.75, 0.8, Z + 0.45, Z + 0.55, '#5a3a1e', '#8a5a2a');
        for (const y of [0, 2.1]) a.L([K.P(X, y, Z + 1), K.P(X, y, Z), K.P(X + 1, y, Z)], 0.6, '#c8c8d8');
      },
      [X, Z, X + 1, Z + 1, 2.3],
      a => bars(a, true),
    ];
  },
  '7': (K, X, Z) => [
    [X, Z, X + 1, Z + 1, 1.6],
    a => {
      K.cyl(a, X + 0.5, Z + 0.5, 0.42, 0, 0.7, '#6a6a7a', '#8a8a9a');
      K.disc(a, X + 0.5, 0.71, Z + 0.5, 0.3, '#2a4a8a');
      for (const x of [0.12, 0.82]) K.box(a, X + x, X + x + 0.08, 0.7, 1.4, Z + 0.46, Z + 0.54, '#5a3a1e', '#8a5a2a');
      K.box(a, X + 0.05, X + 0.95, 1.4, 1.5, Z + 0.35, Z + 0.65, '#8a5a2a', '#a8703a');
    },
  ],
};
function bigPaint(R) {
  const v = bigView(R),
    K = bigKit(v),
    S0 = R.st,
    sh = pShade,
    G = CASTLE,
    { P, q, wz, wx } = K;
  const shell = hdPaint(v.cw, v.ch, {
    draw: a => {
      a.R(0, 0, v.cw, v.ch, '#28324a');
      isoShell(a, K, v, S0, {});
      if (S0.straw) {
        for (let i = 0; i < R.W * R.D * 3; i++) {
          const x = (((i * 73) % 997) / 997) * R.W,
            z = (((i * 131) % 991) / 991) * R.D,
            an = (i % 7) * 0.45;
          a.L([P(x, 0, z), P(x + Math.cos(an) * 0.3, 0, z + Math.sin(an) * 0.3)], 0.45, i % 2 ? '#e8c870' : '#a8803a');
        }
      }
      if (S0.glass) {
        for (let x = 0; x < R.W; x += 2) {
          wz(a, x + 0.08, x + 1.92, 1.3, 3.3, '#bfe0f8');
          wz(a, x + 0.08, x + 1.92, 2.4, 3.3, '#d8eefc');
          wz(a, x + 0.98, x + 1.02, 1.3, 3.3, sh(S0.trim, 0.1));
        }
        for (let z = 0; z < R.D; z += 2) {
          wx(a, z + 0.08, z + 1.92, 1.3, 3.3, '#a8d0f0');
          wx(a, z + 0.08, z + 1.92, 2.4, 3.3, '#c8e4f8');
          wx(a, z + 0.98, z + 1.02, 1.3, 3.3, sh(S0.trim, 0.0));
        }
      }
      if (R.stoneTiles)
        for (let z = 0; z < R.D; z++)
          for (let x = 0; x < R.W; x++)
            if ((x + z) % 2)
              q(
                a,
                [
                  [x, 0, z],
                  [x + 1, 0, z],
                  [x + 1, 0, z + 1],
                  [x, 0, z + 1],
                ],
                sh(S0.floor, -0.05)
              );
      /* plank aisles and the aviary's flagstones */
      for (let z = 0; z < R.D; z++)
        for (let x = 0; x < R.W; x++) {
          const ch = G[R.z + z] && G[R.z + z][R.x + x];
          if (ch === 'ð') {
            q(
              a,
              [
                [x, 0, z],
                [x + 1, 0, z],
                [x + 1, 0, z + 1],
                [x, 0, z + 1],
              ],
              '#8a5a2a'
            );
            for (let k = 0.25; k < 1; k += 0.25) a.L([P(x + k, 0, z), P(x + k, 0, z + 1)], 0.4, '#6a4220');
          }
          if (ch === 'ʙ' && (x + z) % 2)
            q(
              a,
              [
                [x, 0, z],
                [x + 1, 0, z],
                [x + 1, 0, z + 1],
                [x, 0, z + 1],
              ],
              '#3e3e48'
            );
        }
      for (const [u0, u1] of R.front || []) {
        q(
          a,
          [
            [u0 + 0.1, 0, R.D - 0.65],
            [u1 - 0.1, 0, R.D - 0.65],
            [u1 - 0.1, 0, R.D - 0.04],
            [u0 + 0.1, 0, R.D - 0.04],
          ],
          '#5a3a1e'
        );
        q(
          a,
          [
            [u0 + 0.22, 0, R.D - 0.55],
            [u1 - 0.22, 0, R.D - 0.55],
            [u1 - 0.22, 0, R.D - 0.14],
            [u0 + 0.22, 0, R.D - 0.14],
          ],
          '#8a6a3a'
        );
      }
    },
  });
  for (let z = 0; z < R.D; z++)
    for (let x = 0; x < R.W; x++) {
      const tx = R.x + x,
        ty = R.z + z,
        ch = G[ty] && G[ty][tx],
        fn = BIG_TILE[ch];
      if (!fn) continue;
      const nb = (dx, dz) => (G[ty + dz] || [])[tx + dx],
        r = fn(K, x, z, tx, ty, nb);
      if (!r) continue;
      K.piece(x + z + 0.9, r[0], r[1]);
      if (r[2]) K.piece(x + z + 1.2, r[2], r[3]);
    }
  return { shell, pieces: K.pieces, v, R };
}
let BIGART = null,
  BIGCAM = null;
hook(
  'enterInterior',
  'v3.197: fixtures',
  ei =>
    function () {
      const r = ei.apply(this, arguments);
      BIGART = null;
      BIGCAM = null;
      return r;
    }
);
// #endregion
// #region crops in the greenhouse beds
/* crops in the greenhouse beds */
function bigPlots(c, V, items) {
  if (IM.id !== 'greenhouse') return;
  const F = S.flags.farm,
    R = IM.isoRooms[0],
    P = (X, Y, Z) => isoP(V, X, Y, Z),
    t = S.t;
  const quad = (x0, z0, x1, z1, col) => {
    c.fillStyle = col;
    c.beginPath();
    for (const p of [
      [x0, 0, z0],
      [x1, 0, z0],
      [x1, 0, z1],
      [x0, 0, z1],
    ])
      c.lineTo(...P(...p));
    c.closePath();
    c.fill();
  };
  for (let y = 2; y <= 13; y++)
    for (let x = 2; x <= 25; x++) {
      const X = x - R.x,
        Z = y - R.z,
        p = F && F.plots['g:' + x + ',' + y];
      if (!p) {
        quad(X + 0.04, Z + 0.04, X + 0.96, Z + 0.96, '#48a838');
        continue;
      }
      quad(X + 0.04, Z + 0.04, X + 0.96, Z + 0.96, p.wet ? '#4a3018' : '#6a4a2a');
      for (const k of [0.3, 0.55, 0.8]) quad(X + 0.08, Z + k - 0.04, X + 0.92, Z + k, p.wet ? '#3a2410' : '#5a3a1e');
      if (p.st === 'planted' || p.st === 'ready' || p.st === 'dead') {
        const C = CROPS[p.c] || {},
          pr = p.st === 'ready' ? 1 : p.st === 'dead' ? -1 : Math.min(0.95, (p.g || 0) / (C.days || 1));
        items.push({
          z: X + Z + 1,
          f: () => {
            const [px, py] = P(X + 0.5, 0, Z + 0.5),
              s = V.s,
              sw = Math.sin(t * 1.6 + x * 0.7 + y) * 0.4;
            if (pr < 0) {
              c.strokeStyle = '#7a5a3a';
              c.lineWidth = 1;
              c.beginPath();
              c.moveTo(px, py);
              c.lineTo(px + 1, py - 5 * s);
              c.stroke();
              return;
            }
            if (pr < 0.34) {
              c.fillStyle = '#5ac048';
              c.fillRect(px - 0.5, py - 3 * s, 1, 3 * s);
              c.fillStyle = '#8ae070';
              c.fillRect(px - 2 * s, py - 3.5 * s, 1.5 * s, 1);
              c.fillRect(px + 0.5, py - 3.5 * s, 1.5 * s, 1);
              return;
            }
            const h = (pr < 0.99 ? 7 : 9) * s;
            c.fillStyle = '#3a9a3a';
            c.fillRect(px - 0.5, py - h, 1.2, h);
            c.fillStyle = '#5ac048';
            for (const [dx, dy] of [
              [-3, -0.35],
              [2, -0.5],
              [-2.5, -0.7],
              [2.5, -0.85],
            ]) {
              c.beginPath();
              c.ellipse(px + dx * s + sw, py + dy * h, 2.2 * s, 1.1 * s, dx > 0 ? -0.4 : 0.4, 0, 7);
              c.fill();
            }
            if (pr >= 0.99) {
              c.fillStyle = C.c || '#e8402a';
              c.beginPath();
              c.ellipse(px + sw, py - h, 2.4 * s, 2.2 * s, 0, 0, 7);
              c.fill();
              c.fillStyle = C.c2 || '#ffd34a';
              c.fillRect(px - 1 + sw, py - h - 1, 1.2, 1.2);
              c.fillStyle = C.c || '#e8402a';
              c.beginPath();
              c.ellipse(px - 2.6 * s, py - h * 0.45, 1.5 * s, 1.4 * s, 0, 0, 7);
              c.ellipse(px + 2.6 * s, py - h * 0.55, 1.5 * s, 1.4 * s, 0, 0, 7);
              c.fill();
            }
          },
        });
      }
    }
}
function bigRender() {
  const R = IM.isoRooms[0],
    A = BIGART || (BIGART = bigPaint(R)),
    v = A.v,
    c = ctx,
    t = S.t,
    p = S.cpos,
    w = S.world,
    PX = p.x / CT - R.x,
    PZ = p.y / CT - R.z;
  const [hx, hy] = isoP(v, PX, 1, PZ),
    tx = Math.max(0, Math.min(v.cw - W, hx - W / 2)),
    ty = Math.max(0, Math.min(v.ch - H, hy - H * 0.55));
  if (!BIGCAM) BIGCAM = { x: tx, y: ty };
  BIGCAM.x += (tx - BIGCAM.x) * 0.2;
  BIGCAM.y += (ty - BIGCAM.y) * 0.2;
  const cx = Math.round(BIGCAM.x * 3) / 3,
    cy = Math.round(BIGCAM.y * 3) / 3,
    V = { ...v, x0: v.x0 - cx, y0: v.y0 - cy },
    P = (X, Y, Z) => isoP(V, X, Y, Z);
  c.save();
  c.imageSmoothingEnabled = false;
  c.fillStyle = '#28324a';
  c.fillRect(0, 0, W, H);
  c.drawImage(hrEnsure(A.shell), -cx, -cy, v.cw, v.ch);
  const items = A.pieces.map(pc => ({
    z: pc.z,
    f: () => c.drawImage(hrEnsure(pc.cv), pc.x - cx, pc.y - cy, pc.w, pc.h),
  }));
  bigPlots(c, V, items);
  for (const q of NPCS) {
    if (q.when && !q.when()) continue;
    const spr = q.spr ? NPCSPR[q.spr] : MON[q.mon];
    if (!spr) continue;
    const X = q.x - R.x + 0.5 + (q.ox || 0) / CT,
      Z = q.y - R.z + 0.5 + (q.oy || 0) / CT;
    items.push({
      z: X + Z + 0.05,
      f: () =>
        isoPerson(c, V, spr, X, IM.id === 'aviary' ? 0.8 : 0, Z, {
          flip: q.face > 0,
          eat: !!q.eating,
          mv: !!(q.ox || q.oy),
          rest: !!q.lying,
          seed: q.x * 3 + q.y * 7,
        }),
    });
  }
  const lead = S.flags.solo ? thief() : S.heroes.find(hh => !hh.ko) || S.heroes[0];
  if (!S.resting)
    items.push({
      z: PX + PZ + 0.05,
      f: () => {
        const [px, py] = isoPerson(c, V, heroSpr(lead), PX, 0, PZ, { flip: w.face > 0, pose: heroPoseOf(w) });
        S.pScreen = { x: px, y: py - 8 * V.s };
        S.pRaw = S.pScreen;
        const top = stage.classList.contains('msgTop');
        if (!top && py > H * 0.62) stage.classList.add('msgTop');
        else if (top && py < H * 0.5) stage.classList.remove('msgTop');
      },
    });
  items.sort((a, b) => a.z - b.z).forEach(i => i.f());
  if (IM.id === 'greenhouse') {
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgba(255,250,220,.06)';
    for (let z = 1; z < R.D; z += 4) {
      c.beginPath();
      for (const q of [
        [0, 3.3, z],
        [0, 3.3, z + 1.6],
        [6, 0, z + 4],
        [6, 0, z + 2.4],
      ])
        c.lineTo(...P(...q));
      c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  }
  c.restore();
  S.camOff = { x: 0, y: 0 };
}
for (const [id, o] of [
  ['coop', {}],
  ['barn', {}],
  ['rabbitry', {}],
  ['aviary', {}],
  ['greenhouse', { stoneTiles: 1 }],
]) {
  const M = MAPS[id];
  if (!M) continue;
  M.isoBig = true;
  const ex = [];
  for (let x = 0; x < M.w; x++) {
    /* the exit tiles sit in the front wall */
  }
  M.isoRooms = [Object.assign({ n: M.name, x: 1, z: 1, W: M.w - 2, D: M.h - 2, RH: 3.6, st: BIG_ST[id] }, o)];
}
{
  layer('castleRender', 'isoBig@12521', function (cr) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (IM && IM.isoBig && !S.cut) {
      const R = IM.isoRooms[0];
      if (!R.front) {
        R.front = [];
        let s = -1;
        for (let x = 0; x <= R.W; x++) {
          const e = x < R.W && CASTLE[R.z + R.D] && CASTLE[R.z + R.D][R.x + x] === 'E';
          if (e && s < 0) s = x;
          if (!e && s >= 0) {
            R.front.push([s, x]);
            s = -1;
          }
        }
      }
      bigRender();
      return;
    }
    return cr.apply(this, __A);
  });
}
hook(
  'castleUpdate',
  'v3.197: crops in the greenhouse beds',
  cu =>
    function (dt) {
      if (IM && IM.isoBig && !IM.iso) {
        IM.iso = 'big';
        try {
          return cu.apply(this, arguments);
        } finally {
          IM.iso = undefined;
        }
      }
      return cu.apply(this, arguments);
    }
);
hook(
  'czZoomable',
  'v3.197: crops in the greenhouse beds',
  cz =>
    function () {
      if (S && S.scene === 'castle' && IM && IM.isoBig) return false;
      return cz();
    }
);
{
  const hs = hrScene;
  hrScene = () => hs() || !!(S && S.scene === 'castle' && IM && IM.isoBig);
}
for (const ch of 'ñćŵÑĥḿħǂŦ7') BUMP_EXTRA.add(ch);
// #endregion
