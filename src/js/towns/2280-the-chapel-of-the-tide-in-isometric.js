/* ================= v3.196: the Chapel of the Tide in isometric ================= */
let ISO_PR = null;
const CHAPEL_GLASS = ['#e83a3a', '#3a6ae8', '#ffd34a', '#3ab86a', '#b048d8', '#86e0ff'];
function chapelIsoPaint(a, K, v) {
  const { P, wz, wx } = K,
    G = CHAPEL_GLASS;
  /* the rose window high over the altar, and two tall lancets either side */
  const cx = 5.5,
    cy = 2.62,
    rr = 0.78;
  wz(a, cx - rr - 0.08, cx + rr + 0.08, cy - rr * 1.1 - 0.08, cy + rr * 1.1 + 0.08, '#e8e2d4');
  const ring = (r, col, s0, s1) => {
    const pts = [[cx, cy]];
    for (let i = 0; i <= 8; i++) {
      const t = s0 + ((s1 - s0) * i) / 8;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r * 1.1]);
    }
    a.P(
      pts.map(([x, y]) => P(x, y, 0)),
      col
    );
  };
  {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const t = (i / 24) * Math.PI * 2;
      pts.push(P(cx + Math.cos(t) * (rr + 0.07), cy + Math.sin(t) * (rr + 0.07) * 1.1, 0));
    }
    a.P(pts, '#5a5a6a');
  }
  for (let s = 0; s < 8; s++) {
    const s0 = (s * Math.PI) / 4,
      s1 = s0 + Math.PI / 4;
    ring(rr, G[(s + 2) % 6], s0, s1);
    ring(rr * 0.68, G[s % 6], s0, s1);
  }
  ring(rr * 0.36, '#ffd34a', 0, Math.PI * 2);
  ring(rr * 0.16, '#ffffff', 0, Math.PI * 2);
  for (let s = 0; s < 8; s++) {
    const t = (s * Math.PI) / 4;
    a.L(
      [
        P(cx + Math.cos(t) * rr * 0.36, cy + Math.sin(t) * rr * 0.4, 0),
        P(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr * 1.1, 0),
      ],
      0.35,
      '#3a3a4a'
    );
  }
  const lancet = (f, u0, u1, y0, y1) => {
    f(u0 - 0.07, u1 + 0.07, y0 - 0.07, y1 + 0.07, '#5a5a6a');
    const n = 4,
      w = (u1 - u0) / 2;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < 2; i++)
        f(u0 + i * w, u0 + (i + 1) * w, y0 + (j * (y1 - y0)) / n, y0 + ((j + 1) * (y1 - y0)) / n, G[(i * 3 + j) % 6]);
    f((u0 + u1) / 2 - 0.02, (u0 + u1) / 2 + 0.02, y0, y1, '#3a3a4a');
    for (let j = 1; j < n; j++) f(u0, u1, y0 + (j * (y1 - y0)) / n - 0.02, y0 + (j * (y1 - y0)) / n + 0.02, '#3a3a4a');
  };
  const fz = (u0, u1, y0, y1, c) => wz(a, u0, u1, y0, y1, c),
    fx = (u0, u1, y0, y1, c) => wx(a, u0, u1, y0, y1, pShade(c, -0.06));
  lancet(fz, 1.05, 1.7, 1.35, 3.15);
  lancet(fz, 9.3, 9.95, 1.35, 3.15);
  for (const z of [3, 6, 9]) lancet(fx, z - 0.32, z + 0.32, 1.45, 2.85);
  /* red carpet up the aisle and the altar step */
  K.q(
    a,
    [
      [5.12, 0, 2.2],
      [5.88, 0, 2.2],
      [5.88, 0, 12],
      [5.12, 0, 12],
    ],
    '#8a1a2a'
  );
  K.q(
    a,
    [
      [5.2, 0, 2.2],
      [5.8, 0, 2.2],
      [5.8, 0, 12],
      [5.2, 0, 12],
    ],
    '#a82a3a'
  );
  for (const x of [5.12, 5.82])
    K.q(
      a,
      [
        [x, 0, 2.2],
        [x + 0.06, 0, 2.2],
        [x + 0.06, 0, 12],
        [x, 0, 12],
      ],
      '#e8c048'
    );
  K.q(
    a,
    [
      [1, 0, 1.92],
      [10, 0, 1.92],
      [10, 0, 2.08],
      [1, 0, 2.08],
    ],
    '#8a1a2a'
  );
}
function chapelPiece(a, K, X, Z, tx, ty) {
  const B = K.box,
    sh = pShade;
  if (ty === 2 && tx === 5) {
    /* tabernacle on its shelf, the sanctuary lamp beside it */
    B(a, X + 0.2, X + 2.8, 0, 1.0, Z, Z + 0.45, '#c8bfae', '#f4f0e6');
    B(a, X + 0.15, X + 2.85, 1.0, 1.06, Z, Z + 0.5, '#e8c048');
    B(a, X + 1.2, X + 1.8, 1.06, 1.75, Z + 0.04, Z + 0.44, '#b88a30', '#f2d070');
    K.q(
      a,
      [
        [X + 1.25, 1.12, Z + 0.45],
        [X + 1.48, 1.12, Z + 0.45],
        [X + 1.48, 1.68, Z + 0.45],
        [X + 1.25, 1.68, Z + 0.45],
      ],
      '#d8a840'
    );
    K.q(
      a,
      [
        [X + 1.52, 1.12, Z + 0.45],
        [X + 1.75, 1.12, Z + 0.45],
        [X + 1.75, 1.68, Z + 0.45],
        [X + 1.52, 1.68, Z + 0.45],
      ],
      '#d8a840'
    );
    B(a, X + 1.45, X + 1.55, 1.75, 2.1, Z + 0.2, Z + 0.28, '#d8a840', '#f2d070');
    B(a, X + 1.36, X + 1.64, 1.9, 1.96, Z + 0.2, Z + 0.28, '#d8a840', '#f2d070');
    a.L([K.P(X + 2.4, 2.6, Z + 0.3), K.P(X + 2.4, 1.95, Z + 0.3)], 0.4, '#a87a28');
    B(a, X + 2.3, X + 2.5, 1.6, 1.95, Z + 0.2, Z + 0.4, '#7a0a12', '#d8a840');
    return X + Z + 1;
  }
  if (ty === 3 && tx === 5) {
    /* the altar */
    B(a, X + 0.1, X + 2.9, 0, 0.95, Z + 0.1, Z + 0.9, '#d8d0c0', '#f4f0e6');
    K.q(
      a,
      [
        [X + 0.1, 0.95, Z + 0.91],
        [X + 2.9, 0.95, Z + 0.91],
        [X + 2.9, 0.7, Z + 0.91],
        [X + 0.1, 0.7, Z + 0.91],
      ],
      '#ffffff'
    );
    K.q(
      a,
      [
        [X + 0.1, 0.7, Z + 0.91],
        [X + 2.9, 0.7, Z + 0.91],
        [X + 2.9, 0.66, Z + 0.91],
        [X + 0.1, 0.66, Z + 0.91],
      ],
      '#e8c048'
    );
    K.q(
      a,
      [
        [X + 1.35, 0.12, Z + 0.91],
        [X + 1.65, 0.12, Z + 0.91],
        [X + 1.65, 0.62, Z + 0.91],
        [X + 1.35, 0.62, Z + 0.91],
      ],
      '#b8302a'
    );
    K.q(
      a,
      [
        [X + 1.46, 0.18, Z + 0.92],
        [X + 1.54, 0.18, Z + 0.92],
        [X + 1.54, 0.58, Z + 0.92],
        [X + 1.46, 0.58, Z + 0.92],
      ],
      '#e8c048'
    );
    K.q(
      a,
      [
        [X + 1.38, 0.42, Z + 0.92],
        [X + 1.62, 0.42, Z + 0.92],
        [X + 1.62, 0.48, Z + 0.92],
        [X + 1.38, 0.48, Z + 0.92],
      ],
      '#e8c048'
    );
    for (const x of [0.45, 2.55]) {
      K.cyl(a, X + x, Z + 0.5, 0.06, 0.95, 1.0, '#c8a040', '#e8c048');
      K.cyl(a, X + x, Z + 0.5, 0.035, 1.0, 1.4, '#f4f0e6', '#ffffff');
    }
    return X + Z + 1.6;
  }
  if ((ty === 6 || ty === 8 || ty === 10) && ((tx >= 2 && tx <= 4) || (tx >= 8 && tx <= 10))) {
    /* one seat-width of pew; the people sitting in it stay behind its back */
    const l = tx === 2 || tx === 8,
      r = tx === 4 || tx === 10,
      x0 = X + (l ? 0.06 : 0),
      x1 = X + (r ? 0.94 : 1),
      w = '#6a4220';
    B(a, x0, x1, 0.06, 0.14, Z + 0.05, Z + 0.25, '#5a3418', '#6a4220');
    B(a, x0, x1, 0.42, 0.52, Z + 0.3, Z + 0.78, w, '#8a5a2a');
    B(a, x0, x1, 0, 1.15, Z + 0.78, Z + 0.9, '#5a3418', '#8a5a2a');
    if (l) B(a, x0, x0 + 0.08, 0, 0.8, Z + 0.25, Z + 0.9, '#3a2010', '#6a4220');
    if (r) B(a, x1 - 0.08, x1, 0, 0.8, Z + 0.25, Z + 0.9, '#3a2010', '#6a4220');
    return X + Z + 1.2;
  }
  if (ty === 12 && tx === 9) {
    /* the confessional: curtains either side, Father Anselm's door in the middle */
    B(a, X, X + 3, 0, 2.7, Z + 0.05, Z + 1.95, '#4a2a10', '#8a5a2a');
    B(a, X - 0.04, X + 3.04, 2.7, 2.85, Z, Z + 2, '#6a3e1a', '#a8703a');
    for (const [i, cur] of [
      [0, 1],
      [1, 0],
      [2, 1],
    ]) {
      const u0 = X + i + 0.15,
        u1 = X + i + 0.85,
        f = (a0, a1, y0, y1, c) =>
          K.q(
            a,
            [
              [a0, y0, Z + 1.96],
              [a1, y0, Z + 1.96],
              [a1, y1, Z + 1.96],
              [a0, y1, Z + 1.96],
            ],
            c
          );
      f(u0 - 0.04, u1 + 0.04, 0, 2.25, '#2a1808');
      if (cur) {
        f(u0, u1, 0.05, 2.2, '#7a1a2a');
        for (let k = u0 + 0.08; k < u1; k += 0.18) f(k, k + 0.05, 0.05, 2.2, '#a82a3a');
        f(u0, u1, 2.14, 2.2, '#e8c048');
      } else {
        f(u0, u1, 0.05, 2.2, '#5a3418');
        f(u0 + 0.06, u0 + 0.32, 0.15, 2.05, '#8a5a2a');
        f(u0 + 0.38, u1 - 0.06, 0.15, 2.05, '#8a5a2a');
        f(u0 + 0.33, u0 + 0.37, 1.0, 1.75, '#e8c048');
        f(u0 + 0.25, u0 + 0.45, 1.5, 1.56, '#e8c048');
      }
    }
    const [lx, ly] = K.P(X + 1.5, 2.45, Z + 1.97);
    a.E(lx, ly, 1.4, 1.4, '#ff4a4a');
    B(a, X + 1.47, X + 1.53, 2.85, 3.3, Z + 0.9, Z + 1, '#e8c048');
    B(a, X + 1.35, X + 1.65, 3.1, 3.16, Z + 0.9, Z + 1, '#e8c048');
    return X + Z + 3;
  }
  if (ty === 13 && tx === 5) {
    /* the holy water font */
    K.cyl(a, X + 0.5, Z + 0.5, 0.22, 0, 0.1, '#7a7a8a', '#9a9aac');
    K.cyl(a, X + 0.5, Z + 0.5, 0.1, 0.1, 0.75, '#9a9aac', '#c8c8d8');
    K.cyl(a, X + 0.5, Z + 0.5, 0.34, 0.75, 0.95, '#b8b8c8', '#e8e8f0');
    K.disc(a, X + 0.5, 0.95, Z + 0.5, 0.25, '#4a8ad8');
    K.disc(a, X + 0.45, 0.96, Z + 0.46, 0.1, '#8ac8f8');
    B(a, X + 0.47, X + 0.53, 0.95, 1.35, Z + 0.1, Z + 0.16, '#e8c048');
    B(a, X + 0.38, X + 0.62, 1.2, 1.26, Z + 0.1, Z + 0.16, '#e8c048');
    return X + Z + 1;
  }
}
HOME_TILE['`'] = (a, K, X, Z) => {
  const R = ISO_PR;
  if (!R || !IM || IM.id !== 'chapel') return;
  return chapelPiece(a, K, X, Z, R.x + X, R.z + Z);
};
MAPS.chapel.isoHome = true;
MAPS.chapel.isoRooms = [
  {
    n: 'Chapel of the Tide',
    auto: true,
    x: 1,
    z: 2,
    W: 11,
    D: 12,
    checker: ['#cfc6b4', '#c2b9a6'],
    paint: chapelIsoPaint,
    st: {
      wall: '#e8e2d4',
      wall2: '#e8e2d4',
      trim: '#c8bfae',
      floor: '#cfc6b4',
      rug: '#8a1a2a',
      rugB: '#e8c048',
      curt: '#8a1a2a',
    },
    doors: { front: [[5, 6]] },
    win: {},
    lights: [
      [4.45, 1.5, 1.5],
      [6.55, 1.5, 1.5],
    ],
  },
];
// #region the Seraph's light, and coloured light from the windows by day
/* the Seraph's light, and coloured light from the windows by day */
hook(
  'homeRender',
  'v3.196: the Seraph’s light, and coloured light from the…',
  hrC =>
    function () {
      hrC.apply(this, arguments);
      if (!IM || IM.id !== 'chapel' || !HOME_CUR) return;
      const A = HOMEART[HOME_CUR.n];
      if (!A) return;
      const v = A.v,
        c = ctx,
        P = (X, Y, Z) => isoP(v, X, Y, Z),
        t = S.t;
      c.save();
      c.globalCompositeOperation = 'lighter';
      if (!isNight())
        for (const z of [3, 6, 9])
          CHAPEL_GLASS.slice(0, 3).forEach((col, i) => {
            const z0 = z - 0.3 + i * 0.2,
              pts = [
                [0.4, 0, z0 + 0.9],
                [1.7, 0, z0 + 1.8],
                [1.7, 0, z0 + 2.0],
                [0.4, 0, z0 + 1.1],
              ];
            c.fillStyle = col;
            c.globalAlpha = 0.08;
            c.beginPath();
            pts.forEach(p => c.lineTo(...P(...p)));
            c.closePath();
            c.fill();
          });
      c.globalAlpha = 1;
      if (S.flags.vision) {
        const q = NPCS.find(n => n.mon === 'seraph');
        if (q) {
          const [sx, sy] = P(q.x - HOME_CUR.x + 0.5, 1.4, q.y - HOME_CUR.z + 0.5),
            pul = 0.8 + 0.2 * Math.sin(t * 2.4),
            g = c.createRadialGradient(sx, sy, 2, sx, sy, 40 * v.s);
          g.addColorStop(0, `rgba(255,244,200,${0.55 * pul})`);
          g.addColorStop(1, 'rgba(255,230,160,0)');
          c.fillStyle = g;
          c.fillRect(sx - 40, sy - 40, 80, 80);
          for (let k = 0; k < 3; k++) {
            const an = t * 0.7 + k * 2.1,
              r = 14 + Math.sin(t * 1.3 + k) * 3;
            c.fillStyle = 'rgba(255,255,255,.85)';
            c.fillRect(Math.round(sx + Math.cos(an) * r), Math.round(sy + Math.sin(an) * r * 0.6), 1, 1);
          }
        }
      }
      const [lx, ly] = P(6.4, 1.8, 0.3),
        fl = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3 + 1),
        g = c.createRadialGradient(lx, ly, 1, lx, ly, 14);
      g.addColorStop(0, `rgba(255,80,60,${0.45 * fl})`);
      g.addColorStop(1, 'rgba(255,40,40,0)');
      c.fillStyle = g;
      c.fillRect(lx - 14, ly - 14, 28, 28);
      c.restore();
    }
);
// #endregion
