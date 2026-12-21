/* ================= v3.188: the isometric farmhouse — each room is its own diorama; walk through a doorway and the view moves with you ================= */
// #region HOME_ROOMS: see ../data/2190-home-rooms.js
/* HOME_ROOMS: see ../data/2190-home-rooms.js */
function homeView(R) {
  const t = R.W + R.D,
    s = Math.min(1, 236 / (t * ISO_A), 138 / (t * ISO_B + 39.2));
  return {
    W: R.W,
    D: R.D,
    RH: 3.6,
    s,
    x0: 128 - (R.W - R.D) * ISO_B * s,
    y0: (144 - (t * ISO_B + 39.2) * s) / 2 + 32.4 * s,
  };
}
function homeRoomAt(tx, ty, RL) {
  RL = RL || HOME_ROOMS;
  for (const R of RL) if (tx >= R.x && tx < R.x + R.W && ty >= R.z && ty < R.z + R.D) return R;
  for (const R of RL)
    if (tx >= R.x - 1 && tx < R.x + R.W && ty >= R.z - 1 && ty < R.z + R.D && (tx === R.x - 1) !== (ty === R.z - 1))
      return R;
  return null;
}
// #endregion
// #region orientation helper: u runs along the wall, w out from it; 'z' = against the…
/* orientation helper: u runs along the wall, w out from it; 'z' = against the back wall, 'x' = against the left wall */
function isoOr(a, K, X, Z, or) {
  const tr = (u, w) => (or === 'x' ? [X + w, Z + u] : [X + u, Z + w]);
  return {
    B: (u0, u1, y0, y1, w0, w1, c, t) => {
      const [x0, z0] = tr(u0, w0),
        [x1, z1] = tr(u1, w1);
      K.box(a, Math.min(x0, x1), Math.max(x0, x1), y0, y1, Math.min(z0, z1), Math.max(z0, z1), c, t);
    },
    F: (u0, u1, y0, y1, w, c) => {
      const p = (u, y) => {
        const [x, z] = tr(u, w);
        return [x, y, z];
      };
      K.q(a, [p(u0, y0), p(u1, y0), p(u1, y1), p(u0, y1)], c);
    },
    P: (u, y, w) => {
      const [x, z] = tr(u, w);
      return K.P(x, y, z);
    },
    D: (u, y, w, r, c) => {
      const [x, z] = tr(u, w);
      K.disc(a, x, y, z, r, c);
    },
    C: (u, w, r, y0, y1, c, t) => {
      const [x, z] = tr(u, w);
      K.cyl(a, x, z, r, y0, y1, c, t);
    },
  };
}
const leafy = (a, o, u, w, y, n, r, c1, c2) => {
  for (let i = 0; i < n; i++) {
    const an = i * 0.63,
      [px, py] = o.P(u + Math.cos(an) * r, y + (i % 3) * 0.18, w + Math.sin(an) * r);
    a.E(px, py, 3, 1.6, i % 2 ? c1 : c2, an);
  }
};
// #endregion
// #region catalog furniture (and the fixed hearth and magazine stand), each fits one tile
/* ---- catalog furniture (and the fixed hearth and magazine stand), each fits one tile ---- */
const FURN_ISO = {
  table: (a, o) => {
    for (const [u, w] of [
      [0.12, 0.12],
      [0.8, 0.12],
      [0.12, 0.8],
      [0.8, 0.8],
    ])
      o.B(u, u + 0.08, 0, 0.62, w, w + 0.08, '#5a3418');
    o.B(0.05, 0.95, 0.62, 0.72, 0.05, 0.95, '#8a5a2a', '#c8904a');
    o.B(0.4, 0.6, 0.72, 0.73, 0.07, 0.93, '#a8302a', '#c84a3a');
    o.D(0.5, 0.75, 0.5, 0.16, '#e8e0d0');
    o.D(0.47, 0.8, 0.46, 0.05, '#c8302a');
    o.D(0.55, 0.8, 0.52, 0.05, '#e8402a');
  },
  chair: (a, o) => {
    for (const w of [0.2, 0.8]) a.L([o.P(0.12, 0.02, w), o.P(0.88, 0.12, w)], 1, '#5a3418');
    o.B(0.2, 0.8, 0.38, 0.46, 0.2, 0.8, '#7a4a24', '#a8703a');
    o.B(0.22, 0.78, 0.46, 0.56, 0.22, 0.78, '#a8302a', '#c84a3a');
    o.B(0.2, 0.8, 0.46, 1.35, 0.2, 0.3, '#7a4a24', '#a8703a');
    o.B(0.28, 0.72, 0.6, 1.25, 0.3, 0.32, '#a8302a', '#a8302a');
  },
  shelf: (a, o) => {
    o.B(0.05, 0.95, 0, 2.4, 0, 0.42, '#5a3a1e', '#8a5a2a');
    const cols = ['#a8302a', '#2a6ab8', '#3a8a3a', '#e8c048', '#6a2a6a'];
    for (const y of [0.12, 0.9, 1.68]) {
      for (let i = 0, u = 0.12; u < 0.85; u += 0.11, i++)
        o.F(u, u + 0.08, y, y + 0.5 + (i % 2) * 0.1, 0.43, cols[i % 5]);
      o.B(0.05, 0.95, y - 0.06, y, 0, 0.44, '#6a4424', '#a8703a');
    }
    o.B(0.02, 0.98, 2.4, 2.5, 0, 0.46, '#5a3a1e', '#a8703a');
  },
  fern: (a, o) => {
    o.C(0.5, 0.5, 0.2, 0, 0.38, '#a8502a');
    leafy(a, o, 0.5, 0.5, 0.62, 11, 0.24, '#3a9a3a', '#5ac048');
  },
  sunflower: (a, o) => {
    o.C(0.5, 0.5, 0.18, 0, 0.36, '#a8502a');
    o.B(0.48, 0.52, 0.36, 1.05, 0.48, 0.52, '#3a8a3a');
    const [x, y] = o.P(0.5, 1.2, 0.5);
    a.E(x, y, 3, 3, '#ffd34a');
    a.E(x, y, 1.4, 1.4, '#5a3a1e');
    a.E(...o.P(0.38, 0.7, 0.5), 1.6, 0.8, '#3a8a3a');
  },
  lamp: (a, o) => {
    o.C(0.5, 0.5, 0.15, 0, 0.07, '#3a3028');
    o.B(0.47, 0.53, 0.07, 1.5, 0.47, 0.53, '#c8902a');
    const [x, y] = o.P(0.5, 1.72, 0.5);
    a.P(
      [
        [x - 3.2, y + 2],
        [x + 3.2, y + 2],
        [x + 1.8, y - 2],
        [x - 1.8, y - 2],
      ],
      '#f8e0a0'
    );
    a.P(
      [
        [x - 3.2, y + 2],
        [x + 3.2, y + 2],
        [x + 3, y + 1.2],
        [x - 3, y + 1.2],
      ],
      '#e8c070'
    );
  },
  dresser: (a, o) => {
    o.B(0.06, 0.94, 0, 1.15, 0, 0.5, '#7a4a24', '#a8703a');
    for (let r = 0; r < 3; r++) {
      o.F(0.12, 0.88, 0.12 + r * 0.33, 0.4 + r * 0.33, 0.51, '#8a5a2a');
      const [x, y] = o.P(0.5, 0.26 + r * 0.33, 0.52);
      a.R(x - 0.5, y - 0.5, 1, 1, '#e0b048');
    }
    o.B(0.2, 0.8, 1.15, 1.9, 0, 0.06, '#6a3a1c', '#c8d8e0');
    o.C(0.75, 0.3, 0.06, 1.15, 1.35, '#f4f0e6', '#ffffff');
  },
  clock: (a, o) => {
    o.B(0.15, 0.85, 0, 2.9, 0.05, 0.65, '#5a3418', '#7a4a24');
    o.B(0.2, 0.8, 1.9, 2.7, 0.65, 0.67, '#e8dcc0', '#f4ead0');
    const [x, y] = o.P(0.5, 2.3, 0.67);
    a.E(x, y, 2.6, 2.6, '#f4ead0');
    a.L(
      [
        [x, y],
        [x + 1.5, y - 1],
      ],
      0.4,
      '#2a1a12'
    );
    a.L(
      [
        [x, y],
        [x - 0.3, y - 1.7],
      ],
      0.4,
      '#2a1a12'
    );
    o.F(0.35, 0.65, 0.4, 1.6, 0.66, '#3a2418');
    const [px, py] = o.P(0.5, 0.7, 0.67);
    a.E(px, py, 1.4, 1.4, '#e0b048');
    o.B(0.1, 0.9, 2.9, 3.1, 0, 0.7, '#6a3a1c', '#8a5a2a');
  },
  tank: (a, o) => {
    o.B(0.02, 0.98, 0, 0.7, 0.05, 0.6, '#5a3418', '#7a4a24');
    o.B(0.02, 0.98, 0.7, 1.45, 0.05, 0.6, '#6ac0d8', '#8ad8e8');
    o.B(0, 1, 1.45, 1.52, 0.03, 0.62, '#3a3028');
    for (let i = 0; i < 3; i++) {
      const [x, y] = o.P(0.2 + i * 0.28, 0.95 + (i % 2) * 0.22, 0.6);
      a.E(x, y, 1.3, 0.7, ['#ff8a2a', '#ffd34a', '#e83a5a'][i]);
    }
    for (let i = 0; i < 3; i++) a.L([o.P(0.15 + i * 0.3, 0.72, 0.5), o.P(0.18 + i * 0.3, 1.15, 0.5)], 0.6, '#3a8a3a');
  },
  armor: (a, o) => {
    o.B(0.22, 0.78, 0, 0.12, 0.22, 0.78, '#5a5048', '#7a7068');
    o.B(0.47, 0.53, 0.12, 0.95, 0.47, 0.53, '#5a3a1e');
    o.B(0.32, 0.46, 0.12, 0.85, 0.42, 0.58, '#9898a8', '#b8b8c8');
    o.B(0.54, 0.68, 0.12, 0.85, 0.42, 0.58, '#9898a8', '#b8b8c8');
    o.B(0.26, 0.74, 0.85, 1.5, 0.35, 0.65, '#a8a8b8', '#d8d8e8');
    o.D(0.28, 1.48, 0.5, 0.12, '#c8c8d8');
    o.D(0.72, 1.48, 0.5, 0.12, '#c8c8d8');
    o.C(0.5, 0.5, 0.15, 1.5, 1.82, '#a8a8b8', '#d8d8e8');
    o.B(0.44, 0.56, 1.6, 1.66, 0.62, 0.66, '#2a2a30');
    o.B(0.48, 0.52, 1.82, 2.05, 0.45, 0.55, '#c83a3a');
    o.B(0.74, 0.8, 0.55, 1.3, 0.3, 0.7, '#a8302a', '#c84a3a');
  },
  piano: (a, o) => {
    o.B(0, 1, 0, 1.45, 0, 0.48, '#2a1a14', '#3a2418');
    o.B(0.04, 0.96, 0.82, 0.92, 0.48, 0.75, '#3a2418', '#3a2418');
    o.B(0.08, 0.92, 0.92, 0.97, 0.5, 0.72, '#f4f0e6', '#f4f0e6');
    for (let u = 0.12; u < 0.9; u += 0.07) a.L([o.P(u, 0.97, 0.52), o.P(u, 0.97, 0.7)], 0.3, '#8a867a');
    o.B(0.04, 0.96, 0, 0.82, 0.6, 0.72, '#2e1c14', '#2e1c14');
    o.C(0.85, 0.25, 0.04, 1.45, 1.65, '#f4f0e6', '#ffffff');
  },
  trophy: (a, o) => {
    o.B(0.15, 0.85, 1.9, 2.75, 0, 0.06, '#6a3a1c', '#8a5a2a');
    o.B(0.32, 0.68, 2.0, 2.45, 0.06, 0.5, '#4a7a3a', '#6a9a4a');
    o.B(0.36, 0.64, 1.92, 2.06, 0.3, 0.58, '#3a6a2a', '#5a8a4a');
    a.L([o.P(0.38, 2.45, 0.15), o.P(0.25, 2.8, 0.05)], 0.8, '#e8e0c0');
    a.L([o.P(0.62, 2.45, 0.15), o.P(0.75, 2.8, 0.05)], 0.8, '#e8e0c0');
    const [x, y] = o.P(0.5, 2.3, 0.5);
    a.R(x - 2, y - 1, 1, 1, '#ffd34a');
    a.R(x + 1, y - 1, 1, 1, '#ffd34a');
    o.B(0.3, 0.7, 0, 0.08, 0.3, 0.7, '#5a3418', '#7a4a24');
  },
  rug: (a, o, id) => {
    const [c1, c2] = RUGCOL[id] || ['#a8302a', '#e8b048'];
    o.F;
    const q = (m, c) => {
      const pts = [
        [m, m],
        [1 - m, m],
        [1 - m, 1 - m],
        [m, 1 - m],
      ].map(([u, w]) => o.P(u, 0, w));
      a.P(pts, c);
    };
    q(0.04, c2);
    q(0.1, c1);
    q(0.32, c2);
    q(0.4, c1);
  },
  mag: (a, o) => {
    o.B(0.08, 0.92, 0, 0.82, 0.12, 0.82, '#7a4a24', '#a8703a');
    o.B(0.15, 0.85, 0.18, 0.7, 0.82, 0.84, '#6a3a1c', '#6a3a1c');
    o.B(0.25, 0.6, 0.82, 0.86, 0.3, 0.62, '#e8402a', '#f0f0f0');
    o.B(0.65, 0.82, 0.82, 1.0, 0.28, 0.48, '#3a8a3a', '#5aa048');
  },
  hearth: (a, o) => {
    o.B(0, 1, 0, 1.65, 0, 0.42, '#7a726a', '#a8a098');
    for (let y = 0.2, i = 0; y < 1.6; y += 0.28, i++)
      for (let u = (i % 2) * 0.15; u < 1; u += 0.3)
        a.L([o.P(u, y, 0.43), o.P(Math.min(1, u + 0.26), y, 0.43)], 0.35, '#6a625a');
    o.F(0.2, 0.8, 0, 0.85, 0.43, '#1a1010');
    o.F(0.26, 0.74, 0, 0.12, 0.43, '#3a2a20');
    o.B(-0.05, 1.05, 1.0, 1.12, 0, 0.55, '#6a3a1c', '#8a5a2a');
    o.B(0.12, 0.88, 0, 0.06, 0.42, 0.68, '#6a625a', '#8a8278');
    o.B(0.18, 0.82, 1.65, 3.6, 0, 0.32, '#7a726a', '#8a8278');
    o.C(0.2, 0.35, 0.06, 1.12, 1.32, '#c8902a', '#e0b048');
    o.C(0.8, 0.35, 0.06, 1.12, 1.25, '#f4f0e6', '#ffffff');
  },
};
const FURN_WALL = new Set(['shelf', 'dresser', 'clock', 'tank', 'piano', 'trophy', 'hearth', 'mag', 'armor']);
// #endregion
// #region the house's own fixtures, painted where they stand (X,Z inside the room;…
/* ---- the house's own fixtures, painted where they stand (X,Z inside the room; nb(dx,dz) reads the neighbouring tile) ---- */
const HOME_TILE = {
  'κ': (a, K, X, Z, nb) => {
    if (nb(-1, 0) === 'κ' || nb(0, -1) === 'κ') return;
    const B = K.box;
    B(a, X + 0.05, X + 1.95, 0, 1.45, Z, Z + 0.16, '#5a3a1e', '#8a5a2a');
    for (let j = 0; j < 4; j++)
      B(a, X + 0.25 + j * 0.42, X + 0.45 + j * 0.42, 0.75, 1.3, Z + 0.16, Z + 0.17, '#7a4a24');
    B(a, X + 0.1, X + 1.9, 0, 0.45, Z + 0.16, Z + 1.92, '#5a3a1e', '#7a4a24');
    B(a, X + 0.12, X + 1.88, 0.45, 0.6, Z + 0.16, Z + 1.9, '#e8e4d8', '#f4f0e6');
    for (const x of [0.25, 1.05]) B(a, X + x, X + x + 0.7, 0.6, 0.76, Z + 0.22, Z + 0.62, '#e8e8f0', '#ffffff');
    B(a, X + 0.12, X + 1.88, 0.55, 0.74, Z + 0.75, Z + 1.92, '#2a6a4a', '#3a7a5a');
    B(a, X + 0.12, X + 1.88, 0.55, 0.75, Z + 0.75, Z + 0.98, '#4a8a6a', '#6aa88a');
    for (let z = 1.15; z < 1.9; z += 0.25)
      a.L([K.P(X + 0.12, 0.75, Z + z), K.P(X + 1.88, 0.75, Z + z)], 0.35, '#2a5a3a');
    B(a, X + 0.05, X + 1.95, 0, 0.85, Z + 1.9, Z + 2, '#5a3a1e', '#8a5a2a');
    return X + Z + 2;
  },
  'α': (a, K, X, Z) => {
    K.box(a, X + 0.05, X + 0.95, 0, 1.9, Z, Z + 0.7, '#9ab8c8', '#c8e0e8');
    K.q(
      a,
      [
        [X + 0.1, 1.15, Z + 0.71],
        [X + 0.9, 1.15, Z + 0.71],
        [X + 0.9, 1.17, Z + 0.71],
        [X + 0.1, 1.17, Z + 0.71],
      ],
      '#7a98a8'
    );
    K.box(a, X + 0.8, X + 0.86, 0.5, 1.0, Z + 0.7, Z + 0.76, '#c8c8d0');
    K.box(a, X + 0.8, X + 0.86, 1.3, 1.7, Z + 0.7, Z + 0.76, '#c8c8d0');
    const [x, y] = K.P(X + 0.45, 1.5, Z + 0.71);
    a.E(x, y, 2, 2, '#4a8ae0');
    a.E(x, y, 1, 1, '#bfe0f8');
  },
  'δ': (a, K, X, Z) => {
    const B = K.box;
    B(a, X, X + 1, 0, 0.9, Z, Z + 0.7, '#5a7a4a', '#6a8a5a');
    for (const u of [0.08, 0.54])
      K.q(
        a,
        [
          [X + u, 0.12, Z + 0.71],
          [X + u + 0.38, 0.12, Z + 0.71],
          [X + u + 0.38, 0.78, Z + 0.71],
          [X + u, 0.78, Z + 0.71],
        ],
        '#7a9a6a'
      );
    B(a, X, X + 1, 0.9, 0.98, Z, Z + 0.76, '#b8b0a0', '#e8e0d0');
    B(a, X, X + 1, 1.9, 2.75, Z, Z + 0.4, '#5a7a4a', '#6a8a5a');
    K.q(
      a,
      [
        [X + 0.08, 1.98, Z + 0.41],
        [X + 0.46, 1.98, Z + 0.41],
        [X + 0.46, 2.67, Z + 0.41],
        [X + 0.08, 2.67, Z + 0.41],
      ],
      '#7a9a6a'
    );
    K.q(
      a,
      [
        [X + 0.54, 1.98, Z + 0.41],
        [X + 0.92, 1.98, Z + 0.41],
        [X + 0.92, 2.67, Z + 0.41],
        [X + 0.54, 2.67, Z + 0.41],
      ],
      '#7a9a6a'
    );
    const k = Math.round(X) % 3;
    if (k === 0) {
      K.cyl(a, X + 0.3, Z + 0.35, 0.1, 0.98, 1.25, '#c8a060', '#e8c890');
      K.cyl(a, X + 0.6, Z + 0.3, 0.08, 0.98, 1.2, '#a8c8d8', '#d8e8f0');
    } else if (k === 1) {
      K.box(a, X + 0.2, X + 0.7, 0.98, 1.15, Z + 0.15, Z + 0.5, '#c8904a', '#e0b070');
    } else {
      K.cyl(a, X + 0.5, Z + 0.35, 0.16, 0.98, 1.1, '#e8e0d0', '#f4f0e6');
    }
  },
  'β': (a, K, X, Z) => {
    const B = K.box;
    B(a, X + 0.04, X + 0.96, 0, 0.92, Z, Z + 0.7, '#2a2a30', '#3a3a44');
    K.q(
      a,
      [
        [X + 0.15, 0.15, Z + 0.71],
        [X + 0.85, 0.15, Z + 0.71],
        [X + 0.85, 0.65, Z + 0.71],
        [X + 0.15, 0.65, Z + 0.71],
      ],
      '#1a1a20'
    );
    K.box(a, X + 0.3, X + 0.7, 0.74, 0.78, Z + 0.7, Z + 0.74, '#c8902a');
    K.disc(a, X + 0.3, 0.93, Z + 0.3, 0.13, '#5a5a64');
    K.disc(a, X + 0.7, 0.93, Z + 0.3, 0.13, '#5a5a64');
    K.cyl(a, X + 0.3, Z + 0.3, 0.16, 0.93, 1.22, '#6a6a74', '#8a8a94');
    B(a, X + 0.42, X + 0.58, 0.92, 3.6, Z + 0.04, Z + 0.2, '#2a2a30', '#3a3a44');
  },
  'γ': (a, K, X, Z) => {
    const B = K.box;
    B(a, X, X + 1, 0, 0.9, Z, Z + 0.7, '#5a7a4a', '#6a8a5a');
    B(a, X, X + 1, 0.9, 0.98, Z, Z + 0.76, '#b8b0a0', '#e8e0d0');
    K.disc(a, X + 0.5, 0.985, Z + 0.38, 0.27, '#7a8a98');
    K.disc(a, X + 0.5, 0.986, Z + 0.38, 0.2, '#5a6a78');
    B(a, X + 0.46, X + 0.54, 0.98, 1.4, Z + 0.04, Z + 0.12, '#a8a8b0');
    B(a, X + 0.46, X + 0.54, 1.32, 1.4, Z + 0.12, Z + 0.32, '#a8a8b0');
  },
  'ε': (a, K, X, Z, nb) => {
    const l = nb(-1, 0) === 'ε' ? 0 : 0.06,
      r = nb(1, 0) === 'ε' ? 1 : 0.94;
    K.box(a, X + l, X + r, 0, 0.88, Z + 0.1, Z + 0.9, '#7a4a24', '#a8703a');
    K.box(a, X + l - 0.02, X + r + 0.02, 0.88, 0.98, Z + 0.06, Z + 0.94, '#c8904a', '#e0a860');
    if (nb(-1, 0) === 'ε' && nb(1, 0) === 'ε') {
      K.cyl(a, X + 0.5, Z + 0.5, 0.24, 0.98, 1.1, '#c8a070', '#e8c890');
      for (const [dx, dz, c] of [
        [-0.08, -0.05, '#e8402a'],
        [0.08, 0.02, '#ffd34a'],
        [0, 0.1, '#3a9a3a'],
      ])
        K.disc(a, X + 0.5 + dx, 1.13, Z + 0.5 + dz, 0.07, c);
    } else if (!l) {
      K.box(a, X + 0.2, X + 0.6, 0.98, 1.01, Z + 0.3, Z + 0.6, '#a87040', '#c8904a');
    }
  },
  'ζ': (a, K, X, Z, nb) => homeCouch(a, K, X, Z, nb, 'ζ', 1),
  'ξ': (a, K, X, Z, nb) => homeCouch(a, K, X, Z, nb, 'ξ', -1),
  'η': (a, K, X, Z, nb) => {
    const l = nb(-1, 0) === 'η' ? 0 : 0.15,
      r = nb(1, 0) === 'η' ? 1 : 0.85;
    K.box(a, X + l, X + r, 0.3, 0.38, Z + 0.22, Z + 0.78, '#6a3a1c', '#9a6232');
    if (!(nb(-1, 0) === 'η')) K.box(a, X + l + 0.05, X + l + 0.15, 0, 0.3, Z + 0.3, Z + 0.7, '#5a3418');
    if (!(nb(1, 0) === 'η')) K.box(a, X + r - 0.15, X + r - 0.05, 0, 0.3, Z + 0.3, Z + 0.7, '#5a3418');
    if (nb(-1, 0) === 'η' && nb(1, 0) === 'η') {
      K.cyl(a, X + 0.3, Z + 0.5, 0.12, 0.38, 0.55, '#e8e0d0', '#f4f0e6');
      K.box(a, X + 0.55, X + 0.85, 0.38, 0.44, Z + 0.35, Z + 0.62, '#2a4a8a', '#3a5a9a');
    }
  },
  'ι': (a, K, X, Z) => homeChair(a, K, X, Z, 1),
  'ο': (a, K, X, Z) => homeChair(a, K, X, Z, -1),
  'θ': (a, K, X, Z, nb) => {
    if (nb(-1, 0) === 'θ' || nb(0, -1) === 'θ') return;
    let w = 1,
      d = 1;
    while (nb(w, 0) === 'θ') w++;
    while (nb(0, d) === 'θ') d++;
    const B = K.box;
    for (const [x, z] of [
      [0.15, 0.15],
      [w - 0.25, 0.15],
      [0.15, d - 0.25],
      [w - 0.25, d - 0.25],
    ])
      B(a, X + x, X + x + 0.1, 0, 0.7, Z + z, Z + z + 0.1, '#5a3418');
    B(a, X + 0.05, X + w - 0.05, 0.7, 0.8, Z + 0.05, Z + d - 0.05, '#6a3a1c', '#9a6232');
    B(a, X + 0.2, X + w - 0.2, 0.8, 0.81, Z + 0.2, Z + d - 0.2, '#e8e0d0', '#f4f0e6');
    for (let i = 0; i < w; i++) {
      K.disc(a, X + i + 0.5, 0.82, Z + 0.42, 0.2, '#f4f0e6');
      K.disc(a, X + i + 0.5, 0.83, Z + 0.42, 0.13, '#d8d0c0');
      K.disc(a, X + i + 0.5, 0.82, Z + d - 0.42, 0.2, '#f4f0e6');
      K.disc(a, X + i + 0.5, 0.83, Z + d - 0.42, 0.13, '#d8d0c0');
    }
    for (const x of [w * 0.3, w * 0.7]) K.cyl(a, X + x, Z + d / 2, 0.05, 0.81, 1.12, '#f4f0e6', '#ffffff');
    K.cyl(a, X + w / 2, Z + d / 2, 0.15, 0.81, 0.95, '#c8a070', '#e8402a');
    return X + Z + (w + d) / 2;
  },
  'ɖ': (a, K, X, Z) => {
    K.box(a, X + 0.05, X + 0.95, 2.0, 2.08, Z, Z + 0.1, '#5a3a1e', '#8a5a2a');
    K.box(a, X + 0.12, X + 0.48, 1.05, 2.0, Z, Z + 0.16, '#6a5a3a', '#7a6a48');
    const [x, y] = K.P(X + 0.72, 2.05, Z + 0.14);
    a.E(x, y, 4, 1.6, '#d8b860');
    a.E(x, y - 1, 2.2, 1.2, '#e8c870');
    K.box(a, X + 0.2, X + 0.36, 0, 0.3, Z + 0.45, Z + 0.7, '#5a3a1e', '#7a4a24');
    K.box(a, X + 0.42, X + 0.58, 0, 0.3, Z + 0.5, Z + 0.75, '#5a3a1e', '#7a4a24');
  },
  'ɚ': (a, K, X, Z) => {
    K.box(a, X + 0.05, X + 0.95, 0, 1.2, Z, Z + 0.45, '#5a3a1e', '#8a5a2a');
    for (const y of [0.1, 0.65])
      for (let i = 0, u = 0.1; u < 0.85; u += 0.1, i++)
        K.q(
          a,
          [
            [X + u, y, Z + 0.46],
            [X + u + 0.07, y, Z + 0.46],
            [X + u + 0.07, y + 0.45, Z + 0.46],
            [X + u, y + 0.45, Z + 0.46],
          ],
          i % 3 ? '#e8c048' : '#c8a030'
        );
    for (let i = 0; i < 3; i++)
      K.box(a, X + 0.2, X + 0.7, 1.2 + i * 0.06, 1.26 + i * 0.06, Z + 0.1, Z + 0.38, '#c8a030', '#e8c048');
  },
  'ɜ': (a, K, X, Z) => {
    K.box(a, X + 0.22, X + 0.78, 0, 0.85, Z + 0.1, Z + 0.6, '#6a3a1c', '#8a5a2a');
    K.cyl(a, X + 0.5, Z + 0.35, 0.08, 0.85, 0.92, '#a88030', '#c8a040');
    K.cyl(a, X + 0.5, Z + 0.35, 0.03, 0.92, 1.02, '#a88030');
    K.cyl(a, X + 0.5, Z + 0.35, 0.13, 1.02, 1.25, '#c8a040', '#e8c860');
  },
  'ɓ': (a, K, X, Z, nb) => {
    if (nb(-1, 0) === 'ɓ') return;
    const B = K.box;
    B(a, X + 0.02, X + 0.14, 0, 1.25, Z + 0.05, Z + 0.95, '#5a3a1e', '#8a5a2a');
    B(a, X + 0.14, X + 1.92, 0, 0.42, Z + 0.08, Z + 0.92, '#5a3a1e', '#7a4a24');
    B(a, X + 0.14, X + 1.9, 0.42, 0.56, Z + 0.1, Z + 0.9, '#e8e4d8', '#f4f0e6');
    B(a, X + 0.2, X + 0.6, 0.56, 0.7, Z + 0.2, Z + 0.8, '#e8e8f0', '#ffffff');
    const pc = ['#a8302a', '#3a6ac8', '#e8b048', '#3a8a3a', '#8a4ac8', '#c86a3a'];
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++)
        B(
          a,
          X + 0.65 + i * 0.21,
          X + 0.86 + i * 0.21,
          0.52,
          0.66,
          Z + 0.1 + j * 0.27,
          Z + 0.37 + j * 0.27,
          pc[(i + j * 2) % 6],
          pc[(i * 2 + j + 1) % 6]
        );
    B(a, X + 1.86, X + 1.98, 0, 0.85, Z + 0.05, Z + 0.95, '#5a3a1e', '#8a5a2a');
    return X + Z + 1.2;
  },
  'ɘ': (a, K, X, Z) => {
    K.box(a, X + 0.2, X + 0.8, 0, 0.7, Z + 0.05, Z + 0.6, '#6a3a1c', '#8a5a2a');
    K.box(a, X + 0.3, X + 0.6, 0.7, 1.12, Z + 0.2, Z + 0.26, '#c8a040', '#e0c060');
    K.q(
      a,
      [
        [X + 0.34, 0.75, Z + 0.27],
        [X + 0.56, 0.75, Z + 0.27],
        [X + 0.56, 1.07, Z + 0.27],
        [X + 0.34, 1.07, Z + 0.27],
      ],
      '#d8c8a0'
    );
    const [x, y] = K.P(X + 0.45, 0.88, Z + 0.27);
    a.E(x, y + 0.5, 1.2, 0.9, '#e88a2a');
  },
  'ə': (a, K, X, Z) => FURN_ISO.chair(a, isoOr(a, K, X, Z, 'z')),
  'ɕ': (a, K, X, Z) => {
    a.L([K.P(X + 0.3, 0, Z + 0.6), K.P(X + 0.5, 0.8, Z + 0.4)], 0.7, '#5a3a1e');
    a.L([K.P(X + 0.7, 0, Z + 0.6), K.P(X + 0.5, 0.8, Z + 0.4)], 0.7, '#5a3a1e');
    const [x, y] = K.P(X + 0.5, 0.75, Z + 0.5);
    a.E(x, y, 3.4, 3.4, '#c8a070');
    a.E(x, y, 2.6, 2.6, '#f4ead0');
    a.L(
      [
        [x, y - 3],
        [x + 1.2, y - 15],
      ],
      1.2,
      '#5a3a1e'
    );
    a.R(x + 0.4, y - 17, 2, 2.6, '#3a2418');
  },
  'ɗ': (a, K, X, Z) => {
    a.L([K.P(X + 0.35, 0, Z + 0.35), K.P(X + 0.02, 3.0, Z + 0.25)], 0.6, '#c8a060');
    a.L([K.P(X + 0.02, 3.0, Z + 0.25), K.P(X + 0.4, 1.6, Z + 0.6)], 0.25, '#e8e8f0');
    K.box(a, X + 0.25, X + 0.8, 0, 0.32, Z + 0.4, Z + 0.85, '#3a6a3a', '#5a8a5a');
    K.box(a, X + 0.45, X + 0.6, 0.32, 0.38, Z + 0.55, Z + 0.7, '#c8c8d0');
  },
  'ɛ': (a, K, X, Z) => {
    K.cyl(a, X + 0.5, Z + 0.5, 0.4, 0, 0.16, '#7a4a2a', '#9a6a3a');
    K.disc(a, X + 0.5, 0.17, Z + 0.5, 0.28, '#c8a070');
    a.L([K.P(X + 0.35, 0.2, Z + 0.45), K.P(X + 0.6, 0.2, Z + 0.6)], 1.2, '#d8c8a0');
  },
  'ɝ': (a, K, X, Z) => {
    K.box(a, X + 0.05, X + 0.95, 0, 1.3, Z + 0.25, Z + 0.75, '#5a3a1e', '#8a5a2a');
    for (const y of [0.1, 0.7])
      for (let i = 0; i < 4; i++) {
        const u = 0.15 + i * 0.2;
        K.cyl(a, X + u, Z + 0.6, 0.07, y, y + 0.4, '#c8d8d0', ['#d8b048', '#8a5a3a', '#e8c048', '#6a8a3a'][i]);
      }
    for (let i = 0; i < 3; i++) K.cyl(a, X + 0.25 + i * 0.25, Z + 0.5, 0.08, 1.3, 1.62, '#c8d8d0', '#a8c060');
  },
  'ɮ': (a, K, X, Z) => {
    const B = K.box;
    for (const [x, z] of [
      [0.2, 0.2],
      [0.72, 0.2],
      [0.2, 0.72],
      [0.72, 0.72],
    ])
      B(a, X + x, X + x + 0.08, 0, 0.7, Z + z, Z + z + 0.08, '#5a3418');
    B(a, X + 0.1, X + 0.9, 0.7, 0.8, Z + 0.1, Z + 0.9, '#6a3a1c', '#8a5a2e');
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++)
        K.q(
          a,
          [
            [X + 0.18 + i * 0.08, 0.805, Z + 0.18 + j * 0.08],
            [X + 0.26 + i * 0.08, 0.805, Z + 0.18 + j * 0.08],
            [X + 0.26 + i * 0.08, 0.805, Z + 0.26 + j * 0.08],
            [X + 0.18 + i * 0.08, 0.805, Z + 0.26 + j * 0.08],
          ],
          (i + j) % 2 ? '#3a2418' : '#e8d0a0'
        );
    for (let i = 0; i < 8; i++) {
      K.cyl(a, X + 0.22 + i * 0.08, Z + 0.24, 0.025, 0.8, 0.9, '#2a1a14', '#4a3a34');
      K.cyl(
        a,
        X + 0.22 + i * 0.08,
        Z + 0.76,
        0.025,
        0.8,
        0.9,
        '#f4eee0',
        '#ffffff'
      ); /* v3.231.1: Bobby plays Black, so Black sits on his side */
    }
  },
};
function homeCouch(a, K, X, Z, nb, ch, f) {
  const col = '#3a6a5a',
    sh = pShade,
    l = nb(-1, 0) !== ch,
    r = nb(1, 0) !== ch,
    B = K.box,
    x0 = X + (l ? 0.05 : 0),
    x1 = X + (r ? 0.95 : 1),
    bz = f > 0 ? [Z + 0.08, Z + 0.34] : [Z + 0.66, Z + 0.92];
  B(a, x0, x1, 0, 0.42, Z + 0.08, Z + 0.92, sh(col, -0.1));
  B(
    a,
    x0 + (l ? 0.15 : 0),
    x1 - (r ? 0.15 : 0),
    0.42,
    0.56,
    f > 0 ? Z + 0.32 : Z + 0.1,
    f > 0 ? Z + 0.9 : Z + 0.68,
    sh(col, 0.06),
    sh(col, 0.2)
  );
  B(a, x0, x1, 0.42, 1.05, bz[0], bz[1], col, sh(col, 0.18));
  if (l) B(a, x0, x0 + 0.17, 0, 0.72, Z + 0.08, Z + 0.92, sh(col, -0.05), sh(col, 0.15));
  if (r) B(a, x1 - 0.17, x1, 0, 0.72, Z + 0.08, Z + 0.92, sh(col, -0.05), sh(col, 0.15));
  if (f < 0) {
    /* v3.229.3: we see this couch from behind — tufted back panel, buttons, a rolled top edge, little legs, and a throw over the middle */ const P =
        K.P,
      zf = Z + 0.92;
    for (const xx of [X + 0.33, X + 0.67])
      if (xx > x0 + 0.1 && xx < x1 - 0.1) a.L([P(xx, 0.48, zf), P(xx, 0.98, zf)], 0.6, sh(col, -0.28));
    a.L([P(x0 + 0.02, 0.46, zf), P(x1 - 0.02, 0.46, zf)], 0.6, sh(col, -0.32));
    for (const xx of [X + 0.17, X + 0.5, X + 0.83])
      if (xx > x0 + 0.12 && xx < x1 - 0.12) {
        const [bx, by] = P(xx, 0.74, zf);
        a.E(bx, by, 0.9, 0.9, sh(col, -0.35));
      }
    const [t0x, t0y] = P(x0 + 0.02, 1.05, zf),
      [t1x, t1y] = P(x1 - 0.02, 1.05, zf);
    a.L(
      [
        [t0x, t0y],
        [t1x, t1y],
      ],
      0.8,
      sh(col, 0.3)
    );
    for (const xx of [x0 + 0.08, x1 - 0.12])
      if ((xx < X + 0.5 && l) || (xx > X + 0.5 && r)) {
        const [lx2, ly2] = P(xx, 0, zf);
        a.R(lx2 - 0.6, ly2 - 2.4, 1.4, 2.6, '#3a2414');
      }
    if (!l && !r) {
      const q = K.q,
        c1 = '#c8502a',
        c2 = '#e8c048';
      q(
        a,
        [
          [X + 0.18, 1.06, Z + 0.66],
          [X + 0.62, 1.06, Z + 0.66],
          [X + 0.62, 1.06, Z + 0.92],
          [X + 0.18, 1.06, Z + 0.92],
        ],
        c1
      );
      q(
        a,
        [
          [X + 0.18, 1.06, zf],
          [X + 0.62, 1.06, zf],
          [X + 0.66, 0.55, zf],
          [X + 0.14, 0.55, zf],
        ],
        c1
      );
      for (const yy of [0.95, 0.8, 0.65]) a.L([P(X + 0.17, yy, zf), P(X + 0.64, yy, zf)], 0.5, c2);
      for (let k = 0; k < 5; k++) {
        const [fx, fy] = P(X + 0.16 + k * 0.12, 0.55, zf);
        a.L(
          [
            [fx, fy],
            [fx, fy + 1.6],
          ],
          0.4,
          c2
        );
      }
    }
  }
  if (l) {
    const [cx, cy] = K.P(x0 + 0.5, 0.72, Z + (f > 0 ? 0.5 : 0.5));
    a.E(cx, cy, 3, 2.2, '#e8c048');
  }
}
function homeChair(a, K, X, Z, f) {
  const B = K.box,
    z0 = Z + 0.25,
    z1 = Z + 0.75;
  for (const [x, z] of [
    [0.28, z0],
    [0.64, z0],
    [0.28, z1 - 0.08],
    [0.64, z1 - 0.08],
  ])
    B(a, X + x, X + x + 0.08, 0, 0.45, z + 0, z + 0.08, '#5a3418');
  B(a, X + 0.25, X + 0.75, 0.45, 0.52, z0, z1, '#7a4a24', '#a8703a');
  if (f > 0) B(a, X + 0.25, X + 0.75, 0.52, 1.2, z0, z0 + 0.08, '#7a4a24', '#a8703a');
  else B(a, X + 0.25, X + 0.75, 0.52, 1.2, z1 - 0.08, z1, '#7a4a24', '#a8703a');
}
// #endregion
// #region painting a room: shell, doors, windows, then each fixture as its own cut-out
/* ---- painting a room: shell, doors, windows, then each fixture as its own cut-out ---- */
function homePaint(R) {
  ISO_PR = R;
  if (R.auto && R.scan) autoScan(R);
  const v = homeView(R),
    K = isoKit(v),
    { P, q, wz, wx } = K,
    S = R.st,
    sh = pShade,
    G = CASTLE;
  const shell = hdPaint(256, 144, {
    draw: a => {
      isoShell(a, K, v, S, { checker: R.checker });
      if (R.auto) {
        if (R.stone) isoStone(a, K, R, v);
        isoWallFixtures(a, K, R);
        isoFloorDecals(a, K, R);
        isoArches(a, K, R);
        if (R.paint) R.paint(a, K, v);
      }
      for (const [x0, x1, z0, z1] of R.rugs || []) {
        const rq = (i, c) =>
          q(
            a,
            [
              [x0 + i, 0, z0 + i],
              [x1 - i, 0, z0 + i],
              [x1 - i, 0, z1 - i],
              [x0 + i, 0, z1 - i],
            ],
            c
          );
        rq(0, S.rugB);
        rq(0.15, S.rug);
        rq(0.42, sh(S.rug, -0.15));
        rq(0.55, S.rug);
        for (let z = z0 + 0.15; z < z1; z += 0.3) a.L([P(x1, 0, z), P(x1 + 0.18, 0, z)], 0.5, S.rugB);
      }
      const W = R.W,
        D = R.D;
      for (const [z0, z1] of R.win.left || []) {
        wx(a, z0, z1, 1.4, 3.0, sh(S.trim, -0.2));
        wx(a, z0 + 0.12, z1 - 0.12, 1.52, 2.88, '#9ac8e8');
        wx(a, z0 + 0.12, z1 - 0.12, 2.25, 2.88, '#c8e4f4');
        wx(a, (z0 + z1) / 2 - 0.03, (z0 + z1) / 2 + 0.03, 1.52, 2.88, sh(S.trim, -0.2));
        wx(a, z0 - 0.25, z0 + 0.1, 1.3, 3.15, S.curt);
        wx(a, z1 - 0.1, z1 + 0.25, 1.3, 3.15, S.curt);
        wx(a, z0 - 0.3, z1 + 0.3, 3.15, 3.25, '#8a6a3a');
      }
      for (const [x0, x1] of R.win.back || []) {
        wz(a, x0, x1, 1.4, 3.0, sh(S.trim, -0.2));
        wz(a, x0 + 0.12, x1 - 0.12, 1.52, 2.88, '#9ac8e8');
        wz(a, x0 + 0.12, x1 - 0.12, 2.25, 2.88, '#c8e4f4');
        wz(a, (x0 + x1) / 2 - 0.03, (x0 + x1) / 2 + 0.03, 1.52, 2.88, sh(S.trim, -0.2));
        wz(a, x0 - 0.25, x0 + 0.1, 1.3, 3.15, S.curt);
        wz(a, x1 - 0.1, x1 + 0.25, 1.3, 3.15, S.curt);
        wz(a, x0 - 0.3, x1 + 0.3, 3.15, 3.25, '#8a6a3a');
      }
      if (R.sampler) {
        const [x0, x1] = R.sampler;
        wz(a, x0, x1, 1.7, 2.8, S.trim);
        wz(a, x0 + 0.12, x1 - 0.12, 1.82, 2.68, '#f4ead0');
        for (let i = 0; i < 5; i++) {
          const [x, y] = P(x0 + 0.3 + i * 0.25, 2.25 + Math.sin(i) * 0.15, 0);
          a.R(x, y, 1, 1, ['#a8302a', '#3a8a3a', '#2a4a8a'][i % 3]);
        }
      }
      const opening = (f, lo, hi) => {
        f(lo - 0.15, hi + 0.15, 0, 2.65, sh(S.trim, -0.25));
        f(lo, hi, 0, 2.5, '#24160e');
        f(lo + 0.05, hi - 0.05, 0, 0.25, sh(S.floor, -0.3));
      };
      for (const [x0, x1] of R.doors.back || []) opening((u0, u1, y0, y1, c) => wz(a, u0, u1, y0, y1, c), x0, x1);
      for (const [z0, z1] of R.doors.left || []) opening((u0, u1, y0, y1, c) => wx(a, u0, u1, y0, y1, c), z0, z1);
      const mat = pts => {
        q(a, pts, '#5a3a1e');
      };
      for (const [x0, x1] of R.doors.front || []) {
        q(
          a,
          [
            [x0 + 0.1, 0, D - 0.65],
            [x1 - 0.1, 0, D - 0.65],
            [x1 - 0.1, 0, D - 0.04],
            [x0 + 0.1, 0, D - 0.04],
          ],
          '#5a3a1e'
        );
        q(
          a,
          [
            [x0 + 0.22, 0, D - 0.55],
            [x1 - 0.22, 0, D - 0.55],
            [x1 - 0.22, 0, D - 0.14],
            [x0 + 0.22, 0, D - 0.14],
          ],
          '#8a6a3a'
        );
      }
      for (const [z0, z1] of R.doors.right || []) {
        q(
          a,
          [
            [W - 0.65, 0, z0 + 0.1],
            [W - 0.04, 0, z0 + 0.1],
            [W - 0.04, 0, z1 - 0.1],
            [W - 0.65, 0, z1 - 0.1],
          ],
          '#5a3a1e'
        );
        q(
          a,
          [
            [W - 0.55, 0, z0 + 0.22],
            [W - 0.14, 0, z0 + 0.22],
            [W - 0.14, 0, z1 - 0.22],
            [W - 0.55, 0, z1 - 0.22],
          ],
          '#8a6a3a'
        );
      }
    },
  });
  for (let z = 0; z < R.D; z++)
    for (let x = 0; x < R.W; x++) {
      const ch = G[R.z + z] && G[R.z + z][R.x + x],
        fn = HOME_TILE[ch];
      if (!fn) continue;
      const nb = (dx, dz) => G[R.z + z + dz] && G[R.z + z + dz][R.x + x + dx];
      let key = x + z + 1;
      K.piece(0, a => {
        const k = fn(a, K, x, z, nb);
        if (typeof k === 'number') key = k;
      });
      if (K.pieces.length && K.pieces[K.pieces.length - 1].z === 0) {
        const pc = K.pieces[K.pieces.length - 1];
        pc.z = key;
        if (key === x + z + 1) pc.b = [x, z];
      }
    }
  return { shell, pieces: K.pieces, v, R };
}
// #endregion
// #region furniture art is painted once per piece (and wall side) at a reference spot,…
/* furniture art is painted once per piece (and wall side) at a reference spot, then stamped where it stands */
const FURN_CACHE = {};
function furnArt(id, or, s) {
  const k = id + '|' + or + '|' + s;
  if (FURN_CACHE[k]) return FURN_CACHE[k];
  const v = { W: 1, D: 1, RH: 3.6, x0: 128, y0: 84, s },
    K = isoKit(v);
  K.piece(0, a => {
    const o = isoOr(a, K, 0, 0, or);
    (FURN_ISO[id.startsWith('rug') ? 'rug' : id] || FURN_ISO.fern)(a, o, id);
  });
  const p = K.pieces[0];
  if (!p) return null;
  return (FURN_CACHE[k] = { cv: p.cv, dx: p.x - 128, dy: p.y - 84, w: p.w, h: p.h });
}
let HOMEART = {},
  HOME_CUR = null;
