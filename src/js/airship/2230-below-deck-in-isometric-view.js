/* ================= v3.191: below deck in isometric view — crew quarters, the quartermaster, the gangway and the training room ================= */
const SHIPWOOD = {
  wall: '#7a5232',
  wall2: '#86603a',
  trim: '#4a2e18',
  floor: '#8a6440',
  rug: '#3a5a7a',
  rugB: '#c8a060',
  curt: '#c8a060',
};
const BELOW_ROOMS = [
  {
    n: 'Crew Quarters',
    x: 1,
    z: 1,
    W: 7,
    D: 12,
    st: SHIPWOOD,
    doors: { right: [[8, 9]] },
    win: {},
    ports: { left: [[3], [9]], back: [[3.5]] },
    lights: [
      [0, 2.4, 2],
      [0, 2.4, 6.5],
      [0, 2.4, 11],
    ],
    rugs: [[2.6, 4.4, 1, 11.4]],
  },
  {
    n: 'Quartermaster',
    x: 9,
    z: 1,
    W: 6,
    D: 5,
    st: Object.assign({}, SHIPWOOD, { wall: '#8a6038', wall2: '#946a40' }),
    doors: { front: [[3, 4]] },
    win: {},
    ports: { left: [[2.5]] },
    lights: [
      [0, 2.4, 1.2],
      [5.2, 2.4, 0],
    ],
    shelves: true,
  },
  {
    n: 'Gangway',
    x: 9,
    z: 7,
    W: 6,
    D: 6,
    st: SHIPWOOD,
    doors: { back: [[3, 4]], left: [[2, 3]], right: [[2, 3]] },
    win: {},
    ports: { back: [[1.4]] },
    lights: [
      [5.2, 2.4, 0],
      [0, 2.4, 4.6],
    ],
  },
  {
    n: 'Training Room',
    x: 16,
    z: 1,
    W: 7,
    D: 12,
    st: {
      wall: '#4a5468',
      wall2: '#525d72',
      trim: '#2e3444',
      floor: '#6a7488',
      rug: '#2a5a8a',
      rugB: '#c8a060',
      curt: '#c8a060',
    },
    mats: true,
    doors: { left: [[8, 9]] },
    win: {},
    ports: { back: [[1.5], [5.5]] },
    lights: [
      [0, 2.4, 2],
      [0, 2.4, 5.5],
      [3.5, 2.4, 0],
    ],
    racks: true,
  },
];
// #region bunks (two-tier), the counter, crates, the simulator, the ladder up
/* bunks (two-tier), the counter, crates, the simulator, the ladder up */
Object.assign(HOME_TILE, {
  '[': (a, K, X, Z) => {
    const B = K.box,
      wd = '#6a4428',
      wl = '#8a5a32';
    for (const [x, z] of [
      [0.08, 0.05],
      [0.82, 0.05],
      [0.08, 1.85],
      [0.82, 1.85],
    ])
      B(a, X + x, X + x + 0.1, 0, 2.4, Z + z, Z + z + 0.1, wd, wl);
    for (const y of [0.35, 1.45]) {
      B(a, X + 0.1, X + 0.9, y, y + 0.14, Z + 0.08, Z + 1.92, wd, wl);
      B(a, X + 0.14, X + 0.86, y + 0.14, y + 0.32, Z + 0.1, Z + 1.9, '#d8d0c0', '#e8e4d8');
      B(a, X + 0.18, X + 0.82, y + 0.32, y + 0.42, Z + 0.14, Z + 0.5, '#f4f0e6', '#ffffff');
      B(a, X + 0.14, X + 0.86, y + 0.28, y + 0.4, Z + 0.65, Z + 1.9, '#5a6a8a', '#6a7a9a');
    }
    for (let y = 0.6; y < 1.5; y += 0.25) K.box(a, X + 0.82, X + 0.9, y, y + 0.05, Z + 1.88, Z + 1.95, wl, wl);
    return X + Z + 1.6;
  },
  ']': () => {},
  '_': (a, K, X, Z, nb) => {
    const l = nb(-1, 0) === '_' ? 0 : 0.04,
      r = nb(1, 0) === '_' ? 1 : 0.96;
    K.box(a, X + l, X + r, 0, 0.95, Z + 0.15, Z + 0.85, '#6a4428', '#a8703a');
    K.box(a, X + l - 0.02, X + r + 0.02, 0.95, 1.04, Z + 0.1, Z + 0.9, '#8a5a32', '#c8904a');
    K.q(
      a,
      [
        [X + l + 0.08, 0.15, Z + 0.86],
        [X + r - 0.08, 0.15, Z + 0.86],
        [X + r - 0.08, 0.8, Z + 0.86],
        [X + l + 0.08, 0.8, Z + 0.86],
      ],
      '#7a4a24'
    );
    const k = Math.round(X) % 3;
    if (k === 0) {
      for (const [dx, c] of [
        [0.25, '#e8402a'],
        [0.45, '#3a8ae0'],
        [0.65, '#3ac85a'],
      ])
        K.cyl(a, X + dx, Z + 0.5, 0.06, 1.04, 1.24, c, pShade(c, 0.3));
    } else if (k === 1) {
      K.box(a, X + 0.25, X + 0.75, 1.04, 1.1, Z + 0.3, Z + 0.7, '#e8e0c0', '#f4ead0');
    } else {
      K.cyl(a, X + 0.5, Z + 0.5, 0.13, 1.04, 1.2, '#c8a050', '#e8c878');
    }
  },
  '%': (a, K, X, Z) => {
    K.box(a, X + 0.08, X + 0.92, 0, 0.8, Z + 0.08, Z + 0.92, '#a8703a', '#c8904a');
    a.L([K.P(X + 0.08, 0.4, Z + 0.92), K.P(X + 0.92, 0.4, Z + 0.92)], 0.6, '#7a4a24');
    a.L([K.P(X + 0.92, 0.4, Z + 0.08), K.P(X + 0.92, 0.4, Z + 0.92)], 0.6, '#6a3a1c');
    K.cyl(a, X + 0.5, Z + 0.5, 0.25, 0.8, 1.4, '#8a5a32', '#a8703a');
    for (const y of [0.9, 1.3]) a.L([K.P(X + 0.25, y, Z + 0.5), K.P(X + 0.75, y, Z + 0.5)], 0.5, '#5a5a64');
  },
  '&': (a, K, X, Z) => {
    K.cyl(a, X + 0.5, Z + 0.5, 0.42, 0, 0.25, '#8a7040', '#c8a050');
    K.cyl(a, X + 0.5, Z + 0.5, 0.3, 0.25, 0.5, '#5a4a30', '#a88a50');
    K.cyl(a, X + 0.5, Z + 0.5, 0.1, 0.5, 1.0, '#c8a050', '#e8c878');
    const [x, y] = K.P(X + 0.5, 1.45, Z + 0.5);
    a.P(
      [
        [x, y - 7],
        [x + 3.4, y],
        [x, y + 5],
        [x - 3.4, y],
      ],
      '#5ac8e8'
    );
    a.P(
      [
        [x, y - 7],
        [x + 3.4, y],
        [x, y],
      ],
      '#9ae8ff'
    );
    a.P(
      [
        [x - 3.4, y],
        [x, y + 5],
        [x, y],
      ],
      '#3a98c8'
    );
  },
  'U': (a, K, X, Z) => {
    const B = K.box;
    for (const x of [0.12, 0.88]) B(a, X + x - 0.05, X + x + 0.05, 0, 4.4, Z + 0.55, Z + 0.65, '#8a6a3a', '#c8a060');
    for (let y = 0.3; y < 4.3; y += 0.32)
      B(a, X + 0.12, X + 0.88, y, y + 0.06, Z + 0.57, Z + 0.63, '#a8884a', '#c8a060');
    return X + Z + 0.9;
  },
});
// #endregion
// #region the shell extras: portholes, lanterns on brackets, the quartermaster's…
/* the shell extras: portholes, lanterns on brackets, the quartermaster's shelves, the training room's mats and weapon racks */
function belowDeco(a, K, v, R) {
  const { P, q, wz, wx } = K,
    S = R.st,
    sh = pShade;
  /* round things on a wall are drawn on the wall's own plane, so they lean with the room */
  const disk = (left, u, y, r, c, du = 0, dy = 0) => {
    const pts = [];
    for (let k = 0; k < 24; k++) {
      const th = (k * Math.PI) / 12,
        uu = u + du + Math.cos(th) * r,
        yy = y + dy + Math.sin(th) * r;
      pts.push(left ? P(0, yy, uu) : P(uu, yy, 0));
    }
    a.P(pts, c);
  };
  const port = (left, u) => {
    disk(left, u, 2.1, 0.5, '#c8a050');
    disk(left, u, 2.1, 0.4, '#7a5a2a');
    disk(left, u, 2.1, 0.33, '#8ac0e8');
    disk(left, u, 2.1, 0.13, '#d8ecf8', -0.1, 0.1);
    for (let k = 0; k < 4; k++) {
      const th = (k * Math.PI) / 2 + 0.4,
        uu = u + Math.cos(th) * 0.45,
        yy = 2.1 + Math.sin(th) * 0.45;
      const [x, y] = left ? P(0, yy, uu) : P(uu, yy, 0);
      a.R(x - 0.4, y - 0.4, 0.8, 0.8, '#f4d888');
    }
  };
  for (const [u] of R.ports.back || []) port(false, u);
  for (const [u] of R.ports.left || []) port(true, u);
  for (const [X, Y, Z] of R.lights) {
    const [x, y] = P(X, Y, Z);
    a.R(x - 0.5, y - 3, 1, 3, '#3a3028');
    a.R(x - 1.6, y, 3.2, 3.6, '#3a3028');
    a.R(x - 1.1, y + 0.5, 2.2, 2.6, '#ffd88a');
  }
  if (R.shelves) {
    wz(a, 0.3, 5.7, 1.3, 3.0, sh(S.trim, -0.1));
    for (const y of [1.45, 2.2]) {
      wz(a, 0.3, 5.7, y, y + 0.08, sh(S.trim, 0.3));
      const cols = ['#e8402a', '#3a8ae0', '#3ac85a', '#c8a040', '#a84ac8', '#e8e0d0'];
      for (let i = 0, x = 0.45; x < 5.5; x += 0.28, i++) {
        const c = cols[i % 6],
          h = 0.32 + (i % 2) * 0.1;
        wz(a, x, x + 0.16, y + 0.08, y + 0.08 + h, c);
        wz(a, x + 0.04, x + 0.12, y + 0.08 + h, y + 0.18 + h, '#e8e0c0');
      }
    }
    wz(a, 1.4, 4.6, 3.05, 3.45, sh(S.trim, -0.3));
    wz(a, 1.5, 4.5, 3.1, 3.4, '#c8a060');
  }
  if (R.mats) {
    for (let z = 0.5; z < R.D - 0.5; z += 1.5)
      for (let x = 0.5; x < R.W - 0.5; x += 1.5) {
        const c = ((x + z) / 1.5) % 2 ? '#2a5a8a' : '#3a6a9a';
        q(
          a,
          [
            [x, 0, z],
            [x + 1.4, 0, z],
            [x + 1.4, 0, z + 1.4],
            [x, 0, z + 1.4],
          ],
          c
        );
        q(
          a,
          [
            [x + 0.1, 0, z + 0.1],
            [x + 1.3, 0, z + 0.1],
            [x + 1.3, 0, z + 1.3],
            [x + 0.1, 0, z + 1.3],
          ],
          sh(c, 0.08)
        );
      }
  }
  if (R.racks) {
    for (const z0 of [3.2, 6.8, 10.4]) {
      wx(a, z0, z0 + 1.6, 1.0, 1.1, '#6a4428');
      wx(a, z0, z0 + 1.6, 2.6, 2.7, '#6a4428');
      for (let i = 0; i < 4; i++) {
        const z = z0 + 0.25 + i * 0.38;
        a.L([P(0, 0.95, z), P(0, 2.8, z)], 0.9, ['#b8c2cc', '#8a5a32', '#b8c2cc', '#c8a050'][i]);
      }
    }
    wz(a, 4.6, 6.6, 1.6, 2.9, '#e8e0d0');
    for (const [r, c] of [
      [0.55, '#c83a2a'],
      [0.38, '#e8e0d0'],
      [0.2, '#c83a2a'],
    ])
      disk(false, 5.6, 2.25, r, c);
  }
}
hook(
  'homePaint',
  'v3.191: the shell extras: portholes, lanterns on…',
  hp0 =>
    function (R) {
      if (!R.ports) return hp0(R);
      const hd = isoShell;
      isoShell = function (a, K, v, S, o) {
        hd(a, K, v, S, o);
        belowDeco(a, K, v, R);
      };
      try {
        return hp0(R);
      } finally {
        isoShell = hd;
      }
    }
);
MAPS.ship_below.isoHome = true;
MAPS.ship_below.isoRooms = BELOW_ROOMS;
{
  const hs4 = hrScene;
  hrScene = () => hs4() || !!(S && S.scene === 'castle' && IM && IM.id === 'ship_below');
}
hook(
  'czActive',
  'v3.191: the shell extras: portholes, lanterns on…',
  ca4 =>
    function () {
      if (S && S.scene === 'castle' && IM && IM.id === 'ship_below') return false;
      return ca4();
    }
);
// #endregion
// #region the ladder: climb up it out of sight before the deck appears; come down it…
/* the ladder: climb up it out of sight before the deck appears; come down it when you arrive */
hook(
  'enterInterior',
  'v3.191: the ladder: climb up it out of sight before the…',
  eiB =>
    function (id, pos) {
      if (IM && IM.id === 'ship_below' && id === 'ship_top' && !S._ladGo && S.scene === 'castle') {
        if (!S._lad) S._lad = { t0: S.t, dir: 1, args: [id, pos] };
        return;
      }
      const from = IM && IM.id,
        r = eiB.apply(this, arguments);
      if (id === 'ship_below' && from === 'ship_top') S._lad = { t0: S.t, dir: -1 };
      return r;
    }
);
hook(
  'castleUpdate',
  'v3.191: the ladder: climb up it out of sight before the…',
  cuB =>
    function (dt) {
      if (IM && IM.id === 'ship_below' && S._lad) {
        const L = S._lad;
        if (S.t - L.t0 >= 1) {
          S._lad = null;
          if (L.dir > 0) {
            S._ladGo = true;
            try {
              enterInterior(...L.args);
            } finally {
              S._ladGo = false;
            }
          }
        }
        return;
      }
      return cuB.apply(this, arguments);
    }
);
// #endregion
