/* ================= v3.194: more isometric rooms — guild halls, thieves' guilds and the diners ================= */
// #region any room can now carry wall fixtures (painted on the back or left wall…
/* any room can now carry wall fixtures (painted on the back or left wall plane) and a stone finish */
const WALL_ISO = {
  n: (a, K, f, u) => {
    f(u + 0.22, u + 0.78, 1.35, 3.25, '#8a1e1e');
    f(u + 0.22, u + 0.78, 3.1, 3.25, '#d8a840');
    f(u + 0.3, u + 0.7, 1.42, 3.05, '#a82a2a');
    f(u + 0.42, u + 0.58, 2.2, 2.45, '#d8a840');
    f(u + 0.22, u + 0.36, 1.2, 1.42, '#a82a2a');
    f(u + 0.64, u + 0.78, 1.2, 1.42, '#a82a2a');
  },
  J: (a, K, f, u, G, nb) => {
    if (nb(-1) === 'J') return;
    let w = 1;
    while (nb(w) === 'J') w++;
    f(u + 0.1, u + w - 0.1, 1.3, 2.9, '#5a3418');
    f(u + 0.18, u + w - 0.18, 1.38, 2.82, '#b8884a');
    for (let i = 0; i < w * 3; i++) {
      const x = u + 0.3 + (i * (w - 0.6)) / (w * 3),
        y = 1.55 + (i % 3) * 0.38 + ((i * 7) % 3) * 0.05;
      f(x, x + 0.26, y, y + 0.3, ['#f0e8d0', '#e8dcc0', '#f4f0e6'][i % 3]);
      f(x + 0.11, x + 0.15, y + 0.24, y + 0.3, '#a82a2a');
    }
  },
  w: (a, K, f, u) => {
    f(u + 0.12, u + 0.88, 1.45, 3.0, '#5a5a6a');
    f(u + 0.2, u + 0.8, 1.53, 2.92, '#9ac8e8');
    f(u + 0.2, u + 0.8, 2.3, 2.92, '#c8e4f4');
    f(u + 0.48, u + 0.52, 1.53, 2.92, '#5a5a6a');
    f(u + 0.2, u + 0.8, 2.2, 2.24, '#5a5a6a');
  },
};
function isoWallFixtures(a, K, R) {
  const G = CASTLE,
    sh = pShade;
  for (let x = 0; x < R.W; x++) {
    const ch = G[R.z - 1] && G[R.z - 1][R.x + x],
      fn = WALL_ISO[ch];
    if (fn)
      fn(
        a,
        K,
        (u0, u1, y0, y1, c) => K.wz(a, u0, u1, y0, y1, c),
        x,
        G,
        d => G[R.z - 1][R.x + x + d]
      );
  }
  for (let z = 0; z < R.D; z++) {
    const ch = G[R.z + z] && G[R.z + z][R.x - 1],
      fn = WALL_ISO[ch];
    if (fn)
      fn(
        a,
        K,
        (u0, u1, y0, y1, c) => K.wx(a, u0, u1, y0, y1, sh(c, -0.08)),
        z,
        G,
        d => (G[R.z + z + d] || [])[R.x - 1]
      );
  }
}
function isoStone(a, K, R, v) {
  const { P } = K,
    sh = pShade,
    c = sh(R.st.wall, -0.22),
    RH = v.RH;
  for (let y = 1.24, i = 0; y < RH - 0.22; y += 0.45, i++) {
    a.L([P(0, y, 0), P(R.W, y, 0)], 0.4, c);
    a.L([P(0, y, 0), P(0, y, R.D)], 0.4, c);
    for (let x = (i % 2) * 0.5; x < R.W; x += 1) a.L([P(x, y, 0), P(x, Math.min(RH - 0.22, y + 0.45), 0)], 0.4, c);
    for (let z = (i % 2) * 0.5 + 0.25; z < R.D; z += 1)
      a.L([P(0, y, z), P(0, Math.min(RH - 0.22, y + 0.45), z)], 0.4, c);
  }
}
// #endregion
// #region single-room maps: when the player stands on the threshold the room is still…
/* single-room maps: when the player stands on the threshold the room is still the one to show */
hook(
  'homeRender',
  'v3.194: single-room maps: when the player stands on the…',
  hrR =>
    function () {
      if (IM && IM.isoRooms && IM.isoRooms.length === 1 && !HOME_CUR) HOME_CUR = IM.isoRooms[0];
      return hrR.apply(this, arguments);
    }
);
// #endregion
// #region the new fixtures
/* the new fixtures */
const runOf = (nb, ch) => {
  let l = 0,
    r = 0;
  while (nb(-l - 1, 0) === ch) l++;
  while (nb(r + 1, 0) === ch) r++;
  return [l, r];
};
Object.assign(HOME_TILE, {
  p: (a, K, X, Z) => {
    const o = isoOr(a, K, X, Z, 'z');
    o.C(0.5, 0.5, 0.24, 0, 0.42, '#a85a2a', '#c87a3a');
    o.C(0.5, 0.5, 0.2, 0.42, 0.46, '#5a3a1e');
    leafy(a, o, 0.5, 0.5, 0.72, 13, 0.26, '#3a9a3a', '#5abf4a');
    leafy(a, o, 0.5, 0.5, 1.0, 7, 0.16, '#2a6a2a', '#5abf4a');
  },
  t: (a, K, X, Z, nb) => {
    const ch = nb(0, 0),
      L = nb(-1, 0) === ch,
      Rr = nb(1, 0) === ch,
      B = K.box,
      x0 = X + (L ? 0 : 0.08),
      x1 = X + (Rr ? 1 : 0.92);
    for (const x of [L ? null : x0 + 0.06, Rr ? null : x1 - 0.14])
      if (x != null) for (const z of [Z + 0.14, Z + 0.78]) B(a, x, x + 0.08, 0, 0.68, z, z + 0.08, '#5a3418');
    B(a, x0, x1, 0.68, 0.8, Z + 0.08, Z + 0.92, '#7a4a24', '#9a6a3a');
    const k = Math.round(X * 7 + Z * 3) % 4;
    if (k === 0) {
      K.cyl(a, X + 0.35, Z + 0.45, 0.09, 0.8, 1.0, '#a8a098', '#c8c0b0');
      K.disc(a, X + 0.35, 1.0, Z + 0.45, 0.07, '#c8902a');
    } else if (k === 1) {
      K.disc(a, X + 0.5, 0.81, Z + 0.5, 0.2, '#e8e0d0');
      K.disc(a, X + 0.5, 0.82, Z + 0.5, 0.11, '#c8a070');
    } else if (k === 2) {
      K.box(a, X + 0.3, X + 0.6, 0.8, 0.84, Z + 0.35, Z + 0.6, '#f0e8d0', '#f8f4e8');
      K.box(a, X + 0.62, X + 0.7, 0.8, 0.95, Z + 0.3, Z + 0.38, '#5a3418');
    }
  },
  x: (a, K, X, Z, nb) => {
    const ch = 'x',
      L = nb(-1, 0) === ch,
      Rr = nb(1, 0) === ch,
      B = K.box,
      x0 = X + (L ? 0 : 0.02),
      x1 = X + (Rr ? 1 : 0.98);
    B(a, x0, x1, 0, 0.95, Z + 0.12, Z + 0.88, '#5a3418', '#3a2418');
    B(a, x0, x1, 0.1, 0.85, Z + 0.88, Z + 0.9, '#6a4424');
    for (let u = 0.1; u < 0.95; u += 0.45)
      K.q(
        a,
        [
          [x0 + (x1 - x0) * u, 0.15, Z + 0.9],
          [x0 + (x1 - x0) * (u + 0.35), 0.15, Z + 0.9],
          [x0 + (x1 - x0) * (u + 0.35), 0.8, Z + 0.9],
          [x0 + (x1 - x0) * u, 0.8, Z + 0.9],
        ],
        '#7a4a24'
      );
    B(a, x0 - 0.03, x1 + 0.03, 0.95, 1.05, Z + 0.06, Z + 0.94, '#8a5a2a', '#b07a44');
    if (!L) {
      K.cyl(a, X + 0.35, Z + 0.45, 0.09, 1.05, 1.25, '#a8a098', '#c8c0b0');
    } else if (!Rr) K.box(a, X + 0.3, X + 0.65, 1.05, 1.12, Z + 0.3, Z + 0.6, '#e8e0c8', '#f4f0e6');
  },
  Z: (a, K, X, Z) => FURN_ISO.shelf(a, isoOr(a, K, X, Z, 'z')),
  'ʗ': (a, K, X, Z) => {
    const P = K.P;
    for (const [x, z] of [
      [0.22, 0.62],
      [0.78, 0.62],
      [0.5, 0.25],
    ])
      a.L([P(X + x, 0, Z + z), P(X + 0.5, 1.6, Z + 0.45)], 0.8, '#3a2414');
    const ring = (r, c) => {
      const pts = [];
      for (let i = 0; i < 20; i++) {
        const t = (i / 20) * Math.PI * 2;
        pts.push(P(X + 0.5 + Math.cos(t) * r, 1.65 + Math.sin(t) * r * 1.11, Z + 0.5));
      }
      a.P(pts, c);
    };
    [
      [0.42, '#5a3a1e'],
      [0.38, '#c8a060'],
      [0.33, '#f4f0e6'],
      [0.28, '#2a2a30'],
      [0.22, '#3a6ac8'],
      [0.16, '#c8302a'],
      [0.08, '#ffd34a'],
    ].forEach(([r, c]) => ring(r, c));
    a.L([P(X + 0.32, 1.75, Z + 0.5), P(X + 0.32, 1.75, Z + 0.78)], 0.5, '#d0d0d8');
    a.L([P(X + 0.62, 1.5, Z + 0.5), P(X + 0.62, 1.5, Z + 0.74)], 0.5, '#d0d0d8');
  },
  'ʘ': (a, K, X, Z) => {
    const B = K.box;
    B(a, X + 0.08, X + 0.92, 0, 0.75, Z + 0.15, Z + 0.85, '#4a3018', '#6a4426');
    K.q(
      a,
      [
        [X + 0.4, 0.3, Z + 0.86],
        [X + 0.6, 0.3, Z + 0.86],
        [X + 0.6, 0.42, Z + 0.86],
        [X + 0.4, 0.42, Z + 0.86],
      ],
      '#c8a050'
    );
    for (let i = 0; i < 5; i++) {
      const x = X + 0.2 + i * 0.15;
      B(a, x, x + 0.04, 0.75, 1.12, Z + 0.45, Z + 0.49, '#d0d0d8', '#ffffff');
      B(
        a,
        x - 0.02,
        x + 0.06,
        0.75,
        0.82,
        Z + 0.43,
        Z + 0.51,
        ['#ff7a2a', '#86e0ff', '#ffe14a', '#5ab8f2', '#a8f05a'][i]
      );
    }
  },
  'χ': (a, K, X, Z) => {
    const P = K.P;
    a.L([P(X + 0.25, 0, Z + 0.6), P(X + 0.3, 1.8, Z + 0.4)], 0.8, '#5a3a1e');
    a.L([P(X + 0.75, 0, Z + 0.6), P(X + 0.7, 1.8, Z + 0.4)], 0.8, '#5a3a1e');
    a.L([P(X + 0.5, 0, Z + 0.15), P(X + 0.5, 1.7, Z + 0.35)], 0.7, '#4a2a14');
    K.q(
      a,
      [
        [X + 0.12, 0.75, Z + 0.52],
        [X + 0.88, 0.75, Z + 0.52],
        [X + 0.88, 1.9, Z + 0.4],
        [X + 0.12, 1.9, Z + 0.4],
      ],
      '#5a3a1e'
    );
    K.q(
      a,
      [
        [X + 0.18, 0.82, Z + 0.52],
        [X + 0.82, 0.82, Z + 0.52],
        [X + 0.82, 1.83, Z + 0.41],
        [X + 0.18, 1.83, Z + 0.41],
      ],
      '#2a3a2a'
    );
    for (const [y, w] of [
      [1.65, 0.5],
      [1.4, 0.55],
      [1.15, 0.35],
    ])
      a.L([P(X + 0.25, y, Z + 0.45), P(X + 0.25 + w, y, Z + 0.45)], 0.4, '#e8e8e8');
    a.L([P(X + 0.62, 1.15, Z + 0.45), P(X + 0.75, 1.15, Z + 0.45)], 0.4, '#ffd34a');
  },
  'ψ': (a, K, X, Z) => {
    HOME_TILE['δ'](a, K, X, Z);
    const B = K.box;
    B(a, X + 0.2, X + 0.8, 0.98, 1.32, Z + 0.12, Z + 0.6, '#6a6a7a', '#a8a8b8');
    B(a, X + 0.25, X + 0.75, 1.32, 1.5, Z + 0.12, Z + 0.3, '#5a5a6a', '#d8b880');
    for (let i = 0; i < 3; i++) K.disc(a, X + 0.32 + i * 0.18, 1.33, Z + 0.45, 0.04, '#ffd34a');
  },
});
// #endregion
// #region the rooms themselves
/* the rooms themselves */
const AUTO_ST = {
  guild: {
    wall: '#7a7a84',
    wall2: '#7a7a84',
    trim: '#5a4a3a',
    floor: '#a8703e',
    rug: '#8a2a2a',
    rugB: '#d8a840',
    curt: '#a82a2a',
  },
  ironguild: {
    wall: '#6a5a50',
    wall2: '#6a5a50',
    trim: '#4a3428',
    floor: '#8a6a4a',
    rug: '#7a3a1e',
    rugB: '#d89040',
    curt: '#a84a2a',
  },
  tg: {
    wall: '#5a5a66',
    wall2: '#5a5a66',
    trim: '#3a2a22',
    floor: '#9a663a',
    rug: '#3a2a4a',
    rugB: '#a88a48',
    curt: '#4a3a6a',
  },
  diner: {
    wall: '#8a5a32',
    wall2: '#94643a',
    trim: '#5a3418',
    floor: '#b07e44',
    rug: '#a8302a',
    rugB: '#e8b048',
    curt: '#c84a3a',
  },
};
function autoRoom(M, st, o) {
  return Object.assign(
    { n: M.name, auto: true, x: 1, z: 1, W: M.w - 2, D: M.h - 2, st, doors: { front: [[5, 7]] }, win: {} },
    o || {}
  );
}
function autoIso(id, st, o) {
  const M = MAPS[id];
  if (!M || M.isoHome) return;
  M.isoHome = true;
  M.isoRooms = [autoRoom(M, st, o)];
}
autoIso('guild', AUTO_ST.guild, {
  stone: true,
  win: {
    left: [
      [2.2, 3.8],
      [5.2, 6.8],
    ],
  },
});
autoIso('ironguild', AUTO_ST.ironguild, { stone: true, win: { left: [[3.2, 4.8]] } });
for (const t of DG_ORDER) autoIso('tg_' + t, AUTO_ST.tg, { stone: true });
for (const id of Object.keys(MAPS))
  if (/^diner_/.test(id))
    autoIso(id, AUTO_ST.diner, {
      win: {
        left: [
          [2.2, 3.8],
          [5.2, 6.8],
        ],
        back: [[9.2, 10.6]],
      },
      lights: [
        [3.5, 1.4, 0.6],
        [4.5, 1.4, 0.6],
      ],
    });
// #endregion
