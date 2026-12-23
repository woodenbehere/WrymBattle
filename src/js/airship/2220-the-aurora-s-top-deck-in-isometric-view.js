/* ================= v3.190: the Aurora's top deck in isometric view — a scrolling deck high above the real world ================= */
const SH_A = 10,
  SH_B = 5,
  SH_C = 9,
  SH_X0 = 6,
  SH_Z0 = 8,
  SH_WX0 = -118,
  SH_WY0 = -26,
  SH_WW = 476,
  SH_WH = 290;
const shP = (X, Y, Z) => [(X - Z) * SH_A, (X + Z) * SH_B - Y * SH_C];
const shDeck = (gx, gy) => {
  const c = CASTLE[gy] && CASTLE[gy][gx];
  return !!c && c !== '~' && c !== 'ɸ' && c !== 'ʉ';
};
let SHIPART = null;
function shipPaint() {
  const { P, q, box, cyl } = shipPaintSetup();
  const { X, Z, HD, pieces, piece, OUTL } = shipPaintDecks();
  const EDGES = shipPaintEdges(OUTL);
  const shell = hdPaint(SH_WW, SH_WH, {
    draw: a => {
      /* keel */ shipPaintKeel(P, q, X, Z, HD, OUTL, EDGES, a);
      /* the hatch: a raised coaming round a dark hole (the ladder is drawn live, so it can vanish into the dark) */
      shipPaintHatch(P, q, box, X, Z, EDGES, a);
    },
  });
  /* the dragon figurehead, cut out so it sits in front of the bow rail */
  piece(9998, a => {
    /* the bow ram: a brass dragon figurehead on a riveted collar, its fluted spike thrust forward like a tongue of flame */
    {
      const { BD, H } = shipPaintBowScrollwork(P, box, X, Z, a);
      shipPaintSkull(a, BD, H);
    }
  });
  const { ram, SZ, SX, stern } = shipPaintStern(P, box, Z, pieces, piece);
  /* four lift propellers on outriggers: an arm runs straight out from each side of the hull, then straight down to the rotor hub */
  const { HY, PROPS, ZF, ZN, armsFar, armsNear } = shipPaintPropellers(P, box, cyl, X, Z, pieces, piece);
  const { exhaust, YC, ZC, rAt, BY, BH } = shipPaintEngineHouse(P, q, box, X, Z, pieces, piece);
  const { balloon, ropes } = shipPaintRails(Z, pieces, piece, YC, ZC, rAt, BY, BH);
  return {
    shell,
    pieces,
    balloon,
    stern,
    exhaust,
    ram,
    EDGES,
    ropes,
    YC,
    ZC,
    SX,
    SZ,
    armsFar,
    armsNear,
    PROPS,
    ZF,
    ZN,
    HY,
  };
}
/* part of shipPaint */
function shipPaintSetup() {
  const P = (X, Y, Z) => {
      const [x, y] = shP(X, Y, Z);
      return [x - SH_WX0, y - SH_WY0];
    },
    sh = pShade,
    q = (a, pts, c) =>
      a.P(
        pts.map(p => P(...p)),
        c
      );
  const box = (a, x0, x1, y0, y1, z0, z1, c, top) => {
    q(
      a,
      [
        [x1, y0, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x1, y0, z1],
      ],
      sh(c, -0.2)
    );
    q(
      a,
      [
        [x0, y0, z1],
        [x1, y0, z1],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      c
    );
    q(
      a,
      [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      top || sh(c, 0.16)
    );
  };
  const cyl = (a, x, z, r, y0, y1, c, top) => {
    const [px, p0] = P(x, y0, z),
      p1 = P(x, y1, z)[1],
      rx = 1.414 * SH_A * r,
      ry = 1.414 * SH_B * r;
    a.E(px, p0, rx, ry, sh(c, -0.15));
    a.R(px - rx, p1, rx * 2, p0 - p1, c);
    a.R(px - rx, p1, rx * 0.5, p0 - p1, sh(c, 0.12));
    a.E(px, p1, rx, ry, top || sh(c, 0.18));
  };
  /* a round thing on a flat face: 'z' faces lie in a plane of constant Z, 'x' faces in a plane of constant X */
  const disk = (a, face, cu, cy, f, r, c) => {
    const pts = [];
    for (let k = 0; k < 20; k++) {
      const th = (k * Math.PI) / 10,
        u = cu + Math.cos(th) * r,
        y = cy + Math.sin(th) * r;
      pts.push(face === 'z' ? P(u, y, f) : P(f, y, u));
    }
    a.P(pts, c);
  };
  return { P, q, box, cyl };
}
/* part of shipPaint */
function shipPaintDecks() {
  const X = gx => gx - SH_X0,
    Z = gy => gy - SH_Z0,
    HD = 2.4,
    pieces = [];
  const piece = (z, draw, ww, hh, oy) => {
    ww = ww || SH_WW;
    hh = hh || SH_WH;
    oy = oy === undefined ? SH_WY0 : oy;
    const cv = hdPaint(ww, hh, { draw }),
      c = cv.getContext('2d'),
      d = c.getImageData(0, 0, cv.width, cv.height).data,
      Wd = cv.width;
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1,
      y1 = -1;
    for (let i = 3, p = 0; i < d.length; i += 4, p++)
      if (d[i]) {
        const x = p % Wd,
          y = (p / Wd) | 0;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    if (x1 < 0) return;
    const o = document.createElement('canvas');
    o.width = x1 - x0 + 1;
    o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(cv, -x0, -y0);
    pieces.push({ z, cv: hrKeep(o), x: x0 / 3 + SH_WX0, y: y0 / 3 + oy, w: o.width / 3, h: o.height / 3 });
  };
  /* the deck's outline: each row's ends joined by diagonals, so the bow and stern taper smoothly instead of stepping */
  const SPAN = { 8: [7, 25], 9: [6, 29], 10: [6, 34], 11: [6, 37], 12: [6, 37], 13: [6, 34], 14: [6, 29], 15: [7, 25] },
    XL = g => SPAN[g][0] - SH_X0,
    XR = g => SPAN[g][1] + 1 - SH_X0;
  const OUTL = [
    [XL(8), 0],
    [XR(8), 0],
  ];
  for (let g = 8; g <= 15; g++) OUTL.push([XR(g), g - SH_Z0 + 0.5]);
  OUTL.push([XR(15), 8], [XL(15), 8]);
  for (let g = 15; g >= 8; g--) OUTL.push([XL(g), g - SH_Z0 + 0.5]);
  return { X, Z, HD, pieces, piece, OUTL };
}
/* part of shipPaint */
function shipPaintEdges(OUTL) {
  const EDGES = [];
  for (let k = 0; k < OUTL.length; k++) {
    const p0 = OUTL[k],
      p1 = OUTL[(k + 1) % OUTL.length],
      dx = p1[0] - p0[0],
      dz = p1[1] - p0[1],
      L = Math.hypot(dx, dz);
    if (L < 0.01) continue;
    const nx = dz / L,
      nz = -dx / L;
    EDGES.push({ p0, p1, L, nx, nz, vis: nx + nz > 0.05 });
  }
  return EDGES;
}
/* part of shipPaint */
function shipPaintKeel(P, q, X, Z, HD, OUTL, EDGES, a) {
  q(
    a,
    [
      [X(7), -HD, Z(11)],
      [X(26), -HD, Z(11)],
      [X(26), -HD - 0.5, Z(12)],
      [X(7), -HD - 0.5, Z(12)],
    ],
    '#3a2414'
  );
  /* hull sides on every edge that faces you, planked, with a gilt rail and round brass portholes */
  for (const e of EDGES) {
    if (!e.vis) continue;
    const [x0, z0] = e.p0,
      [x1, z1] = e.p1,
      col = e.nz > 0.7 ? '#6a4428' : e.nx > 0.7 ? '#553620' : '#5e3c24',
      ln = e.nz > 0.7 ? '#4a2c18' : '#3a2010';
    q(
      a,
      [
        [x0, 0, z0],
        [x1, 0, z1],
        [x1, -HD, z1],
        [x0, -HD, z0],
      ],
      col
    );
    for (const y of [-0.6, -1.3, -2]) a.L([P(x0, y, z0), P(x1, y, z1)], 0.5, ln);
    a.L([P(x0, -0.12, z0), P(x1, -0.12, z1)], 0.8, '#c8a060');
    if (e.L >= 2.5) {
      const tx = (x1 - x0) / e.L,
        tz = (z1 - z0) / e.L;
      for (let d = 1.2; d < e.L - 0.8; d += 3) {
        const cx = x0 + tx * d,
          cz = z0 + tz * d;
        if (e.nz > 0.7 && (Math.abs(cx - 5.5) < 0.9 || Math.abs(cx - 15.5) < 0.9)) continue;
        const ring = (r, c, du = 0, dy = 0) => {
          const pts = [];
          for (let k = 0; k < 20; k++) {
            const th = (k * Math.PI) / 10,
              u = Math.cos(th) * r + du,
              y = -0.95 + Math.sin(th) * r + dy;
            pts.push(P(cx + tx * u, y, cz + tz * u));
          }
          a.P(pts, c);
        };
        ring(0.3, '#c8a050');
        ring(0.22, '#6aa0d0');
        ring(0.08, '#d8ecf8', -0.07, 0.07);
      }
    }
  }
  /* deck planks run fore and aft, trimmed to the outline */
  a.clip(
    OUTL.map(([x, z]) => P(x, 0, z)),
    () => {
      for (let gz = -1; gz < 10; gz++)
        for (let gx = -1; gx < 34; gx++) {
          const x = gx,
            z = gz;
          for (let i = 0; i < 2; i++)
            q(
              a,
              [
                [x, 0, z + i * 0.5],
                [x + 1, 0, z + i * 0.5],
                [x + 1, 0, z + i * 0.5 + 0.5],
                [x, 0, z + i * 0.5 + 0.5],
              ],
              ['#5a6478', '#646e84', '#56607a'][((gz + 8) * 2 + i + ((gx + 6) >> 2)) % 3]
            );
          a.L([P(x, 0, z), P(x + 1, 0, z)], 0.4, '#3e4658');
          if ((gx + 6 + (gz + 8) * 3) % 4 === 0) a.L([P(x, 0, z), P(x, 0, z + 1)], 0.4, '#3e4658');
        }
    }
  );
  for (const e of EDGES) if (e.vis) a.L([P(e.p0[0], 0, e.p0[1]), P(e.p1[0], 0, e.p1[1])], 0.6, '#3a4054');
  /* vents */ for (const [vx, vy] of [
    [16, 9],
    [24, 9],
    [16, 14],
    [24, 14],
  ]) {
    const x = X(vx),
      z = Z(vy);
    q(
      a,
      [
        [x + 0.15, 0, z + 0.25],
        [x + 0.85, 0, z + 0.25],
        [x + 0.85, 0, z + 0.75],
        [x + 0.15, 0, z + 0.75],
      ],
      '#2a2e38'
    );
    for (let i = 0; i < 4; i++)
      a.L([P(x + 0.2, 0, z + 0.33 + i * 0.12), P(x + 0.8, 0, z + 0.33 + i * 0.12)], 0.5, '#6a7488');
  }
}
/* part of shipPaint */
function shipPaintHatch(P, q, box, X, Z, EDGES, a) {
  {
    const x = X(21),
      z = Z(12),
      fr = '#7a5a3a',
      ft = '#9a7a50'; /* the shaft: a dark well with its two far walls showing, then the frame boards round the rim */
    q(
      a,
      [
        [x + 0.12, 0, z + 0.12],
        [x + 0.88, 0, z + 0.12],
        [x + 0.88, 0, z + 0.88],
        [x + 0.12, 0, z + 0.88],
      ],
      '#0e0a0c'
    );
    q(
      a,
      [
        [x + 0.12, 0.16, z + 0.12],
        [x + 0.88, 0.16, z + 0.12],
        [x + 0.88, 0, z + 0.12],
        [x + 0.12, 0, z + 0.12],
      ],
      '#2a1c14'
    );
    q(
      a,
      [
        [x + 0.12, 0.16, z + 0.12],
        [x + 0.12, 0.16, z + 0.88],
        [x + 0.12, 0, z + 0.88],
        [x + 0.12, 0, z + 0.12],
      ],
      '#1e140e'
    );
    box(a, x - 0.04, x + 1.04, 0, 0.16, z - 0.04, z + 0.12, fr, ft);
    box(a, x - 0.04, x + 0.12, 0, 0.16, z + 0.12, z + 1.04, fr, ft);
    box(a, x + 0.88, x + 1.04, 0, 0.16, z + 0.12, z + 1.04, fr, ft);
    box(a, x + 0.12, x + 0.88, 0, 0.16, z + 0.88, z + 1.04, fr, ft);
    for (const [x0, z0, x1, z1] of [
      [x - 0.04, z - 0.04, x + 1.04, z - 0.04],
      [x - 0.04, z - 0.04, x - 0.04, z + 1.04],
    ])
      a.L([P(x0, 0.16, z0), P(x1, 0.16, z1)], 0.4, '#5a3e26');
  }
  /* the far railings follow the outline's far edges */
  const posts = new Set(),
    post = (x, z, big) => {
      const k = x.toFixed(2) + ',' + z.toFixed(2);
      if (posts.has(k)) return;
      posts.add(k);
      a.L([P(x, 0, z), P(x, 0.85, z)], big ? 1 : 0.5, big ? '#c8a060' : '#a8884a');
    };
  const rail = (p0, p1) => {
    const n = Math.max(1, Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 3));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      post(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, k % 3 === 0);
    }
    a.L([P(p0[0], 0.85, p0[1]), P(p1[0], 0.85, p1[1])], 1.1, '#e0c070');
    a.L([P(p0[0], 0.45, p0[1]), P(p1[0], 0.45, p1[1])], 0.5, '#a8884a');
  };
  for (const e of EDGES) if (!e.vis) rail(e.p0, e.p1);
}
/* part of shipPaint */
function shipPaintBowScrollwork(P, box, X, Z, a) {
  const z = Z(11) + 1,
    x0 = X(38),
    BR = '#c8a050',
    BL = '#f0d890',
    BD = '#8a6a2a',
    BS = '#6a4a1e';
  /* gilt scrollwork on the bow below the collar */ for (const [cz, cy, r] of [
    [z - 0.55, -0.8, 0.38],
    [z + 0.55, -0.8, 0.38],
    [z, -1.55, 0.3],
  ]) {
    const pts = [];
    for (let k = 0; k <= 22; k++) {
      const th = k * 0.42,
        rr = r * (1 - k / 26);
      pts.push(P(x0 + 0.01, cy + Math.sin(th) * rr, cz + Math.cos(th) * rr));
    }
    a.L(pts, 0.55, BL);
  }
  a.L([P(x0 + 0.01, -0.25, z - 1), P(x0 + 0.01, -0.25, z + 1)], 0.7, BR);
  a.L([P(x0 + 0.01, -2.1, z - 0.7), P(x0 + 0.01, -2.1, z + 0.7)], 0.7, BR);
  /* collar */ box(a, x0, x0 + 0.45, -0.65, 0.95, z - 0.62, z + 0.62, BD, BR);
  box(a, x0 + 0.45, x0 + 0.6, -0.45, 0.8, z - 0.5, z + 0.5, BR, BL);
  for (let k = 0; k < 5; k++) {
    const zz = z - 0.5 + k * 0.25;
    const [rx, ry] = P(x0 + 0.45, 0.82, zz);
    a.R(rx - 0.5, ry - 0.5, 1, 1, BL);
    const [sx, sy] = P(x0 + 0.45, -0.55, zz);
    a.R(sx - 0.5, sy - 0.5, 1, 1, BL);
  }
  {
    const [gx, gy] = P(x0 + 0.46, 0.15, z + 0.63);
    a.E(gx, gy, 1.8, 2.2, '#a81e2a');
    a.E(gx - 0.4, gy - 0.6, 0.7, 0.7, '#ff8a8a');
  }
  /* v3.226.7: the same golden dragon as at the dock — a scaled neck rising from the collar, horned head, open jaw with teeth, ruby eye */
  const pr = (x, y, r) => {
    const p = P(x, y, z),
      q2 = P(x, y + r, z);
    return [p[0], p[1], Math.hypot(q2[0] - p[0], q2[1] - p[1])];
  };
  const NK = [
    [x0 + 0.45, 0.35],
    [x0 + 0.85, 1.0],
    [x0 + 1.15, 1.75],
    [x0 + 1.3, 2.45],
    [x0 + 1.35, 3.0],
  ];
  const nk = [];
  for (let k = 0; k <= 24; k++) {
    const t = (k / 24) * (NK.length - 1),
      i0 = Math.min(NK.length - 2, Math.floor(t)),
      f = t - i0;
    nk.push([NK[i0][0] + (NK[i0 + 1][0] - NK[i0][0]) * f, NK[i0][1] + (NK[i0 + 1][1] - NK[i0][1]) * f]);
  }
  nk.forEach(([x, y], k) => {
    const r = 0.5 - k * 0.008,
      [px, py, rp] = pr(x, y, r);
    a.E(px, py, rp + 0.8, rp + 0.8, BS);
  });
  nk.forEach(([x, y], k) => {
    const r = 0.5 - k * 0.008,
      [px, py, rp] = pr(x, y, r);
    a.E(px, py, rp, rp, BR);
    a.E(px + rp * 0.25, py, rp * 0.45, rp * 0.65, '#e0b858');
  });
  for (let k = 1; k < nk.length; k += 2) {
    const [x, y] = nk[k],
      r = 0.5 - k * 0.008,
      [px, py, rp] = pr(x, y, r);
    a.L(
      [
        [px - rp * 0.95, py + rp * 0.15],
        [px - rp * 0.3, py + rp * 0.55],
        [px + rp * 0.4, py + rp * 0.5],
        [px + rp * 0.95, py + rp * 0.05],
      ],
      0.7,
      BD
    );
    a.L(
      [
        [px - rp * 0.6, py + rp * 0.35],
        [px + rp * 0.6, py + rp * 0.3],
      ],
      0.35,
      BL
    );
  }
  /* a crest of fins down the back of the neck */ for (let k = 4; k < 22; k += 4) {
    const [x, y] = nk[k];
    a.P([P(x - 0.38, y - 0.1, z), P(x - 0.7, y + 0.25, z), P(x - 0.36, y + 0.3, z)], k % 8 === 4 ? BL : BR);
  }
  /* the head */ const hx = x0 + 1.3,
    hy = 2.85,
    H = (u, v, dz) => P(hx + u, hy + v, z + (dz || 0));
  return { BD, H };
}
/* part of shipPaint */
function shipPaintSkull(a, BD, H) {
  const skull = [
      [-0.2, 0.1],
      [0.2, 0.62],
      [0.9, 0.78],
      [1.7, 0.6],
      [2.45, 0.32],
      [2.85, 0.12],
      [2.7, -0.02],
      [1.6, 0.0],
      [0.6, -0.05],
      [-0.1, -0.3],
    ],
    jaw = [
      [0.2, -0.18],
      [1.3, -0.12],
      [2.2, -0.45],
      [2.5, -0.7],
      [2.2, -0.78],
      [1.1, -0.62],
      [0.2, -0.5],
    ];
  a.P(
    skull.map(([u, v]) => H(u, v, -0.06)),
    '#5a3c18'
  );
  a.P(
    jaw.map(([u, v]) => H(u, v, -0.05)),
    '#5a3c18'
  );
  a.P([H(0.4, -0.05), H(2.6, 0), H(2.4, -0.5), H(1.2, -0.4)], '#3a0c10');
  a.P([H(0.8, -0.18), H(2.1, -0.12), H(1.8, -0.32), H(1, -0.34)], '#c83a4a');
  a.P(
    jaw.map(([u, v]) => H(u, v, 0.22)),
    '#b8862e'
  );
  a.P(
    skull.map(([u, v]) => H(u, v, 0.24)),
    '#c8963a'
  );
  a.P([H(0.3, 0.5, 0.25), H(0.9, 0.66, 0.25), H(1.8, 0.5, 0.25), H(1.1, 0.3, 0.25)], '#f0d080');
  a.P([H(1.6, 0.3, 0.25), H(2.5, 0.2, 0.25), H(1.9, 0.12, 0.25)], '#e8c060');
  for (let k = 0; k < 5; k++) {
    const u = 1.0 + k * 0.33;
    a.L([H(u, 0.0, 0.25), H(u + 0.06, -0.17, 0.25)], 0.5, '#fff3c4');
    a.L([H(u - 0.05, -0.42 + k * 0.06, 0.24), H(u, -0.25 + k * 0.05, 0.24)], 0.5, '#fff3c4');
  }
  for (const [a0, b0, c0] of [
    [
      [0.1, 0.5],
      [-0.8, 1.0],
      [-0.95, 0.85],
    ],
    [
      [0.45, 0.64],
      [-0.35, 1.3],
      [-0.55, 1.2],
    ],
    [
      [0.85, 0.72],
      [0.2, 1.4],
      [0.02, 1.34],
    ],
  ]) {
    a.P([H(...a0, 0.1), H(...b0, 0.1), H(...c0, 0.1), H(a0[0] + 0.3, a0[1] - 0.08, 0.1)], '#e8c060');
    a.L([H(...a0, 0.1), H(...b0, 0.1)], 0.45, BD);
  }
  {
    const [ex, ey] = H(1.25, 0.42, 0.25);
    a.E(ex, ey, 1.3, 0.9, '#e83a3a');
    a.R(ex - 0.3, ey - 0.5, 0.6, 0.5, '#ffd0d0');
  }
  {
    const [nx, ny] = H(2.6, 0.2, 0.25);
    a.E(nx, ny, 0.6, 0.4, '#3a2410');
  }
}
/* part of shipPaint */
function shipPaintStern(P, box, Z, pieces, piece) {
  const ram = pieces.pop();
  /* the stern drive: a long shaft out of the hull on a bracket (the big propeller turns live behind it) */
  const SZ = Z(11) + 1,
    SX = -3.7;
  piece(-50, a => {
    box(a, SX, 0, -0.66, -0.36, SZ - 0.15, SZ + 0.15, '#4a4e58', '#6a7080');
    for (const x of [-0.8, -2.2]) box(a, x - 0.12, x + 0.12, -0.75, -0.28, SZ - 0.22, SZ + 0.22, '#c8a050', '#e8c878');
    a.L([P(0, -1.9, SZ), P(-2.2, -0.6, SZ)], 1.6, '#5a3a20');
    a.L([P(0, -0.2, SZ - 0.6), P(-2.2, -0.5, SZ)], 1.2, '#5a3a20');
    a.L([P(0, -0.2, SZ + 0.6), P(-2.2, -0.5, SZ)], 1.2, '#6a4428');
  });
  const stern = pieces.pop();
  return { ram, SZ, SX, stern };
}
/* part of shipPaint */
function shipPaintPropellers(P, box, cyl, X, Z, pieces, piece) {
  const OUT = 2.6,
    HY = -2.8,
    AY = -1.2,
    arm = (a, x, zs, zo) => {
      box(a, x - 0.1, x + 0.1, AY - 0.12, AY + 0.12, Math.min(zs, zo), Math.max(zs, zo), '#4a4e58', '#8a92a2');
      box(a, x - 0.18, x + 0.18, AY - 0.22, AY + 0.22, zs - 0.06, zs + 0.06, '#c8a050', '#e8c878');
      box(a, x - 0.1, x + 0.1, HY + 0.3, AY + 0.12, zo - 0.1, zo + 0.1, '#4a4e58', '#8a92a2');
      box(a, x - 0.16, x + 0.16, AY - 0.18, AY + 0.18, zo - 0.16, zo + 0.16, '#c8a050', '#e8c878');
      cyl(a, x, zo, 0.24, HY - 0.05, HY + 0.32, '#c8a050', '#e8c878');
    };
  const PROPS = [11, 21].map(px => X(px) + 0.5),
    ZF = -OUT,
    ZN = Z(16) + OUT;
  piece(-60, a => {
    for (const x of PROPS) arm(a, x, 0, ZF);
  });
  const armsFar = pieces.pop();
  piece(9999, a => {
    for (const x of PROPS) arm(a, x, Z(16), ZN);
  });
  const armsNear = pieces.pop();
  /* twin exhaust pipes: straight from the engine house to just past the stern rail, then a 90° elbow turns them straight down past the stern */
  for (const gz of [10, 13]) {
    const z = Z(gz) + 0.5;
    for (let x = 0; x < X(9); x += 1) {
      const x1 = Math.min(X(9), x + 1);
      piece((x + x1) / 2 + z, a => {
        box(a, x, x1, 1.0, 1.32, z - 0.16, z + 0.16, '#4a4e58', '#6a7080');
        a.L([P(x, 1.3, z - 0.14), P(x1, 1.3, z - 0.14)], 0.5, '#8a92a2');
        if (x === 1) box(a, 1.47, 1.53, 0.97, 1.35, z - 0.18, z + 0.18, '#5a5e68', '#8a92a2');
      });
    }
  }
  piece(-49, a => {
    for (const gz of [10, 13]) {
      const z = Z(gz) + 0.5,
        xe = -0.5;
      box(a, xe, 0, 1.0, 1.32, z - 0.16, z + 0.16, '#4a4e58', '#6a7080');
      box(a, xe - 0.02, xe + 0.32, -1.55, 1.32, z - 0.16, z + 0.16, '#4a4e58', '#6a7080');
      box(a, xe - 0.04, xe + 0.34, 1.0, 1.36, z - 0.18, z + 0.18, '#5a5e68', '#8a92a2');
      box(a, xe - 0.05, xe + 0.35, -1.85, -1.55, z - 0.22, z + 0.22, '#3a3e48', '#5a5e68');
      for (const y of [-0.4, 0.4])
        box(a, xe - 0.03, xe + 0.33, y - 0.03, y + 0.03, z - 0.17, z + 0.17, '#5a5e68', '#8a92a2');
    }
  });
  return { HY, PROPS, ZF, ZN, armsFar, armsNear };
}
/* part of shipPaint */
function shipPaintEngineHouse(P, q, box, X, Z, pieces, piece) {
  const exhaust = pieces.pop();
  /* engine house (no funnel), crates, the helm: cut-outs so the crew walk in front of and behind them */
  piece(X(10.5) + Z(12), a => {
    const x0 = X(9),
      x1 = X(12),
      z0 = Z(10),
      z1 = Z(14);
    box(a, x0, x1, 0, 1.9, z0, z1, '#6a7080', '#8a92a2');
    for (let x = x0 + 0.2; x < x1; x += 0.5) {
      const [px, py] = P(x, 1.75, z1);
      a.R(px, py, 0.8, 0.8, '#c8ccd8');
    }
    for (let z = z0 + 0.2; z < z1; z += 0.5) {
      const [px, py] = P(x1, 1.75, z);
      a.R(px, py, 0.8, 0.8, '#b8bcc8');
    }
    q(
      a,
      [
        [x0 + 0.9, 0.1, z1],
        [x0 + 2, 0.1, z1],
        [x0 + 2, 1.4, z1],
        [x0 + 0.9, 1.4, z1],
      ],
      '#3a3e48'
    );
    q(
      a,
      [
        [x0 + 1.1, 1.0, z1 + 0.01],
        [x0 + 1.8, 1.0, z1 + 0.01],
        [x0 + 1.8, 1.3, z1 + 0.01],
        [x0 + 1.1, 1.3, z1 + 0.01],
      ],
      '#e8e0d0'
    );
    for (const [u, v] of [
      [0.6, 0.8],
      [2.2, 0.8],
      [0.6, 3.2],
      [2.2, 3.2],
    ])
      box(a, x0 + u, x0 + u + 0.3, 1.9, 2.0, z0 + v, z0 + v + 0.3, '#4a4e58', '#8a92a2');
  });
  for (const [cx, cy] of [
    [13, 13],
    [13, 14],
    [14, 14],
    [27, 10],
    [28, 10],
    [27, 13],
  ]) {
    const x = X(cx),
      z = Z(cy);
    piece(x + z + 1, a => {
      box(a, x + 0.08, x + 0.92, 0, 0.8, z + 0.08, z + 0.92, '#a8703a', '#c8904a');
      a.L([P(x + 0.08, 0.4, z + 0.92), P(x + 0.92, 0.4, z + 0.92)], 0.6, '#7a4a24');
      a.L([P(x + 0.92, 0.4, z + 0.08), P(x + 0.92, 0.4, z + 0.92)], 0.6, '#6a3a1c');
      if (cx === 13 && cy === 13) {
        box(a, x + 0.15, x + 0.85, 0.8, 1.5, z + 0.15, z + 0.85, '#a8703a', '#c8904a');
      }
    });
  }
  piece(X(34) + Z(11) + 1, a => {
    const x = X(34) + 0.5,
      z = Z(11) + 0.5;
    box(a, x - 0.12, x + 0.12, 0, 1.0, z - 0.12, z + 0.12, '#7a4a24', '#a8703a');
    const [hx, hy] = P(x + 0.15, 1.25, z);
    a.E(hx, hy, 3.4, 4.6, '#8a5a2a');
    a.E(hx, hy, 2.4, 3.4, '#5a6478');
    for (let i = 0; i < 8; i++) {
      const an = ((i * Math.PI) / 8) * 2;
      a.L(
        [
          [hx, hy],
          [hx + Math.cos(an) * 4.2, hy + Math.sin(an) * 5.8],
        ],
        0.8,
        '#c8904a'
      );
    }
    a.E(hx, hy, 1, 1, '#e0b048');
  });
  /* the balloon overhead: one smooth envelope (its outline is the hull of every cross-section), lit from above, with gore seams */
  const YC = 15.6,
    ZC = Z(11) + 1,
    R0 = 4.6,
    rAt = x => {
      const u = (x - 16) / 16;
      return R0 * Math.sqrt(Math.max(0, 1 - u * u));
    },
    BY = -210,
    BH = 270;
  return { exhaust, YC, ZC, rAt, BY, BH };
}
/* part of shipPaint */
function shipPaintRails(Z, pieces, piece, YC, ZC, rAt, BY, BH) {
  const PB = (X, Y, Z) => {
    const [x, y] = shP(X, Y, Z);
    return [x - SH_WX0, y - BY];
  };
  const hull = pts => {
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [],
      up = [];
    for (const p of pts) {
      while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
      lo.push(p);
    }
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
      up.push(p);
    }
    up.pop();
    lo.pop();
    return lo.concat(up);
  };
  const ring = (x, f) => {
    const r = rAt(x),
      o = [];
    for (let k = 0; k < 32; k++) {
      const th = (k * Math.PI) / 16;
      if (f && !f(th)) continue;
      o.push(PB(x, YC + Math.sin(th) * r, ZC + Math.cos(th) * r));
    }
    return o;
  };
  const all = f => {
    let o = [];
    for (let x = 0; x <= 32; x += 0.25) o = o.concat(ring(x, f));
    return o;
  };
  piece(
    999,
    a => {
      a.P(hull(all()), '#9a8862');
      a.P(hull(all(th => Math.sin(th) > -0.35)), '#c8b892');
      a.P(hull(all(th => Math.sin(th) > 0.25)), '#ddd0b0');
      a.P(hull(all(th => Math.sin(th) > 0.62 && Math.cos(th) < 0.35)), '#eee4cc');
      for (let x = 2.5; x <= 29.5; x += 2.7) {
        const r = rAt(x),
          pts = [];
        for (let d = -45; d <= 135; d += 7.5) {
          const th = (d * Math.PI) / 180;
          pts.push(PB(x, YC + Math.sin(th) * r, ZC + Math.cos(th) * r));
        }
        a.L(pts, 0.6, '#8a7650');
      }
      for (const d of [20, 60, 100]) {
        const th = (d * Math.PI) / 180,
          pts = [];
        for (let x = 0.6; x <= 31.4; x += 0.5) {
          const r = rAt(x);
          pts.push(PB(x, YC + Math.sin(th) * r, ZC + Math.cos(th) * r));
        }
        a.L(pts, 0.5, '#b0a07c');
      }
      for (const x of [4.5, 12.5, 20.5, 27.5]) {
        const r = rAt(x);
        a.E(...PB(x, YC - r * 0.72, ZC + r * 0.7), 1.4, 1, '#5a4a30');
      }
    },
    SH_WW,
    BH,
    BY
  );
  const balloon = pieces.pop();
  /* rigging: from each rail post to a fitting on the envelope's belly */
  const ropes = [];
  for (const x of [4, 12, 20, 27]) {
    const r = rAt(x + 0.5);
    for (const side of [-1, 1]) {
      let gz = -1;
      for (let gy = 8; gy <= 15; gy++)
        if (shDeck(x + SH_X0, gy)) {
          if (side < 0) {
            gz = gy;
            break;
          }
          gz = gy;
        }
      if (gz < 0) continue;
      const zRail = side < 0 ? Z(gz) : Z(gz) + 1;
      ropes.push([[x, 0.85, zRail], [x + 0.5, YC - r * 0.72, ZC + side * r * 0.7], side]);
    }
  }
  return { balloon, ropes };
}
// #region the ground far below, from the real world map, hazy; painted once at 1× and…
/* the ground far below, from the real world map, hazy; painted once at 1× and slid with parallax */
function shipGround() {
  worldPicture();
  const wm = typeof worldMini !== 'undefined' ? worldMini : null,
    GK = 3,
    Wg = 520 * GK,
    Hg = 330 * GK,
    o = document.createElement('canvas');
  o.width = Wg;
  o.height = Hg;
  const g = o.getContext('2d'),
    id = g.createImageData(Wg, Hg),
    D = id.data;
  let M = null;
  if (wm) {
    try {
      M = wm.getContext('2d').getImageData(0, 0, wm.width, wm.height).data;
    } catch (e) {
      errNote(e, 111);
    }
  }
  const wx = S.world.x / TS,
    wy = S.world.y / TS,
    cs = 0.55,
    m = 0.36,
    tn = [150, 180, 220];
  for (let v = 0; v < Hg; v++)
    for (let u = 0; u < Wg; u++) {
      const uu = (u - Wg / 2) / GK / SH_A,
        vv = (v - Hg / 2) / GK / SH_B,
        Xg = (uu + vv) / 2,
        Zg = (vv - uu) / 2,
        tx = Math.floor(wx + Xg / cs),
        ty = Math.floor(wy + Zg / cs);
      let r = 58,
        gg = 122,
        b = 200;
      if (M && tx >= 0 && ty >= 0 && tx < wm.width && ty < wm.height) {
        const i = (ty * wm.width + tx) * 4;
        r = M[i];
        gg = M[i + 1];
        b = M[i + 2];
      }
      const k = (v * Wg + u) * 4;
      D[k] = r * (1 - m) + tn[0] * m;
      D[k + 1] = gg * (1 - m) + tn[1] * m;
      D[k + 2] = b * (1 - m) + tn[2] * m;
      D[k + 3] = 255;
    }
  g.putImageData(id, 0, 0);
  return { cv: o, wx, wy, k: GK };
}
let SHIPGROUND = null;
function shipRender() {
  const { A, c, t, n, p, w } = shipRenderSetup();
  const H8 = S._hatch,
    PX = p.x / CT - SH_X0,
    PZ = p.y / CT - SH_Z0,
    HX = 21 - SH_X0 + 0.5,
    HZ = 12 - SH_Z0 + 0.4;
  const { camX, camY, P, rotors } = shipRenderCameraClouds(A, c, t, n, H8, PX, PZ, HX, HZ);
  const { hx0, hz0, hole, ladder, rope, items } = shipRenderPropellers(A, c, camX, camY, P, rotors);
  shipRenderPeople(c, t, w, H8, PX, PZ, HX, HZ, P, hx0, hz0, hole, ladder, items);
  shipRenderBalloonRopes(A, c, t, n, camX, camY, P, rotors, rope);
}
/* part of shipRender */
function shipRenderSetup() {
  if (!SHIPART) SHIPART = shipPaint();
  const A = SHIPART,
    c = ctx,
    t = S.t,
    n = isNight(),
    p = S.cpos,
    w = S.world;
  if (!SHIPGROUND || Math.abs(SHIPGROUND.wx - w.x / TS) + Math.abs(SHIPGROUND.wy - w.y / TS) > 6)
    SHIPGROUND = shipGround();
  return { A, c, t, n, p, w };
}
/* part of shipRender */
function shipRenderCameraClouds(A, c, t, n, H8, PX, PZ, HX, HZ) {
  const focus = H8 ? shP(HX, 0, HZ) : shP(PX, 0, PZ),
    camX = Math.max(SH_WX0, Math.min(SH_WX0 + SH_WW - W, focus[0] - W / 2)),
    camY = Math.max(SH_WY0 - 40, Math.min(SH_WY0 + SH_WH - H, focus[1] - H * 0.56));
  const P = (X, Y, Z) => {
    const [x, y] = shP(X, Y, Z);
    return [x - camX, y - camY];
  };
  c.save();
  c.imageSmoothingEnabled = false;
  /* ground, with parallax, and drifting clouds */ const G = SHIPGROUND.cv,
    GW = G.width / SHIPGROUND.k,
    GH = G.height / SHIPGROUND.k,
    gx = -(GW - W) / 2 - (camX - 120) * 0.5,
    gy = -(GH - H) / 2 - (camY - 60) * 0.5;
  c.drawImage(G, gx, gy, GW, GH);
  if (n) {
    c.fillStyle = 'rgba(10,16,44,.58)';
    c.fillRect(0, 0, W, H);
  }
  c.fillStyle = n ? 'rgba(150,160,190,.25)' : 'rgba(255,255,255,.5)';
  for (let i = 0; i < 6; i++) {
    const k = i * 137.5,
      md = (v, m) => ((v % m) + m) % m,
      x = md(k * 3.1 + t * 10 - camX * 0.7, W + 240) - 120,
      y = md(k * 1.7 - camY * 0.7, H + 90) - 45,
      r = 12 + (i % 3) * 7;
    c.beginPath();
    c.ellipse(x, y, r * 1.9, r * 0.6, 0, 0, 7);
    c.ellipse(x + r, y - r * 0.3, r, r * 0.5, 0, 0, 7);
    c.fill();
  }
  /* the big stern propeller turns behind its shaft, and the exhaust pipes breathe out past it */
  {
    const z = A.SZ,
      x = A.SX - 0.05,
      y0 = -0.51,
      Rb = 3.75;
    for (let k = 0; k < 4; k++) {
      const an = t * 7 + (k * Math.PI) / 2,
        pts = [];
      for (let j = 0; j <= 10; j++) {
        const u = j / 10,
          w = Math.sin(u * Math.PI) * 0.42 * (1 - u * 0.35);
        pts.push(P(x, y0 + Math.sin(an) * u * Rb + Math.cos(an) * w, z + Math.cos(an) * u * Rb - Math.sin(an) * w));
      }
      for (let j = 10; j >= 0; j--) {
        const u = j / 10;
        pts.push(P(x, y0 + Math.sin(an) * u * Rb, z + Math.cos(an) * u * Rb));
      }
      c.fillStyle = k % 2 ? '#c8a050' : '#b08838';
      c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
      c.closePath();
      c.fill();
    }
    const hub = [];
    for (let k = 0; k < 16; k++) {
      const th = (k * Math.PI) / 8;
      hub.push(P(x, y0 + Math.sin(th) * 0.55, z + Math.cos(th) * 0.55));
    }
    c.fillStyle = '#e8c878';
    c.beginPath();
    hub.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.closePath();
    c.fill();
    c.fillStyle = '#8a6a30';
    const [cx0, cy0] = P(x, y0, z);
    c.beginPath();
    c.ellipse(cx0, cy0, 2, 2.2, 0, 0, 7);
    c.fill();
  }
  {
    const b = A.stern;
    c.drawImage(hrEnsure(b.cv), b.x - camX, b.y - camY, b.w, b.h);
  }
  for (const gz of [10, 13])
    for (let i = 0; i < 6; i++) {
      const pp = (t * 0.45 + i / 6 + gz * 0.13) % 1,
        [sx, sy] = P(-0.34 - pp * 5.5, -1.9 - pp * 0.9, gz - SH_Z0 + 0.5 + Math.sin(t + i) * 0.25 * pp);
      c.fillStyle = `rgba(${n ? '130,130,140' : '80,80,88'},${0.6 * (1 - pp * 0.9)})`;
      c.beginPath();
      c.ellipse(sx, sy, 1.4 + pp * 5, 1 + pp * 3, 0, 0, 7);
      c.fill();
    }
  {
    const b = A.exhaust;
    c.drawImage(hrEnsure(b.cv), b.x - camX, b.y - camY, b.w, b.h);
  }
  const rotors = zo => {
    c.strokeStyle = '#d8b870';
    c.lineWidth = 1.3;
    for (const x of A.PROPS) {
      const [hx, hy] = P(x, A.HY - 0.08, zo);
      for (let k = 0; k < 3; k++) {
        const an = t * 14 + k * 2.094 + x,
          [ex, ey] = P(x + Math.cos(an) * 1.15, A.HY - 0.08, zo + Math.sin(an) * 1.15);
        c.beginPath();
        c.moveTo(hx, hy);
        c.lineTo(ex, ey);
        c.stroke();
      }
      c.fillStyle = '#e8c878';
      c.beginPath();
      c.ellipse(hx, hy, 1.4, 0.8, 0, 0, 7);
      c.fill();
    }
  };
  return { camX, camY, P, rotors };
}
/* part of shipRender */
function shipRenderPropellers(A, c, camX, camY, P, rotors) {
  {
    const b = A.armsFar;
    c.drawImage(hrEnsure(b.cv), b.x - camX, b.y - camY, b.w, b.h);
  }
  rotors(A.ZF);
  c.drawImage(hrEnsure(A.shell), SH_WX0 - camX, SH_WY0 - camY, SH_WW, SH_WH);
  /* propellers turning: two under the keel, one off the stern */
  /* the hatch ladder: two rails standing straight up out of the hole and dropping straight down into the dark */
  const hx0 = 21 - SH_X0,
    hz0 = 12 - SH_Z0,
    hole = [
      P(hx0 + 0.12, 0.16, hz0 + 0.12),
      P(hx0 + 0.88, 0.16, hz0 + 0.12),
      P(hx0 + 0.88, 0.16, hz0 + 0.88),
      P(hx0 + 0.12, 0.16, hz0 + 0.88),
    ];
  const ladder = () => {
    const rails = [hx0 + 0.3, hx0 + 0.7],
      zl = hz0 + 0.8;
    c.strokeStyle = '#c8a060';
    c.lineWidth = 0.9;
    for (const x of rails) {
      const a0 = P(x, 0.75, zl),
        a1 = P(x, -2.6, zl);
      c.beginPath();
      c.moveTo(...a0);
      c.lineTo(...a1);
      c.stroke();
    }
    c.lineWidth = 0.6;
    for (let y = 0.55; y > -2.6; y -= 0.3) {
      const a0 = P(rails[0], y, zl),
        a1 = P(rails[1], y, zl);
      c.beginPath();
      c.moveTo(...a0);
      c.lineTo(...a1);
      c.stroke();
    }
  };
  const clipHole = () => {
    c.beginPath();
    hole.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q)));
    c.closePath();
    c.clip();
  };
  c.save();
  clipHole();
  ladder();
  const gr = c.createLinearGradient(0, hole[0][1], 0, hole[2][1] + 4);
  gr.addColorStop(0, 'rgba(14,10,12,0)');
  gr.addColorStop(1, 'rgba(14,10,12,.85)');
  c.fillStyle = gr;
  c.fillRect(hole[3][0] - 2, hole[0][1] - 2, hole[1][0] - hole[3][0] + 4, hole[2][1] - hole[0][1] + 6);
  c.restore();

  const rope = far => {
    c.strokeStyle = 'rgba(70,46,26,.85)';
    c.lineWidth = 0.6;
    for (const [a0, a1, sd] of A.ropes) {
      if (sd < 0 !== far) continue;
      c.beginPath();
      c.moveTo(...P(...a0));
      c.lineTo(...P(...a1));
      c.stroke();
    }
  };
  rope(true);
  /* everyone on deck, sorted by depth with the engine house, crates and helm */
  const items = A.pieces.map(pc => ({
    z: pc.z,
    f: () => c.drawImage(hrEnsure(pc.cv), pc.x - camX, pc.y - camY, pc.w, pc.h),
  }));
  return { hx0, hz0, hole, ladder, rope, items };
}
/* part of shipRender */
function shipRenderPeople(c, t, w, H8, PX, PZ, HX, HZ, P, hx0, hz0, hole, ladder, items) {
  const person = (spr, X, Y, Z, o, clip) => {
    const [px, py] = P(X, Y, Z);
    if (Y >= 0) {
      c.fillStyle = 'rgba(16,8,8,.3)';
      c.beginPath();
      c.ellipse(px, py, 4.5, 1.8, 0, 0, 7);
      c.fill();
    }
    c.save();
    if (clip) clip();
    c.translate(px, py);
    const s = spr.map && spr.map.length < 15 ? 15 / spr.map.length : 1;
    if (s !== 1) c.scale(s, s);
    if (!(o.pose && spr.hrKey && hrDrawPose(c, spr, 0, 0, o.pose.v, o.pose.st, o.flip))) drawSprite(c, spr, 0, 0, o);
    c.restore();
    return [px, py];
  };
  for (const q of NPCS) {
    if (q.when && !q.when()) continue;
    const X = q.x - SH_X0 + 0.5 + (q.ox || 0) / CT,
      Z = q.y - SH_Z0 + 0.5 + (q.oy || 0) / CT,
      spr = NPCSPR[q.spr];
    if (!spr) continue;
    items.push({ z: X + Z + 0.05, f: () => person(spr, X, 0, Z, { flip: q.face > 0 }) });
  }
  items.push({
    z: hx0 + 0.5 + hz0 + 0.85,
    f: () => {
      const [L0, R0] = [P(hx0, 0.16, hz0 + 0.8), P(hx0 + 1, 0.16, hz0 + 0.8)];
      c.save();
      c.beginPath();
      c.moveTo(L0[0], -60);
      c.lineTo(L0[0], L0[1]);
      c.lineTo(R0[0], R0[1]);
      c.lineTo(R0[0], -60);
      c.closePath();
      c.clip();
      ladder();
      c.restore();
    },
  });
  const lead = S.flags.solo ? thief() : S.heroes.find(h => !h.ko) || S.heroes[0];
  if (H8) {
    /* climbing through the hatch: sinking into the hole, or rising out of it and stepping off */ const k = Math.min(
        1,
        (t - H8.t0) / 0.85
      ),
      down = H8.dir < 0,
      Y = down ? -2.3 * k : k < 0.75 ? -2.3 * (1 - k / 0.75) : 0,
      st = Math.floor(t * 6) % 2 ? 1 : 2;
    const z = down || k < 0.75 ? HZ : HZ + ((k - 0.75) / 0.25) * (PZ - HZ),
      x = down || k < 0.75 ? HX : HX + ((k - 0.75) / 0.25) * (PX - HX);
    const clip = () => {
      const [L, B2, R] = [hole[3], hole[2], hole[1]];
      c.beginPath();
      c.moveTo(L[0], -60);
      c.lineTo(L[0], L[1]);
      c.lineTo(B2[0], B2[1]);
      c.lineTo(R[0], R[1]);
      c.lineTo(R[0], -60);
      c.closePath();
      c.clip();
    };
    items.push({
      z: x + z + 0.05,
      f: () =>
        person(
          heroSpr(lead),
          x,
          Y,
          z,
          { pose: { v: 'f', st: k < 1 && (down || k < 0.75) ? st : 0 }, flip: false },
          Y < 0 ? clip : null
        ),
    });
  } else if (!S.resting)
    items.push({
      z: PX + PZ + 0.05,
      f: () => {
        const [px, py] = person(heroSpr(lead), PX, 0, PZ, { flip: w.face > 0, pose: heroPoseOf(w) });
        S.pScreen = { x: px, y: py - 8 };
        S.pRaw = S.pScreen;
        const tp = stage.classList.contains('msgTop');
        if (!tp && py > H * 0.62) stage.classList.add('msgTop');
        else if (tp && py < H * 0.5) stage.classList.remove('msgTop');
      },
    });
  items.sort((a, b) => a.z - b.z).forEach(i => i.f());
  /* the near railings: posts and a rail only, so they never hide anyone */
  c.strokeStyle = '#e0c070';
}
/* part of shipRender */
function shipRenderBalloonRopes(A, c, t, n, camX, camY, P, rotors, rope) {
  for (const e of A.EDGES) {
    if (!e.vis) continue;
    const n = Math.max(1, Math.round(e.L));
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(...P(e.p0[0], 0.85, e.p0[1]));
    c.lineTo(...P(e.p1[0], 0.85, e.p1[1]));
    c.stroke();
    c.lineWidth = 1;
    for (let k = 0; k < n; k++) {
      const t = k / n,
        x = e.p0[0] + (e.p1[0] - e.p0[0]) * t,
        z = e.p0[1] + (e.p1[1] - e.p0[1]) * t;
      c.beginPath();
      c.moveTo(...P(x, 0, z));
      c.lineTo(...P(x, 0.85, z));
      c.stroke();
    }
  }
  {
    const b = A.ram;
    c.drawImage(hrEnsure(b.cv), b.x - camX, b.y - camY, b.w, b.h);
  }
  {
    const b = A.armsNear;
    c.drawImage(hrEnsure(b.cv), b.x - camX, b.y - camY, b.w, b.h);
  }
  rotors(A.ZN);
  /* near-side rigging, then the balloon over the rope ends */ rope(false);
  {
    const b = A.balloon,
      bob = Math.sin(t * 1.1) * 0.6;
    c.drawImage(hrEnsure(b.cv), b.x - camX, b.y - camY + bob, b.w, b.h);
  }
  if (n) {
    c.globalCompositeOperation = 'lighter';
    for (const [x, z] of [
      [3, 1],
      [11, 0],
      [19, 0],
      [27, 2],
      [3, 7],
      [11, 8],
      [19, 8],
    ]) {
      const [px, py] = P(x, 1.1, z),
        g2 = c.createRadialGradient(px, py, 0, px, py, 18);
      g2.addColorStop(0, 'rgba(255,200,110,.35)');
      g2.addColorStop(1, 'rgba(255,200,110,0)');
      c.fillStyle = g2;
      c.fillRect(px - 18, py - 18, 36, 36);
    }
    c.globalCompositeOperation = 'source-over';
    for (const [x, z] of [
      [3, 1],
      [11, 0],
      [19, 0],
      [27, 2],
      [3, 7],
      [11, 8],
      [19, 8],
    ]) {
      const [px, py] = P(x, 1.1, z);
      c.fillStyle = '#ffd88a';
      c.fillRect(px - 0.6, py - 1.2, 1.2, 1.6);
    }
  }
  c.restore();
  S.camOff = { x: 0, y: 0 };
}
MAPS.ship_top.isoShip = true;
hook(
  'czActive',
  'v3.190: the ground far below, from the real world map…',
  ca3 =>
    function () {
      if (S && S.scene === 'castle' && IM && IM.id === 'ship_top') return false;
      return ca3();
    }
);
{
  layer('castleRender', 'ship_top@12180', function (crS) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (IM && IM.id === 'ship_top' && S.scene === 'castle') {
      shipRender();
      return;
    }
    return crS.apply(this, __A);
  });
}
/* (v3.190) climbing down through the hatch: sink into it first, then go below. True while that's happening. */
function shipHatchClimb() {
  if (IM && IM.id === 'ship_top' && S._hatch) {
    const H8 = S._hatch;
    if (S.t - H8.t0 >= 0.9) {
      S._hatch = null;
      if (H8.dir < 0) {
        S._hatchGo = true;
        try {
          enterInterior(...H8.args);
        } finally {
          S._hatchGo = false;
        }
      }
    }
    return true;
  }
  return false;
}
// #endregion
// #region climbing down: sink into the hatch first, then go below; coming up: rise out…
/* climbing down: sink into the hatch first, then go below; coming up: rise out of it */
// #endregion
