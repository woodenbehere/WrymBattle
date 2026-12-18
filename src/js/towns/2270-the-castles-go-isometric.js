/* ================= v3.195: the castles go isometric — Valemont, the Royal Hall of Ironhold and Castle Arcanum, room by room ================= */
// #region doorways are read from the walls around each room
/* doorways are read from the walls around each room */
function autoScan(R) {
  const G = CASTLE,
    open = ch => !!ch && !'#`K'.includes(ch) && !WALL_ISO[ch],
    runs = (n, at) => {
      const o = [];
      let s = -1;
      for (let i = 0; i <= n; i++) {
        const k = i < n && open(at(i));
        if (k && s < 0) s = i;
        if (!k && s >= 0) {
          o.push([s, i]);
          s = -1;
        }
      }
      return o;
    };
  const d = {
      back: runs(R.W, i => (G[R.z - 1] || [])[R.x + i]),
      left: runs(R.D, i => (G[R.z + i] || [])[R.x - 1]),
      front: runs(R.W, i => (G[R.z + R.D] || [])[R.x + i]),
      right: runs(R.D, i => (G[R.z + i] || [])[R.x + R.W]),
    },
    wide = r => r[1] - r[0] >= 3;
  /* a wide opening is an archway you can see through; a wide opening at the front needs no doormat */
  R.arch = { back: d.back.filter(wide), left: d.left.filter(wide) };
  R.doors = {
    back: d.back.filter(r => !wide(r)),
    left: d.left.filter(r => !wide(r)),
    front: d.front.filter(r => !wide(r)),
    right: d.right.filter(r => !wide(r)),
  };
  R.win = R.win || {};
}
function isoArches(a, K, R) {
  const sh = pShade,
    S = R.st;
  for (const [u0, u1] of (R.arch && R.arch.back) || []) {
    K.wz(a, u0 - 0.12, u1 + 0.12, 0, 2.95, sh(S.trim, -0.2));
    K.wz(a, u0, u1, 0, 2.8, sh(S.wall, -0.38));
    K.wz(a, u0, u1, 0, 0.55, sh(S.floor, -0.18));
    K.wz(a, u0, u1, 0.55, 0.62, sh(S.trim, -0.3));
  }
  for (const [u0, u1] of (R.arch && R.arch.left) || []) {
    K.wx(a, u0 - 0.12, u1 + 0.12, 0, 2.95, sh(S.trim, -0.28));
    K.wx(a, u0, u1, 0, 2.8, sh(S.wall, -0.45));
    K.wx(a, u0, u1, 0, 0.55, sh(S.floor, -0.25));
    K.wx(a, u0, u1, 0.55, 0.62, sh(S.trim, -0.36));
  }
}
// #endregion
// #region flat things on the floor go into the room's shell
/* flat things on the floor go into the room's shell */
const FLOOR_ISO = {
  r: (a, K, X, Z, nb) => {
    const rc = c => 'rTE'.includes(c),
      q = (x0, x1, c) =>
        K.q(
          a,
          [
            [X + x0, 0, Z],
            [X + x1, 0, Z],
            [X + x1, 0, Z + 1],
            [X + x0, 0, Z + 1],
          ],
          c
        );
    q(0, 1, '#a82a2a');
    if (!rc(nb(-1, 0))) q(0, 0.12, '#d8a840');
    if (!rc(nb(1, 0))) q(0.88, 1, '#d8a840');
    K.q(
      a,
      [
        [X + 0.45, 0, Z + 0.4],
        [X + 0.55, 0, Z + 0.4],
        [X + 0.55, 0, Z + 0.6],
        [X + 0.45, 0, Z + 0.6],
      ],
      '#8a1e1e'
    );
  },
  E: (a, K, X, Z) => {
    const q = (m, c) =>
      K.q(
        a,
        [
          [X + m, 0, Z + m],
          [X + 1 - m, 0, Z + m],
          [X + 1 - m, 0, Z + 1 - m],
          [X + m, 0, Z + 1 - m],
        ],
        c
      );
    q(0.08, '#d8a840');
    q(0.14, '#a82a2a');
    K.q(
      a,
      [
        [X + 0.45, 0, Z + 0.3],
        [X + 0.55, 0, Z + 0.3],
        [X + 0.55, 0, Z + 0.7],
        [X + 0.45, 0, Z + 0.7],
      ],
      '#ffd34a'
    );
  },
  A: (a, K, X, Z, nb) => {
    const c = '#9a7ae8',
      L = (x0, z0, x1, z1) => a.L([K.P(X + x0, 0, Z + z0), K.P(X + x1, 0, Z + z1)], 0.6, c);
    if (nb(0, -1) !== 'A') L(0.1, 0.1, 0.9, 0.1);
    if (nb(0, 1) !== 'A') L(0.1, 0.9, 0.9, 0.9);
    if (nb(-1, 0) !== 'A') L(0.1, 0.1, 0.1, 0.9);
    if (nb(1, 0) !== 'A') L(0.9, 0.1, 0.9, 0.9);
    L(0.5, 0.25, 0.5, 0.75);
    L(0.25, 0.5, 0.75, 0.5);
  },
};
function isoFloorDecals(a, K, R) {
  const G = CASTLE;
  for (let z = 0; z < R.D; z++)
    for (let x = 0; x < R.W; x++) {
      const ch = G[R.z + z] && G[R.z + z][R.x + x],
        fn = FLOOR_ISO[ch];
      if (fn) fn(a, K, x, z, (dx, dz) => (G[R.z + z + dz] || [])[R.x + x + dx]);
    }
}
function isoBed(a, K, X, Z, nb, head, roy) {
  if (nb(-1, 0) === head) return;
  let w = 1;
  while (nb(w, 0) === head) w++;
  const B = K.box,
    x0 = X + 0.06,
    x1 = X + w - 0.06,
    wood = roy ? '#6a3a1c' : '#5a3418',
    top = roy ? '#d8a840' : '#8a5a2a',
    sheet = roy ? '#7a48b0' : '#3858c0';
  /* v3.215: the headboard stands at the back, so it is drawn first and the pillows and covers sit in front of it */
  if (roy) {
    for (const x of [x0, x1 - 0.12]) B(a, x, x + 0.12, 0, 1.9, Z + 0.04, Z + 0.18, '#d8a840', '#f2d070');
  }
  B(a, x0 + (roy ? 0.12 : 0), x1 - (roy ? 0.12 : 0), 0, roy ? 1.6 : 1.2, Z + 0.04, Z + 0.18, wood, top);
  if (roy) {
    K.q(
      a,
      [
        [x0 + 0.25, 0.7, Z + 0.181],
        [x1 - 0.25, 0.7, Z + 0.181],
        [x1 - 0.25, 1.4, Z + 0.181],
        [x0 + 0.25, 1.4, Z + 0.181],
      ],
      sh8(wood)
    );
    K.disc && a.L([K.P((x0 + x1) / 2, 1.25, Z + 0.182), K.P((x0 + x1) / 2, 0.85, Z + 0.182)], 0.6, '#d8a840');
  }
  B(a, x0, x1, 0, 0.4, Z + 0.18, Z + 1.9, wood, sh8(wood));
  B(a, x0 + 0.05, x1 - 0.05, 0.4, 0.55, Z + 0.2, Z + 1.85, '#e8e8f0', '#f4f4f8');
  for (let i = 0; i < w; i++) B(a, X + i + 0.2, X + i + 0.8, 0.55, 0.72, Z + 0.24, Z + 0.62, '#e8e8f0', '#ffffff');
  B(a, x0 + 0.05, x1 - 0.05, 0.4, 0.64, Z + 0.75, Z + 1.85, sheet, pShade(sheet, 0.25));
  B(a, x0 + 0.05, x1 - 0.05, 0.64, 0.66, Z + 0.75, Z + 0.85, pShade(sheet, 0.4));
  B(a, x0, x1, 0, 0.75, Z + 1.84, Z + 1.96, wood, top);
  if (roy) {
    for (const x of [x0, x1 - 0.12]) B(a, x, x + 0.12, 0, 1.0, Z + 1.84, Z + 1.96, '#d8a840', '#f2d070');
  }
  return X + Z + w / 2 + 1;
}
const sh8 = c => pShade(c, 0.18);
Object.assign(HOME_TILE, {
  P: (a, K, X, Z) => {
    K.cyl(a, X + 0.5, Z + 0.5, 0.34, 0, 0.25, '#8a8478', '#a8a090');
    K.cyl(a, X + 0.5, Z + 0.5, 0.26, 0.25, 3.35, '#c8c0b0', '#e0d8c8');
    K.box(a, X + 0.12, X + 0.88, 3.35, 3.6, Z + 0.12, Z + 0.88, '#a8a090', '#c8c0b0');
  },
  T: (a, K, X, Z) => {
    const B = K.box;
    B(a, X + 0.1, X + 0.9, 0, 0.15, Z + 0.05, Z + 0.95, '#7a5a18', '#a88030');
    B(a, X + 0.15, X + 0.85, 0.15, 0.6, Z + 0.25, Z + 0.85, '#7a5a18', '#a82a2a');
    B(a, X + 0.15, X + 0.85, 0.15, 2.1, Z + 0.1, Z + 0.28, '#a88030', '#f2d070');
    B(a, X + 0.22, X + 0.78, 0.75, 1.9, Z + 0.28, Z + 0.29, '#a82a2a');
    for (const x of [0.12, 0.8]) B(a, X + x, X + x + 0.08, 0.15, 0.95, Z + 0.28, Z + 0.85, '#a88030', '#f2d070');
    K.disc(a, X + 0.5, 2.1, Z + 0.18, 0.12, '#f2d070');
    const [px, py] = K.P(X + 0.5, 2.25, Z + 0.18);
    a.E(px, py, 1.4, 1.4, '#e8402a');
  },
  Q: (a, K, X, Z, nb) => isoBed(a, K, X, Z, nb, 'Q', true),
  B: (a, K, X, Z, nb) => isoBed(a, K, X, Z, nb, 'B', false),
  K: (a, K, X, Z) => {
    const B = K.box;
    B(a, X + 0.05, X + 0.95, 1.0, 1.08, Z, Z + 0.22, '#5a3418', '#7a4a24');
    B(a, X + 0.05, X + 0.95, 0.2, 0.28, Z, Z + 0.3, '#5a3418', '#7a4a24');
    for (const u of [0.22, 0.5, 0.78]) {
      B(a, X + u - 0.03, X + u + 0.03, 0.28, 2.0, Z + 0.12, Z + 0.18, '#c8c8d8', '#ffffff');
      B(a, X + u - 0.1, X + u + 0.1, 0.6, 0.66, Z + 0.1, Z + 0.2, '#d8a840');
    }
  },
  c: (a, K, X, Z, nb, tx, ty) => isoChest(a, K, X, Z, false),
  C: (a, K, X, Z) => isoChest(a, K, X, Z, true),
});
function isoChest(a, K, X, Z, gr) {
  const B = K.box,
    R = ISO_PR || HOME_CUR || {},
    op = S.flags && S.flags.chests[chestKey(R.x + X, R.z + Z)],
    w = gr ? '#c89a3a' : '#8a5a2a',
    band = gr ? '#f2d070' : '#5a3418';
  B(a, X + 0.12, X + 0.88, 0, 0.5, Z + 0.2, Z + 0.8, w, sh8(w));
  B(a, X + 0.45, X + 0.55, 0, 0.5, Z + 0.8, Z + 0.81, band);
  B(a, X + 0.12, X + 0.88, 0.3, 0.34, Z + 0.8, Z + 0.81, band);
  if (op) {
    B(a, X + 0.14, X + 0.86, 0.5, 0.51, Z + 0.22, Z + 0.78, '#1a1008');
    B(a, X + 0.12, X + 0.88, 0.5, 1.0, Z + 0.16, Z + 0.22, w, band);
  } else {
    B(a, X + 0.1, X + 0.9, 0.5, 0.68, Z + 0.18, Z + 0.82, gr ? '#d8a840' : '#a8703a', sh8(gr ? '#d8a840' : '#a8703a'));
    B(a, X + 0.44, X + 0.56, 0.36, 0.5, Z + 0.82, Z + 0.83, '#ffd34a');
  }
}
// #endregion
// #region a chest opened or a door unlocked: repaint the rooms
/* a chest opened or a door unlocked: repaint the rooms */
{
  const dct = drawCastleTex;
  let sig = '';
  drawCastleTex = function () {
    const r = dct.apply(this, arguments);
    if (IM && IM.isoRooms && IM.isoRooms[0].scan) {
      const s = CASTLE.map(r => r.join('')).join('') + JSON.stringify(S.flags.chests || {});
      if (s !== sig) {
        sig = s;
        HOMEART = {};
      }
    }
    return r;
  };
}
AUTO_ST.castle = {
  wall: '#8a8a96',
  wall2: '#8a8a96',
  trim: '#5a5a6a',
  floor: '#b4ab98',
  rug: '#a82a2a',
  rugB: '#d8a840',
  curt: '#a82a2a',
};
AUTO_ST.ironhall = {
  wall: '#5e5862',
  wall2: '#5e5862',
  trim: '#3e3a46',
  floor: '#4a4652',
  rug: '#a82a2a',
  rugB: '#d8a840',
  curt: '#a84a2a',
};
AUTO_ST.arcanum = {
  wall: '#7a7090',
  wall2: '#7a7090',
  trim: '#4a4060',
  floor: '#b4ab98',
  rug: '#5a3a8a',
  rugB: '#d8a840',
  curt: '#5a3a8a',
};
function autoCastle(id, st, checker) {
  const M = MAPS[id];
  if (!M || M.isoHome) return;
  M.isoHome = true;
  M.isoRooms = M.rooms.map(r => ({
    n: r.n + (M.rooms.filter(q => q.n === r.n).length > 1 ? ' ' + r.x0 : ''),
    auto: true,
    scan: true,
    stone: true,
    checker,
    x: r.x0,
    z: r.y0,
    W: r.x1 - r.x0 + 1,
    D: r.y1 - r.y0 + 1,
    st,
    doors: {},
    win: {},
  }));
}
autoCastle('castle', AUTO_ST.castle, ['#b4ab98', '#a89f8c']);
autoCastle('ironhall', AUTO_ST.ironhall, ['#4a4652', '#3e3a46']);
autoCastle('arcanum', AUTO_ST.arcanum, ['#b4ab98', '#a49cb0']);
// #endregion