MAPS.farmhouse.isoHome = true;
function homeRender() {
  /* rooms whose picture depends on what's going on in them are repainted when that changes */
  roasteryArtCheck(); /* v3.236 */
  millArtCheck(); /* v3.234 */
  vatsArtCheck(); /* the brewery and winery */
  /* v3.194: in a single-room map the room is always the current one */
  if (IM && IM.isoRooms && IM.isoRooms.length === 1 && !HOME_CUR) HOME_CUR = IM.isoRooms[0];
  homeRooms();
  chapelLight(); /* v3.196 */
  burglaryDark(); /* v3.198 */
  vatsFx(); /* the brewery and winery */
  millFx(); /* v3.234 */
  roasteryFx(); /* v3.236 */
}
/* the painted isometric rooms: the current room's picture (painted once and kept), the people in it, and the walls
   that fade when you walk behind them */
function homeRooms() {
  const { p, R } = homeRoomsCurrent();
  const A = HOMEART[R.n] || (HOMEART[R.n] = homePaint(R)),
    v = A.v,
    c = ctx,
    t = S.t,
    n = isNight(),
    P = (X, Y, Z) => isoP(v, X, Y, Z),
    s = v.s,
    h = S.flags.home;
  const { inDoor, inR, G, stamp, items, lights } = homeRoomsDraw(R, A, v, c, P, s, h);
  homeRoomsPeople(p, R, v, c, t, P, s, h, inDoor, inR, G, stamp, items, lights);
  homeRoomsLights(R, c, t, n, P, s, G, lights);
}
/* part of homeRooms */
function homeRoomsCurrent() {
  const p = S.cpos,
    tx = Math.floor(p.x / CT),
    ty = Math.floor(p.y / CT),
    RL = IM.isoRooms || HOME_ROOMS,
    R0 = homeRoomAt(tx, ty, RL);
  if (R0) HOME_CUR = R0;
  if (HOME_CUR && !RL.includes(HOME_CUR)) HOME_CUR = R0;
  const R = HOME_CUR || RL[Math.min(2, RL.length - 1)];
  return { p, R };
}
/* part of homeRooms */
function homeRoomsDraw(R, A, v, c, P, s, h) {
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(hrEnsure(A.shell), 0, 0, W, H);
  /* someone standing in a doorway is behind the wall's face: only the door opening (and anything clear of the wall) shows them */
  const inDoor = (X, Z, draw) => {
    if (X >= 0 && Z >= 0) return draw();
    const left = X < 0,
      op = (left ? R.doors.left : R.doors.back) || [],
      u = left ? Z : X,
      d = op.find(([u0, u1]) => u >= u0 - 0.5 && u <= u1 + 0.5) || [u - 1, u + 1],
      RH = v.RH;
    const qd = pts => {
        pts.forEach((p, i) => {
          const [x, y] = P(...p);
          i ? c.lineTo(x, y) : c.moveTo(x, y);
        });
        c.closePath();
      },
      T = 0.28;
    c.save();
    c.beginPath();
    c.rect(-10, -10, W + 20, H + 20);
    if (left) {
      qd([
        [0, -0.8, 0],
        [0, RH, 0],
        [0, RH, R.D],
        [0, -0.8, R.D],
      ]);
      qd([
        [0, 0, d[0]],
        [0, 2.5, d[0]],
        [0, 2.5, d[1]],
        [0, 0, d[1]],
      ]);
    } else {
      qd([
        [0, -0.8, 0],
        [0, RH, 0],
        [R.W, RH, 0],
        [R.W, -0.8, 0],
      ]);
      qd([
        [d[0], 0, 0],
        [d[0], 2.5, 0],
        [d[1], 2.5, 0],
        [d[1], 0, 0],
      ]);
    }
    c.clip('evenodd');
    draw();
    c.fillStyle = 'rgba(20,10,6,.25)';
    c.fill('evenodd');
    c.restore();
  };
  const inR = (x, y) => {
      const ix = x >= R.x && x < R.x + R.W,
        iz = y >= R.z && y < R.z + R.D;
      return (ix && iz) || (ix && (y === R.z - 1 || y === R.z + R.D)) || (iz && (x === R.x - 1 || x === R.x + R.W));
    },
    G = CASTLE,
    wallL = (x, y) => x === R.x,
    wallB = (x, y) => y === R.z;
  const stamp = (id, x, y, key, items) => {
    const or = FURN_WALL.has(id) && wallL(x, y) && !wallB(x, y) ? 'x' : 'z',
      F = furnArt(id, or, s);
    if (!F) return;
    const [px, py] = P(x - R.x, 0, y - R.z);
    const f = () => c.drawImage(hrEnsure(F.cv), px + F.dx, py + F.dy, F.w, F.h);
    if (items) items.push({ z: key, f });
    else f();
  };
  if (h && IM.id === 'farmhouse')
    for (const q of h.placed) if (FURN[q.id] && FURN[q.id].walk && inR(q.x, q.y)) stamp(q.id, q.x, q.y, -1, null);
  const items = A.pieces.map(pc => ({
      z: pc.z,
      b: pc.b,
      f: () => c.drawImage(hrEnsure(pc.cv), pc.x, pc.y, pc.w, pc.h),
    })),
    lights = [];
  return { inDoor, inR, G, stamp, items, lights };
}
/* part of homeRooms */
function homeRoomsPeople(p, R, v, c, t, P, s, h, inDoor, inR, G, stamp, items, lights) {
  for (const q of NPCS) {
    if (q.when && !q.when()) continue;
    const X = q.x - R.x + 0.5 + (q.ox || 0) / CT,
      Z = q.y - R.z + 0.5 + (q.oy && !q.mon ? q.oy / CT : 0);
    if (!inR(q.x, q.y)) continue;
    if (q.mon && /^f_/.test(q.mon)) {
      const id = q.mon.slice(2);
      if (FURN_ISO[id]) {
        stamp(id, q.x, q.y, X + Z, items);
        if (id === 'lamp') lights.push([X, 1.7, Z, 22, 0.2]);
        if (id === 'hearth') lights.push([X, 0.4, Z - 0.1, 34, 0.26, 'fire']);
        continue;
      }
    }
    const spr = q.spr ? NPCSPR[q.spr] : MON[q.mon];
    if (!spr) continue;
    items.push({
      z: X + Z + 0.05 + (q.sleep && 'BQ'.includes(G[q.y][q.x]) ? 1.6 : 0),
      f: () => {
        if (q.sleep) {
          const [px, py] = isoPerson(
            c,
            v,
            spr,
            X,
            (q.spr === 'bobby' && G[q.y][q.x] === 'ɓ') || 'BQ'.includes(G[q.y][q.x]) ? 0.62 : 0,
            Z + ('BQ'.includes(G[q.y][q.x]) ? 0.35 : 0),
            { lie: true }
          );
          fishText(c, 'z', px + 5 + Math.sin(t * 2), py - 9 - ((t * 6) % 5), 9, '#e8e8f0');
        } else inDoor(X, Z, () => isoPerson(c, v, spr, X, 0, Z, { flip: q.face > 0 }));
      },
    });
  }
  const lead = S.flags.solo ? thief() : S.heroes.find(hh => !hh.ko) || S.heroes[0],
    w = S.world,
    PX = p.x / CT - R.x,
    PZ = p.y / CT - R.z;
  if (S._lad && IM.id === 'ship_below') {
    const L = S._lad,
      k = Math.min(1, (S.t - L.t0) / 0.95),
      lx = 12 - R.x + 0.21,
      lz = 12 - R.z + 0.3,
      up = L.dir > 0,
      Y = up ? 3.8 * k : k < 0.75 ? 3.8 * (1 - k / 0.75) : 0,
      x = up || k < 0.75 ? lx : lx + ((k - 0.75) / 0.25) * (PX - lx),
      z = up || k < 0.75 ? lz : lz + ((k - 0.75) / 0.25) * (PZ - lz);
    items.push({
      z: x + z + 0.05,
      f: () => {
        c.save();
        c.globalAlpha = up ? Math.max(0, 1 - Math.max(0, k - 0.6) / 0.4) : Math.min(1, k * 3);
        isoPerson(c, v, heroSpr(lead), x, Y, z, {
          flip: false,
          pose: { v: 'f', st: (up || k < 0.75) && k < 1 ? (Math.floor(t * 6) % 2 ? 1 : 2) : 0 },
        });
        c.restore();
      },
    });
  } else if (!S.resting)
    items.push({
      z: PX + PZ + 0.05,
      hx: PX,
      hz: PZ,
      f: () => {
        let px, py;
        inDoor(PX, PZ, () => {
          [px, py] = isoPerson(c, v, heroSpr(lead), PX, 0, PZ, { flip: w.face > 0, pose: heroPoseOf(w) });
        });
        S.pScreen = { x: px, y: py - 8 * s };
        S.pRaw = S.pScreen;
        const top = stage.classList.contains('msgTop');
        if (!top && py > H * 0.62) stage.classList.add('msgTop');
        else if (top && py < H * 0.5) stage.classList.remove('msgTop');
      },
    });
  /* where the next piece will go */
  if (h && IM.id === 'farmhouse' && R.x < 23 && Object.values(h.inv).some(k => k > 0) && !S.resting) {
    const f = faceTile();
    if (f.x >= R.x && f.x < R.x + R.W && f.y >= R.z && f.y < R.z + R.D) {
      const X = f.x - R.x,
        Z = f.y - R.z,
        ok = G[f.y][f.x] === 'u';
      items.push({
        z: -0.5,
        f: () => {
          c.globalAlpha = 0.45 + Math.sin(t * 5) * 0.15;
          c.fillStyle = ok ? '#ffe08a' : '#ff6a5a';
          c.beginPath();
          for (const [x, z] of [
            [X, Z],
            [X + 1, Z],
            [X + 1, Z + 1],
            [X, Z + 1],
          ]) {
            const [px, py] = P(x, 0, z);
            c.lineTo(px, py);
          }
          c.closePath();
          c.fill();
          c.globalAlpha = 1;
        },
      });
    }
  }
  isoDepthFix(items);
  items.sort((a, b) => a.z - b.z).forEach(i => i.f());
  /* light: lamps and the hearth, candles on the dining table, the stove, daylight through the windows */
  c.globalCompositeOperation = 'lighter';
}
/* part of homeRooms */
function homeRoomsLights(R, c, t, n, P, s, G, lights) {
  const glow = (X, Y, Z, r, al) => {
    const [px, py] = P(X, Y, Z),
      R2 = r * s * (1 + Math.sin(t * 7 + X * 3 + Z) * 0.05),
      g = c.createRadialGradient(px, py, 0, px, py, R2);
    g.addColorStop(0, `rgba(255,196,110,${al * (n ? 1.6 : 1)})`);
    g.addColorStop(1, 'rgba(255,196,110,0)');
    c.fillStyle = g;
    c.fillRect(px - R2, py - R2, R2 * 2, R2 * 2);
  };
  for (const L of lights) glow(...L.slice(0, 5));
  for (const L of R.lights || []) glow(L[0], L[1] - 0.1, L[2], 26, 0.2);
  if (R.n === 'Gangway') {
    const [a0, b0] = P(3.2, 4.6, 5.6),
      [a1, b1] = P(3.8, 4.6, 5.6),
      [a2, b2] = P(3.9, 0, 5.9),
      [a3, b3] = P(3.1, 0, 5.9);
    c.fillStyle = 'rgba(255,245,210,.12)';
    c.beginPath();
    c.moveTo(a0, b0);
    c.lineTo(a1, b1);
    c.lineTo(a2, b2);
    c.lineTo(a3, b3);
    c.fill();
  }
  if (R.n === 'Dining Room')
    for (let z = 0; z < R.D; z++)
      for (let x = 0; x < R.W; x++)
        if (G[R.z + z][R.x + x] === 'θ' && G[R.z + z - 1][R.x + x] !== 'θ' && G[R.z + z][R.x + x - 1] !== 'θ')
          glow(x + 1.5, 1, z + 1, 30, 0.18);
  if (n) {
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = 'rgba(18,26,64,.72)';
    const quad = pts => {
      c.beginPath();
      pts.forEach(p => c.lineTo(...P(...p)));
      c.closePath();
      c.fill();
    };
    for (const [z0, z1] of R.win.left || [])
      quad([
        [0, 1.52, z0 + 0.12],
        [0, 2.88, z0 + 0.12],
        [0, 2.88, z1 - 0.12],
        [0, 1.52, z1 - 0.12],
      ]);
    for (const [x0, x1] of R.win.back || [])
      quad([
        [x0 + 0.12, 1.52, 0],
        [x0 + 0.12, 2.88, 0],
        [x1 - 0.12, 2.88, 0],
        [x1 - 0.12, 1.52, 0],
      ]);
    c.fillStyle = '#f4f0c0';
    for (const [z0, z1] of R.win.left || [])
      for (let i = 0; i < 3; i++) {
        const [x, y] = P(0, 2.0 + ((i * 7) % 5) * 0.15, z0 + 0.3 + (i * (z1 - z0 - 0.6)) / 3);
        c.fillRect(x, y, 0.6, 0.6);
      }
    c.globalCompositeOperation = 'lighter';
  }
  if (!n) {
    c.fillStyle = 'rgba(255,250,220,.05)';
    for (const [z0, z1] of R.win.left || []) {
      const a0 = P(0, 2.9, z0),
        a1 = P(0, 2.9, z1),
        b1 = P(2.4, 0, z1 + 1.2),
        b0 = P(2.4, 0, z0 + 1.2);
      c.beginPath();
      c.moveTo(...a0);
      c.lineTo(...a1);
      c.lineTo(...b1);
      c.lineTo(...b0);
      c.fill();
    }
  }
  c.globalCompositeOperation = 'source-over';
  for (const L of lights)
    if (L[5] === 'fire') {
      const [X, , Z] = L;
      for (let i = 0; i < 5; i++) {
        const [fx, fy] = P(X - 0.32 + i * 0.16, 0.06, Z - 0.08),
          hh = (3 + Math.sin(t * 9 + i * 1.7) * 1.1 + (i % 2)) * s;
        c.fillStyle = i % 2 ? '#ff7a2a' : '#ffa83a';
        c.beginPath();
        c.moveTo(fx - 1 * s, fy);
        c.quadraticCurveTo(fx + Math.sin(t * 6 + i) * 0.8, fy - hh * 0.6, fx, fy - hh);
        c.quadraticCurveTo(fx + 0.8 * s, fy - hh * 0.5, fx + 1 * s, fy);
        c.fill();
      }
      const [fx, fy] = P(X, 0.08, Z - 0.08);
      c.fillStyle = '#fff3a0';
      c.beginPath();
      c.ellipse(fx, fy - 0.6, 1.6 * s, 0.7 * s, 0, 0, 7);
      c.fill();
    }
  c.restore();
  S.camOff = { x: 0, y: 0 };
}
{
  layer('castleRender', 'isoHome@11945', function (crH) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (IM && IM.isoHome && !S.cut) {
      homeRender();
      return;
    }
    return crH.apply(this, __A);
  });
}
// #endregion
